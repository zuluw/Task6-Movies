namespace Task6.Api.Contracts.Responses;

public sealed class TrailerScriptResponse
{
    public double TotalDurationSeconds { get; init; }

    public string AudioMood { get; init; } = string.Empty;

    public int TempoBeatsPerMinute { get; init; }

    public double BaseFrequencyHertz { get; init; }

    public string ColorAccentHex { get; init; } = string.Empty;

    public TrailerSceneResponse[] Scenes { get; init; } = [];

    public TrailerTitleCardResponse[] TitleCards { get; init; } = [];
}
