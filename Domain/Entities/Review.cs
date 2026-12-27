namespace Task6.Domain.Entities;

public sealed class Review
{
    public string Author { get; init; } = string.Empty;

    public string Organization { get; init; } = string.Empty;

    public string Text { get; init; } = string.Empty;
}
