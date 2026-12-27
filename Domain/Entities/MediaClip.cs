namespace Task6.Domain.Entities;

public sealed class MediaClip
{
    public string Url { get; init; } = string.Empty;

    public double DurationSeconds { get; init; }

    public string Mood { get; init; } = string.Empty;
}
