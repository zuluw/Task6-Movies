namespace Task6.Api.Contracts.Responses;

public sealed class TrailerTitleCardResponse
{
    public string Text { get; init; } = string.Empty;

    public double StartTimeSeconds { get; init; }

    public double DurationSeconds { get; init; }

    public string AnimationStyle { get; init; } = string.Empty;

    public string TextStyle { get; init; } = string.Empty;
}
