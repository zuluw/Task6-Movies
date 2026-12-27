namespace Task6.Domain.Entities;

public sealed class LocaleDataset
{
    public string Code { get; init; } = string.Empty;

    public string DisplayName { get; init; } = string.Empty;

    public string BogusLocale { get; init; } = string.Empty;

    public string[] Genres { get; init; } = [];

    public string[] AgeRatings { get; init; } = [];

    public string[] Adjectives { get; init; } = [];

    public string[] Nouns { get; init; } = [];

    public string[] Verbs { get; init; } = [];

    public string[] TitleTemplates { get; init; } = [];

    public string[] SynopsisTemplates { get; init; } = [];

    public string[] ReviewTemplates { get; init; } = [];

    public string[] TrailerTaglines { get; init; } = [];

    public string[] ReleaseLabels { get; init; } = [];

    public string[] BadgeLabels { get; init; } = [];

    public string[] EpisodeTemplates { get; init; } = [];
}
