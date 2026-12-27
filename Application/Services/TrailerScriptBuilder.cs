using Task6.Application.Interfaces;
using Task6.Domain.Entities;

namespace Task6.Application.Services;

public sealed class TrailerScriptBuilder
{
    private const int SceneCount = 3;

    private const double MinimumSceneDurationSeconds = 2.4;

    private const double MaximumSceneDurationSeconds = 3.0;

    private const double MinimumPlaybackRate = 0.85;

    private const double MaximumPlaybackRate = 1.25;

    private const double BaseZoom = 1.0;

    private const double MaximumZoomDelta = 0.18;

    private const double CoinFlipProbability = 0.5;

    private const int MinimumTempoBeatsPerMinute = 95;

    private const int MaximumTempoBeatsPerMinute = 142;

    private const double LeadCardFraction = 0.2;

    private const double TaglineCardFraction = 0.24;

    private const double ActorCardFraction = 0.22;

    private const double CardGapSeconds = 0.15;

    private const double MinimumTitleCardDurationSeconds = 0.5;

    private const int RoundingDigits = 2;

    private const string DefaultMood = "dark";

    private const string LabelStyle = "label";

    private const string TaglineStyle = "tagline";

    private const string ActorStyle = "actor";

    private const string TitleStyle = "title";

    private static readonly string[] ColorFilters =
    [
        "grayscale(100%) contrast(1.25) brightness(0.9)",
        "contrast(1.2) saturate(1.3) brightness(0.92)",
        "sepia(0.35) contrast(1.15) brightness(0.9)",
        "saturate(0.45) contrast(1.35) brightness(0.88)",
        "contrast(1.15) saturate(1.1) hue-rotate(-15deg) brightness(0.92)",
        "brightness(0.85) contrast(1.3) saturate(0.8)",
        "contrast(1.25) saturate(0.7) hue-rotate(15deg) brightness(0.88)"
    ];

    private static readonly string[] TransitionTypes =
    [
        "fade",
        "flash",
        "wipe",
        "cut"
    ];

    private static readonly string[] AnimationStyles =
    [
        "zoom-in",
        "slide-up",
        "glitch",
        "tracking"
    ];

    private static readonly string[] AccentColors =
    [
        "#e5e7eb",
        "#60a5fa",
        "#f59e0b",
        "#ef4444",
        "#34d399",
        "#a78bfa"
    ];

    private static readonly double[] BaseFrequencies =
    [
        110.0,
        123.47,
        130.81,
        146.83,
        164.81,
        174.61,
        196.0
    ];

    private readonly IMediaCatalogProvider mediaCatalogProvider;

    public TrailerScriptBuilder(IMediaCatalogProvider mediaCatalogProvider)
    {
        this.mediaCatalogProvider = mediaCatalogProvider;
    }

    public TrailerScript BuildScript(LocaleDataset locale, string movieTitle, string leadActor, SeededRandom random)
    {
        string mood = PickMood(random);
        TrailerScene[] scenes = BuildScenes(mood, random);
        double totalDuration = Math.Round(scenes.Sum(scene => scene.DurationSeconds), RoundingDigits);
        TrailerTitleCard[] titleCards = BuildTitleCards(locale, movieTitle, leadActor, totalDuration, random);
        return new TrailerScript
        {
            TotalDurationSeconds = totalDuration,
            AudioMood = mood,
            TempoBeatsPerMinute = random.NextInteger(MinimumTempoBeatsPerMinute, MaximumTempoBeatsPerMinute + 1),
            BaseFrequencyHertz = random.PickItem(BaseFrequencies),
            ColorAccentHex = random.PickItem(AccentColors),
            Scenes = scenes,
            TitleCards = titleCards
        };
    }

    private string PickMood(SeededRandom random)
    {
        string[] moods = mediaCatalogProvider.GetMoods();
        return moods.Length > 0 ? random.PickItem(moods) : DefaultMood;
    }

