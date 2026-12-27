import type { TrailerScene, TrailerScript, TrailerTitleCard } from "../types/movie";

const TransitionDurationSeconds = 0.35;
const BackdropColor = "#09090b";
const DefaultTextColor = "#fafafa";
const DefaultFontFamily = "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const FadeEdgeFraction = 0.16;
const MaximumTitleLines = 2;
const HorizontalPaddingRatio = 0.1;

export interface TrailerPlaybackHandle {
    stop: () => void;
}

interface ActiveSceneInfo {
    sceneIndex: number;
    scene: TrailerScene;
    localTime: number;
    progress: number;
}

function resolveScene(scenes: TrailerScene[], elapsedSeconds: number): ActiveSceneInfo | null {
    if (scenes.length === 0) {
        return null;
    }
    let accumulated = 0;
    for (let index = 0; index < scenes.length; index++) {
        const scene = scenes[index];
        const nextAccumulated = accumulated + scene.durationSeconds;
        if (elapsedSeconds < nextAccumulated || index === scenes.length - 1) {
            const localTime = Math.max(0, Math.min(scene.durationSeconds, elapsedSeconds - accumulated));
            const progress = scene.durationSeconds > 0 ? localTime / scene.durationSeconds : 0;
            return { sceneIndex: index, scene, localTime, progress };
        }
        accumulated = nextAccumulated;
    }
    return null;
}

function resolveTitleCard(cards: TrailerTitleCard[], elapsedSeconds: number): { card: TrailerTitleCard; progress: number } | null {
    for (const card of cards) {
        const endSeconds = card.startTimeSeconds + card.durationSeconds;
        if (elapsedSeconds >= card.startTimeSeconds && elapsedSeconds <= endSeconds) {
            const progress = card.durationSeconds > 0 ? (elapsedSeconds - card.startTimeSeconds) / card.durationSeconds : 0;
            return { card, progress };
        }
    }
    return null;
}

function createVideoElement(videoUrl: string, playbackRate: number): HTMLVideoElement {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.playbackRate = playbackRate;
    video.src = videoUrl;
    return video;
}

function computeSafeStartOffset(video: HTMLVideoElement, scene: TrailerScene): number {
    if (!Number.isFinite(video.duration) || video.duration <= 0) {
        return 0;
    }
    const consumedSeconds = scene.durationSeconds * scene.playbackRate;
    const maximumOffset = Math.max(0, video.duration - consumedSeconds);
    return Math.min(scene.startTimeSeconds, maximumOffset);
}

function drawVideoCover(
    context: CanvasRenderingContext2D,
    video: HTMLVideoElement,
    canvasWidth: number,
    canvasHeight: number,
    zoom: number,
    colorFilter: string
): void {
    context.save();
    if ("filter" in context) {
        context.filter = colorFilter;
    }
    const videoRatio = video.videoWidth / video.videoHeight;
    const canvasRatio = canvasWidth / canvasHeight;
    let drawWidth = canvasWidth;
    let drawHeight = canvasHeight;
    if (videoRatio > canvasRatio) {
        drawWidth = canvasHeight * videoRatio;
    } else {
        drawHeight = canvasWidth / videoRatio;
    }
    const scaledWidth = drawWidth * zoom;
    const scaledHeight = drawHeight * zoom;
    const offsetX = (canvasWidth - scaledWidth) / 2;
    const offsetY = (canvasHeight - scaledHeight) / 2;
    context.drawImage(video, offsetX, offsetY, scaledWidth, scaledHeight);
    context.restore();
}

