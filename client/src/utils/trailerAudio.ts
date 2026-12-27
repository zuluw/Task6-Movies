import type { TrailerScript } from "../types/movie";

const SecondsPerMinute = 60;
const MasterVolume = 0.28;
const MinimumGain = 0.001;
const SemitonesPerOctave = 12;
const HalfStepRatio = 2;
const NoiseBufferSeconds = 1.5;
const EndingFadeSeconds = 0.55;
const StartDelaySeconds = 0.05;
const HashOffsetBasis = 2166136261;
const HashPrime = 16777619;
const RandomIncrement = 0x6d2b79f5;
const RandomMultiplier = 4294967296;
const BarCount = 4;

type AudioArchetype = "pianoDrama" | "epicAction" | "horrorDrone" | "synthwave" | "chiptune";

interface ChordStep {
    root: number;
    intervals: number[];
}

interface DeterministicRandom {
    nextFloat: () => number;
    nextInteger: (exclusiveMaximum: number) => number;
    pickItem: <T>(items: T[]) => T;
}

export interface TrailerAudioHandle {
    stop: () => void;
    stream?: MediaStream;
}

const MinorProgressions: ChordStep[][] = [
    [
        { root: 0, intervals: [0, 3, 7] },
        { root: -4, intervals: [0, 4, 7] },
        { root: -9, intervals: [0, 4, 7] },
        { root: -2, intervals: [0, 4, 7] }
    ],
    [
        { root: 0, intervals: [0, 3, 7] },
        { root: -5, intervals: [0, 3, 7] },
        { root: -4, intervals: [0, 4, 7] },
        { root: -2, intervals: [0, 4, 7] }
    ],
    [
        { root: 0, intervals: [0, 3, 7] },
        { root: 3, intervals: [0, 4, 7] },
        { root: -2, intervals: [0, 4, 7] },
        { root: -7, intervals: [0, 3, 7] }
    ]
];

const MajorProgressions: ChordStep[][] = [
    [
        { root: 0, intervals: [0, 4, 7] },
        { root: 7, intervals: [0, 4, 7] },
        { root: 9, intervals: [0, 3, 7] },
        { root: 5, intervals: [0, 4, 7] }
    ],
    [
        { root: 0, intervals: [0, 4, 7] },
        { root: 5, intervals: [0, 4, 7] },
        { root: 9, intervals: [0, 3, 7] },
        { root: 7, intervals: [0, 4, 7] }
    ]
];

const MoodArchetypes: Record<string, AudioArchetype[]> = {
    action: ["epicAction", "synthwave"],
    dark: ["horrorDrone", "epicAction", "pianoDrama"],
    drama: ["pianoDrama", "horrorDrone"],
    nature: ["pianoDrama", "synthwave", "chiptune"],
    scifi: ["synthwave", "horrorDrone", "chiptune"],
    urban: ["synthwave", "chiptune", "epicAction"]
};

const AllArchetypes: AudioArchetype[] = ["pianoDrama", "epicAction", "horrorDrone", "synthwave", "chiptune"];

function hashScript(script: TrailerScript): number {
    const signature = [
        script.audioMood,
        script.tempoBeatsPerMinute,
        script.baseFrequencyHertz,
        script.colorAccentHex,
        script.totalDurationSeconds,
        ...script.titleCards.map((card) => card.text)
    ].join("|");
    let hash = HashOffsetBasis;
    for (let index = 0; index < signature.length; index++) {
        hash ^= signature.charCodeAt(index);
        hash = Math.imul(hash, HashPrime);
    }
    return hash >>> 0;
}

function createDeterministicRandom(seed: number): DeterministicRandom {
    let state = seed >>> 0;
    const nextFloat = () => {
        state = (state + RandomIncrement) >>> 0;
        let mixed = state;
        mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
        mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
        return ((mixed ^ (mixed >>> 14)) >>> 0) / RandomMultiplier;
    };
    const nextInteger = (exclusiveMaximum: number) => Math.floor(nextFloat() * exclusiveMaximum);
    const pickItem = <T>(items: T[]) => items[nextInteger(items.length)];
    return { nextFloat, nextInteger, pickItem };
}

