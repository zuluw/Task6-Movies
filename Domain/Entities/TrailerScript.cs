namespace Task6.Domain.Entities;

public sealed class TrailerScript
{
    public double TotalDurationSeconds { get; init; }

    public string AudioMood { get; init; } = string.Empty;

    public int TempoBeatsPerMinute { get; init; }

    public double BaseFrequencyHertz { get; init; }

    public string ColorAccentHex { get; init; } = string.Empty;

    public TrailerScene[] Scenes { get; init; } = [];

    public TrailerTitleCard[] TitleCards { get; init; } = [];
}
