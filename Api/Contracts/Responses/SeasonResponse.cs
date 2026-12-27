namespace Task6.Api.Contracts.Responses;

public sealed class SeasonResponse
{
    public int Number { get; init; }

    public EpisodeResponse[] Episodes { get; init; } = [];
}