function drawVignette(context: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): void {
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    const gradient = context.createRadialGradient(
        centerX,
        centerY,
        Math.min(canvasWidth, canvasHeight) * 0.28,
        centerX,
        centerY,
        Math.max(canvasWidth, canvasHeight) * 0.72
    );
    gradient.addColorStop(0, "rgba(0, 0, 0, 0.14)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0.68)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvasWidth, canvasHeight);
}

function drawTransition(
    context: CanvasRenderingContext2D,
    canvasWidth: number,
    canvasHeight: number,
    transitionType: string,
    localTime: number
): void {
    if (localTime >= TransitionDurationSeconds || transitionType === "cut") {
        return;
    }
    const progress = localTime / TransitionDurationSeconds;
    const remaining = 1 - progress;
    if (transitionType === "flash") {
        context.fillStyle = `rgba(255, 255, 255, ${remaining * 0.85})`;
        context.fillRect(0, 0, canvasWidth, canvasHeight);
        return;
    }
    if (transitionType === "wipe") {
        context.fillStyle = BackdropColor;
        context.fillRect(canvasWidth * progress, 0, canvasWidth * remaining, canvasHeight);
        return;
    }
    context.fillStyle = `rgba(0, 0, 0, ${remaining})`;
    context.fillRect(0, 0, canvasWidth, canvasHeight);
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length <= 1) {
        return words;
    }
    const lines: string[] = [];
    let currentLine = words[0];
    for (let index = 1; index < words.length; index++) {
        const candidate = `${currentLine} ${words[index]}`;
        if (context.measureText(candidate).width <= maxWidth || lines.length >= MaximumTitleLines - 1) {
            currentLine = candidate;
        } else {
            lines.push(currentLine);
            currentLine = words[index];
        }
    }
    lines.push(currentLine);
    return lines;
}

function resolveFontSize(textStyle: string, canvasWidth: number): number {
    if (textStyle === "title") {
        return Math.round(canvasWidth * 0.085);
    }
    if (textStyle === "tagline") {
        return Math.round(canvasWidth * 0.048);
    }
    if (textStyle === "actor") {
        return Math.round(canvasWidth * 0.042);
    }
    return Math.round(canvasWidth * 0.038);
}

function computeTitleOpacity(progress: number): number {
    if (progress < FadeEdgeFraction) {
        return progress / FadeEdgeFraction;
    }
    if (progress > 1 - FadeEdgeFraction) {
        return Math.max(0, (1 - progress) / FadeEdgeFraction);
    }
    return 1;
}

