namespace Task6.Domain.Entities;

public sealed class TrailerScene
{
    public string VideoUrl { get; init; } = string.Empty;

    public double StartTimeSeconds { get; init; }

    public double DurationSeconds { get; init; }

    public double PlaybackRate { get; init; }

    public double ZoomStart { get; init; }

    public double ZoomEnd { get; init; }

    public string ColorFilter { get; init; } = string.Empty;

    public string TransitionType { get; init; } = string.Empty;
}