function shiftFrequency(baseFrequency: number, semitones: number): number {
    return baseFrequency * Math.pow(HalfStepRatio, semitones / SemitonesPerOctave);
}

function createNoiseBuffer(context: AudioContext, random: DeterministicRandom): AudioBuffer {
    const sampleCount = Math.floor(context.sampleRate * NoiseBufferSeconds);
    const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < sampleCount; index++) {
        samples[index] = random.nextFloat() * 2 - 1;
    }
    return buffer;
}

function scheduleTone(
    context: AudioContext,
    destination: AudioNode,
    time: number,
    duration: number,
    frequency: number,
    waveform: OscillatorType,
    cutoffHertz: number,
    peakGain: number,
    attackSeconds = 0.015
): void {
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, time);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoffHertz, time);
    gain.gain.setValueAtTime(MinimumGain, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + attackSeconds);
    gain.gain.exponentialRampToValueAtTime(MinimumGain, time + Math.max(attackSeconds + 0.02, duration));
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.02);
}

function scheduleKick(context: AudioContext, destination: AudioNode, time: number, peak = 0.8, startFreq = 148, duration = 0.24): void {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(startFreq, time);
    oscillator.frequency.exponentialRampToValueAtTime(34, time + duration);
    gain.gain.setValueAtTime(peak, time);
    gain.gain.exponentialRampToValueAtTime(MinimumGain, time + duration);
    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.02);
}

