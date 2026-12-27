namespace Task6.Api.Contracts.Responses;

public sealed class ReviewResponse
{
    public string Author { get; init; } = string.Empty;

    public string Organization { get; init; } = string.Empty;

    public string Text { get; init; } = string.Empty;
}