function drawTitleCard(
    context: CanvasRenderingContext2D,
    canvasWidth: number,
    canvasHeight: number,
    card: TrailerTitleCard,
    progress: number,
    accentColor: string
): void {
    const opacity = computeTitleOpacity(progress);
    const fontSize = resolveFontSize(card.textStyle, canvasWidth);
    const weight = card.textStyle === "title" ? "800" : "700";
    let scale = 1;
    let offsetY = 0;
    let glitchOffsetX = 0;
    if (card.animationStyle === "zoom-in") {
        scale = 0.9 + progress * 0.14;
    } else if (card.animationStyle === "slide-up") {
        offsetY = (1 - Math.min(1, progress * 3)) * 22;
    } else if (card.animationStyle === "glitch" && (progress < 0.2 || progress > 0.85)) {
        glitchOffsetX = Math.sin(progress * 120) * 6;
    }
    context.save();
    context.globalAlpha = opacity;
    context.translate(canvasWidth / 2 + glitchOffsetX, canvasHeight / 2 + offsetY);
    context.scale(scale, scale);
    context.font = `${weight} ${fontSize}px ${DefaultFontFamily}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    const maxWidth = canvasWidth * (1 - HorizontalPaddingRatio * 2);
    const lines = wrapText(context, card.text, maxWidth);
    const lineHeight = fontSize * 1.15;
    const startY = -((lines.length - 1) * lineHeight) / 2;
    context.shadowColor = "rgba(0, 0, 0, 0.85)";
    context.shadowBlur = 14;
    context.shadowOffsetY = 3;
    context.fillStyle = DefaultTextColor;
    for (let index = 0; index < lines.length; index++) {
        context.fillText(lines[index], 0, startY + index * lineHeight);
    }
    if (card.textStyle === "title" || card.textStyle === "label") {
        const barWidth = Math.min(maxWidth * 0.45, Math.max(48, fontSize * 2.2));
        const barY = startY + (lines.length - 0.5) * lineHeight + 12;
        context.shadowBlur = 0;
        context.fillStyle = accentColor;
        context.fillRect(-barWidth / 2, barY, barWidth, 3);
    }
    context.restore();
}

export function renderPosterFrame(
    canvas: HTMLCanvasElement,
    script: TrailerScript,
    title: string
): () => void {
    const context = canvas.getContext("2d");
    if (!context) {
        return () => { };
    }
    const drawOverlay = () => {
        drawVignette(context, canvas.width, canvas.height);
        drawTitleCard(
            context,
            canvas.width,
            canvas.height,
            {
                text: title.toUpperCase(),
                startTimeSeconds: 0,
                durationSeconds: 1,
                animationStyle: "tracking",
                textStyle: "title"
            },
            0.5,
            script.colorAccentHex
        );
    };
    const drawBackdrop = () => {
        context.fillStyle = BackdropColor;
        context.fillRect(0, 0, canvas.width, canvas.height);
        drawOverlay();
    };
    drawBackdrop();
    const firstScene = script.scenes[0];
    if (!firstScene) {
        return () => { };
    }
    const video = createVideoElement(firstScene.videoUrl, 1);
    let cancelled = false;
    const handleSeeked = () => {
        if (cancelled || video.videoWidth === 0) {
            return;
        }
        drawVideoCover(context, video, canvas.width, canvas.height, firstScene.zoomStart, firstScene.colorFilter);
        drawOverlay();
        video.removeAttribute("src");
        video.load();
    };
    const handleLoadedMetadata = () => {
        if (cancelled) {
            return;
        }
        video.currentTime = computeSafeStartOffset(video, firstScene);
    };
    video.addEventListener("loadedmetadata", handleLoadedMetadata, { once: true });
    video.addEventListener("seeked", handleSeeked, { once: true });
    video.load();
    return () => {
        cancelled = true;
        video.removeEventListener("loadedmetadata", handleLoadedMetadata);
        video.removeEventListener("seeked", handleSeeked);
        video.removeAttribute("src");
        video.load();
    };
}

export function startTrailerPlayback(
    canvas: HTMLCanvasElement,
    script: TrailerScript,
    onProgress: (progress: number) => void,
    onEnded: () => void
): TrailerPlaybackHandle {
    const context = canvas.getContext("2d");
    if (!context) {
        onEnded();
        return { stop: () => { } };
    }
    const videos = script.scenes.map((scene) => createVideoElement(scene.videoUrl, scene.playbackRate));
    videos.forEach((video, index) => {
        const scene = script.scenes[index];
        video.addEventListener("loadedmetadata", () => {
            video.currentTime = computeSafeStartOffset(video, scene);
        }, { once: true });
        video.load();
    });
    let activeSceneIndex = -1;
    let animationFrameId = 0;
    let stopped = false;
    const startedAt = performance.now();
    const totalDuration = Math.max(1, script.totalDurationSeconds);
    const renderFrame = (timestamp: number) => {
        if (stopped) {
            return;
        }
        const elapsedSeconds = (timestamp - startedAt) / 1000;
        if (elapsedSeconds >= totalDuration) {
            onProgress(1);
            stop();
            onEnded();
            return;
        }
        onProgress(elapsedSeconds / totalDuration);
        context.fillStyle = BackdropColor;
        context.fillRect(0, 0, canvas.width, canvas.height);
        const sceneInfo = resolveScene(script.scenes, elapsedSeconds);
        if (sceneInfo) {
            const video = videos[sceneInfo.sceneIndex];
            if (sceneInfo.sceneIndex !== activeSceneIndex) {
                if (activeSceneIndex >= 0) {
                    videos[activeSceneIndex].pause();
                }
                activeSceneIndex = sceneInfo.sceneIndex;
                video.play().catch(() => { });
            }
            if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0) {
                const zoom = sceneInfo.scene.zoomStart + (sceneInfo.scene.zoomEnd - sceneInfo.scene.zoomStart) * sceneInfo.progress;
                drawVideoCover(context, video, canvas.width, canvas.height, zoom, sceneInfo.scene.colorFilter);
            }
            drawVignette(context, canvas.width, canvas.height);
            if (sceneInfo.sceneIndex > 0) {
                drawTransition(context, canvas.width, canvas.height, sceneInfo.scene.transitionType, sceneInfo.localTime);
            }
        }
        const titleInfo = resolveTitleCard(script.titleCards, elapsedSeconds);
        if (titleInfo) {
            drawTitleCard(
                context,
                canvas.width,
                canvas.height,
                titleInfo.card,
                titleInfo.progress,
                script.colorAccentHex
            );
        }
        animationFrameId = window.requestAnimationFrame(renderFrame);
    };
    const stop = () => {
        if (stopped) {
            return;
        }
        stopped = true;
        window.cancelAnimationFrame(animationFrameId);
        for (const video of videos) {
            video.pause();
            video.removeAttribute("src");
            video.load();
        }
    };
    animationFrameId = window.requestAnimationFrame(renderFrame);
    return { stop };
}