function scheduleNoiseBurst(
    context: AudioContext,
    destination: AudioNode,
    noiseBuffer: AudioBuffer,
    time: number,
    duration: number,
    filterType: BiquadFilterType,
    cutoffHertz: number,
    peakGain: number
): void {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBuffer;
    filter.type = filterType;
    filter.frequency.setValueAtTime(cutoffHertz, time);
    gain.gain.setValueAtTime(peakGain, time);
    gain.gain.exponentialRampToValueAtTime(MinimumGain, time + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start(time);
    source.stop(time + duration + 0.02);
}

function scheduleBraam(context: AudioContext, destination: AudioNode, time: number, duration: number, frequency: number): void {
    const detunes = [-8, 0, 8];
    for (const detune of detunes) {
        const oscillator = context.createOscillator();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();
        oscillator.type = "sawtooth";
        oscillator.frequency.setValueAtTime(frequency, time);
        oscillator.detune.setValueAtTime(detune, time);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(140, time);
        filter.frequency.exponentialRampToValueAtTime(880, time + 0.2);
        filter.frequency.exponentialRampToValueAtTime(190, time + duration);
        gain.gain.setValueAtTime(MinimumGain, time);
        gain.gain.linearRampToValueAtTime(0.14, time + 0.08);
        gain.gain.exponentialRampToValueAtTime(MinimumGain, time + duration);
        oscillator.connect(filter);
        filter.connect(gain);
        gain.connect(destination);
        oscillator.start(time);
        oscillator.stop(time + duration + 0.05);
    }
}

function scheduleRiser(
    context: AudioContext,
    destination: AudioNode,
    noiseBuffer: AudioBuffer,
    endTime: number,
    earliestStart: number,
    durationLimit: number
): void {
    const startTime = Math.max(earliestStart, endTime - durationLimit);
    if (endTime - startTime <= 0.1) {
        return;
    }
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBuffer;
    source.loop = true;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(220, startTime);
    filter.frequency.exponentialRampToValueAtTime(3400, endTime);
    gain.gain.setValueAtTime(MinimumGain, startTime);
    gain.gain.linearRampToValueAtTime(0.16, endTime);
    gain.gain.exponentialRampToValueAtTime(MinimumGain, endTime + 0.08);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start(startTime);
    source.stop(endTime + 0.1);
}

function schedulePianoDrama(
    context: AudioContext,
    destination: AudioNode,
    startTime: number,
    totalDuration: number,
    baseFrequency: number,
    progression: ChordStep[],
    random: DeterministicRandom
): void {
    const barDuration = totalDuration / BarCount;
    const arpeggioCount = random.pickItem([4, 6]);
    const stepDuration = barDuration / arpeggioCount;
    for (let barIndex = 0; barIndex < BarCount; barIndex++) {
        const chord = progression[barIndex % progression.length];
        const barTime = startTime + barIndex * barDuration;
        for (const interval of chord.intervals) {
            const padFreq = shiftFrequency(baseFrequency * 2, chord.root + interval);
            scheduleTone(context, destination, barTime, barDuration * 0.98, padFreq, "triangle", 950, 0.08, 0.25);
        }
        const arpNotes = [...chord.intervals, chord.intervals[0] + SemitonesPerOctave];
        for (let noteIndex = 0; noteIndex < arpeggioCount; noteIndex++) {
            const pickIndex = barIndex === BarCount - 1 && noteIndex === 0 ? 0 : noteIndex % arpNotes.length;
            const noteFreq = shiftFrequency(baseFrequency * 4, chord.root + arpNotes[pickIndex]);
            const noteTime = barTime + noteIndex * stepDuration;
            scheduleTone(context, destination, noteTime, stepDuration * 1.6, noteFreq, "sine", 2800, 0.17, 0.02);
        }
    }
}

function scheduleEpicAction(
    context: AudioContext,
    destination: AudioNode,
    noiseBuffer: AudioBuffer,
    startTime: number,
    totalDuration: number,
    dropTime: number,
    baseFrequency: number,
    progression: ChordStep[],
    beatDuration: number
): void {
    const barDuration = totalDuration / BarCount;
    const lowRoot = baseFrequency / 2;
    for (let barIndex = 0; barIndex < BarCount; barIndex++) {
        const chord = progression[barIndex % progression.length];
        const barTime = startTime + barIndex * barDuration;
        scheduleBraam(context, destination, barTime, barDuration * 0.82, shiftFrequency(lowRoot, chord.root));
        const hitCount = Math.max(1, Math.floor(barDuration / beatDuration));
        for (let hitIndex = 0; hitIndex < hitCount; hitIndex++) {
            const hitTime = barTime + hitIndex * beatDuration;
            scheduleKick(context, destination, hitTime, hitIndex === 0 ? 0.95 : 0.65, 118, 0.34);
            if (hitIndex % 2 === 1) {
                scheduleNoiseBurst(context, destination, noiseBuffer, hitTime, 0.12, "bandpass", 1400, 0.22);
            }
        }
    }
    scheduleRiser(context, destination, noiseBuffer, dropTime, startTime, 1.8);
    scheduleBraam(context, destination, dropTime, Math.max(0.8, startTime + totalDuration - dropTime), lowRoot);
    scheduleKick(context, destination, dropTime, 1.0, 100, 0.7);
}

function scheduleHorrorDrone(
    context: AudioContext,
    destination: AudioNode,
    noiseBuffer: AudioBuffer,
    startTime: number,
    totalDuration: number,
    dropTime: number,
    baseFrequency: number,
    random: DeterministicRandom
): void {
    const droneIntervals = [0, 1, 6];
    for (const interval of droneIntervals) {
        const freq = shiftFrequency(baseFrequency, interval);
        scheduleTone(context, destination, startTime, totalDuration, freq, "sawtooth", 340, 0.08, 0.5);
    }
    let pulseTime = startTime + 0.15;
    while (pulseTime < dropTime - 0.5) {
        scheduleKick(context, destination, pulseTime, 0.75, 76, 0.22);
        scheduleKick(context, destination, pulseTime + 0.24, 0.48, 68, 0.22);
        pulseTime += random.pickItem([1.15, 1.35]);
    }
    let pingTime = startTime + 0.6;
    while (pingTime < totalDuration - 0.8) {
        const interval = random.pickItem([12, 13, 18, 19, 24]);
        const pingFreq = shiftFrequency(baseFrequency * 4, interval);
        scheduleTone(context, destination, pingTime, 1.2, pingFreq, "sine", 4200, 0.09, 0.01);
        pingTime += 0.9 + random.nextFloat() * 1.1;
    }
    scheduleRiser(context, destination, noiseBuffer, dropTime, startTime, 2.0);
    scheduleKick(context, destination, dropTime, 0.95, 92, 0.9);
    scheduleNoiseBurst(context, destination, noiseBuffer, dropTime, 0.55, "lowpass", 650, 0.28);
}

function scheduleSynthwave(
    context: AudioContext,
    destination: AudioNode,
    noiseBuffer: AudioBuffer,
    startTime: number,
    totalDuration: number,
    dropTime: number,
    baseFrequency: number,
    progression: ChordStep[],
    beatDuration: number
): void {
    const barDuration = totalDuration / BarCount;
    const stepDuration = beatDuration / 2;
    const totalSteps = Math.floor(totalDuration / stepDuration);
    for (let barIndex = 0; barIndex < BarCount; barIndex++) {
        const chord = progression[barIndex % progression.length];
        const barTime = startTime + barIndex * barDuration;
        for (const interval of chord.intervals) {
            scheduleTone(context, destination, barTime, barDuration * 0.95, shiftFrequency(baseFrequency * 2, chord.root + interval), "sawtooth", 1100, 0.055, 0.08);
        }
    }
    for (let stepIndex = 0; stepIndex < totalSteps; stepIndex++) {
        const noteTime = startTime + stepIndex * stepDuration;
        const barIndex = Math.min(BarCount - 1, Math.floor((noteTime - startTime) / barDuration));
        const chord = progression[barIndex];
        const octaveShift = stepIndex % 2 === 0 ? 0 : SemitonesPerOctave;
        scheduleTone(context, destination, noteTime, stepDuration * 0.85, shiftFrequency(baseFrequency, chord.root + octaveShift), "sawtooth", 720, 0.2, 0.01);
        const arpInterval = chord.intervals[stepIndex % chord.intervals.length];
        scheduleTone(context, destination, noteTime, stepDuration * 0.6, shiftFrequency(baseFrequency * 4, chord.root + arpInterval), "triangle", 2600, 0.1, 0.01);
        if (stepIndex % 2 === 0) {
            scheduleKick(context, destination, noteTime, 0.78, 150, 0.2);
        }
        if (stepIndex % 4 === 2) {
            scheduleNoiseBurst(context, destination, noiseBuffer, noteTime, 0.18, "bandpass", 1900, 0.25);
        }
    }
    scheduleRiser(context, destination, noiseBuffer, dropTime, startTime, 1.4);
    scheduleKick(context, destination, dropTime, 0.9, 120, 0.45);
}

function scheduleChiptune(
    context: AudioContext,
    destination: AudioNode,
    noiseBuffer: AudioBuffer,
    startTime: number,
    totalDuration: number,
    baseFrequency: number,
    progression: ChordStep[],
    beatDuration: number,
    random: DeterministicRandom
): void {
    const barDuration = totalDuration / BarCount;
    const stepDuration = beatDuration / 2;
    const totalSteps = Math.floor(totalDuration / stepDuration);
    const motif = Array.from({ length: 8 }, () => random.nextInteger(4));
    for (let stepIndex = 0; stepIndex < totalSteps; stepIndex++) {
        const noteTime = startTime + stepIndex * stepDuration;
        const barIndex = Math.min(BarCount - 1, Math.floor((noteTime - startTime) / barDuration));
        const chord = progression[barIndex];
        const bassInterval = stepIndex % 2 === 0 ? chord.root : chord.root + 7;
        scheduleTone(context, destination, noteTime, stepDuration * 0.75, shiftFrequency(baseFrequency, bassInterval), "triangle", 900, 0.22, 0.008);
        const melodyDegree = motif[stepIndex % motif.length];
        const melodyInterval = melodyDegree < chord.intervals.length ? chord.intervals[melodyDegree] : chord.intervals[0] + SemitonesPerOctave;
        scheduleTone(context, destination, noteTime, stepDuration * 0.65, shiftFrequency(baseFrequency * 4, chord.root + melodyInterval), "square", 2400, 0.095, 0.008);
        if (stepIndex % 2 === 0) {
            scheduleKick(context, destination, noteTime, 0.65, 165, 0.14);
        } else {
            scheduleNoiseBurst(context, destination, noiseBuffer, noteTime, 0.04, "highpass", 6800, 0.08);
        }
        if (stepIndex % 4 === 2) {
            scheduleNoiseBurst(context, destination, noiseBuffer, noteTime, 0.1, "bandpass", 2200, 0.16);
        }
    }
}

export function startTrailerAudio(script: TrailerScript, connectToSpeakers = true): TrailerAudioHandle {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
        return { stop: () => { } };
    }
    const random = createDeterministicRandom(hashScript(script));
    const context = new AudioContextConstructor();
    const masterGain = context.createGain();
    masterGain.gain.setValueAtTime(MasterVolume, context.currentTime);
    let destinationStream: MediaStream | undefined;
    if (connectToSpeakers) {
        masterGain.connect(context.destination);
    } else {
        const destination = context.createMediaStreamDestination();
        masterGain.connect(destination);
        destinationStream = destination.stream;
    }
    const noiseBuffer = createNoiseBuffer(context, random);
    const pool = MoodArchetypes[script.audioMood] ?? AllArchetypes;
    const archetype = random.pickItem(pool);
    const progression = random.nextFloat() < 0.35 ? random.pickItem(MajorProgressions) : random.pickItem(MinorProgressions);
    const startTime = context.currentTime + StartDelaySeconds;
    const totalDuration = Math.max(1, script.totalDurationSeconds);
    const beatDuration = SecondsPerMinute / Math.max(60, script.tempoBeatsPerMinute);
    const finalCard = script.titleCards[script.titleCards.length - 1];
    const dropTime = finalCard ? startTime + finalCard.startTimeSeconds : startTime + totalDuration * 0.66;
    if (archetype === "pianoDrama") {
        schedulePianoDrama(context, masterGain, startTime, totalDuration, script.baseFrequencyHertz, progression, random);
    } else if (archetype === "epicAction") {
        scheduleEpicAction(context, masterGain, noiseBuffer, startTime, totalDuration, dropTime, script.baseFrequencyHertz, progression, beatDuration);
    } else if (archetype === "horrorDrone") {
        scheduleHorrorDrone(context, masterGain, noiseBuffer, startTime, totalDuration, dropTime, script.baseFrequencyHertz, random);
    } else if (archetype === "synthwave") {
        scheduleSynthwave(context, masterGain, noiseBuffer, startTime, totalDuration, dropTime, script.baseFrequencyHertz, progression, beatDuration);
    } else {
        scheduleChiptune(context, masterGain, noiseBuffer, startTime, totalDuration, script.baseFrequencyHertz, progression, beatDuration, random);
    }
    masterGain.gain.setValueAtTime(MasterVolume, startTime + Math.max(0, totalDuration - EndingFadeSeconds));
    masterGain.gain.linearRampToValueAtTime(MinimumGain, startTime + totalDuration);
    let closed = false;
    return {
        stream: destinationStream,
        stop: () => {
            if (closed) {
                return;
            }
            closed = true;
            context.close().catch(() => { });
        }
    };
}
