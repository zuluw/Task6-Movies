namespace Task6.Api.Contracts.Responses;

public sealed class MoviePageResponse
{
    public string Locale { get; init; } = string.Empty;

    public string Seed { get; init; } = string.Empty;

    public int Page { get; init; }

    public int PageSize { get; init; }

    public MovieResponse[] Movies { get; init; } = [];
}
