namespace Task6.Api.Contracts.Responses;

public sealed class MovieResponse
{
    public long Index { get; init; }

    public string Title { get; init; } = string.Empty;

    public string Genre { get; init; } = string.Empty;

    public string[] Actors { get; init; } = [];

    public string Director { get; init; } = string.Empty;

    public int Year { get; init; }

    public int DurationMinutes { get; init; }

    public string AgeRating { get; init; } = string.Empty;

    public double Rating { get; init; }

    public string Badge { get; init; } = string.Empty;

    public string Synopsis { get; init; } = string.Empty;

    public int Likes { get; init; }

    public ReviewResponse[] Reviews { get; init; } = [];

    public TrailerScriptResponse Trailer { get; init; } = new();

    public bool IsSeries { get; init; }

    public SeasonResponse[] Seasons { get; init; } = [];
}
