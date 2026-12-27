namespace Task6.Domain.Entities;

public sealed class Season
{
    public int Number { get; init; }

    public Episode[] Episodes { get; init; } = [];
}