    private TrailerScene[] BuildScenes(string mood, SeededRandom random)
    {
        MediaClip[] clips = mediaCatalogProvider.GetClipsByMood(mood);
        if (clips.Length == 0)
        {
            return [];
        }
        TrailerScene[] scenes = new TrailerScene[SceneCount];
        HashSet<string> usedUrls = [];
        for (int index = 0; index < SceneCount; index++)
        {
            MediaClip clip = PickClip(clips, usedUrls, random);
            usedUrls.Add(clip.Url);
            scenes[index] = CreateScene(clip, random);
        }
        return scenes;
    }

    private static MediaClip PickClip(MediaClip[] clips, HashSet<string> usedUrls, SeededRandom random)
    {
        if (usedUrls.Count >= clips.Length)
        {
            return random.PickItem(clips);
        }
        MediaClip[] availableClips = clips.Where(clip => !usedUrls.Contains(clip.Url)).ToArray();
        return random.PickItem(availableClips);
    }

    private static TrailerScene CreateScene(MediaClip clip, SeededRandom random)
    {
        double duration = Math.Round(random.NextDouble(MinimumSceneDurationSeconds, MaximumSceneDurationSeconds), RoundingDigits);
        double playbackRate = Math.Round(random.NextDouble(MinimumPlaybackRate, MaximumPlaybackRate), RoundingDigits);
        double consumedClipSeconds = duration * playbackRate;
        double maximumStartOffset = Math.Max(0, clip.DurationSeconds - consumedClipSeconds);
        double startOffset = Math.Round(random.NextDouble(0, maximumStartOffset), RoundingDigits);
        double zoomDelta = Math.Round(random.NextDouble(0, MaximumZoomDelta), RoundingDigits);
        bool zoomsIn = random.NextBoolean(CoinFlipProbability);
        return new TrailerScene
        {
            VideoUrl = clip.Url,
            StartTimeSeconds = startOffset,
            DurationSeconds = duration,
            PlaybackRate = playbackRate,
            ZoomStart = zoomsIn ? BaseZoom : Math.Round(BaseZoom + zoomDelta, RoundingDigits),
            ZoomEnd = zoomsIn ? Math.Round(BaseZoom + zoomDelta, RoundingDigits) : BaseZoom,
            ColorFilter = random.PickItem(ColorFilters),
            TransitionType = random.PickItem(TransitionTypes)
        };
    }

    private static TrailerTitleCard[] BuildTitleCards(
        LocaleDataset locale,
        string movieTitle,
        string leadActor,
        double totalDuration,
        SeededRandom random)
    {
        double leadDuration = Math.Round(totalDuration * LeadCardFraction, RoundingDigits);
        double taglineDuration = Math.Round(totalDuration * TaglineCardFraction, RoundingDigits);
        double actorDuration = Math.Round(totalDuration * ActorCardFraction, RoundingDigits);
        double titleStart = Math.Round(leadDuration + taglineDuration + actorDuration, RoundingDigits);
        double titleDuration = Math.Round(Math.Max(1, totalDuration - titleStart), RoundingDigits);
        string releaseLabel = random.PickItem(locale.ReleaseLabels).ToUpperInvariant();
        string tagline = random.PickItem(locale.TrailerTaglines).ToUpperInvariant();
        string actorLabel = leadActor.ToUpperInvariant();
        string upperTitle = movieTitle.ToUpperInvariant();
        return
        [
            CreateTitleCard(releaseLabel, 0, leadDuration - CardGapSeconds, LabelStyle, random),
            CreateTitleCard(tagline, leadDuration, taglineDuration - CardGapSeconds, TaglineStyle, random),
            CreateTitleCard(actorLabel, leadDuration + taglineDuration, actorDuration - CardGapSeconds, ActorStyle, random),
            CreateTitleCard(upperTitle, titleStart, titleDuration, TitleStyle, random)
        ];
    }

    private static TrailerTitleCard CreateTitleCard(
        string text,
        double startTimeSeconds,
        double durationSeconds,
        string textStyle,
        SeededRandom random)
    {
        return new TrailerTitleCard
        {
            Text = text,
            StartTimeSeconds = Math.Round(startTimeSeconds, RoundingDigits),
            DurationSeconds = Math.Round(Math.Max(MinimumTitleCardDurationSeconds, durationSeconds), RoundingDigits),
            AnimationStyle = random.PickItem(AnimationStyles),
            TextStyle = textStyle
        };
    }
}
