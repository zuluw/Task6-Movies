namespace Task6.Domain.Entities;

public sealed class Episode
{
    public int Number { get; init; }

    public string Title { get; init; } = string.Empty;

    public int DurationMinutes { get; init; }
}
