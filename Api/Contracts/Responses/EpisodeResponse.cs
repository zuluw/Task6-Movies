namespace Task6.Api.Contracts.Responses;

public sealed class EpisodeResponse
{
    public int Number { get; init; }

    public string Title { get; init; } = string.Empty;

    public int DurationMinutes { get; init; }
}
