using System.ComponentModel.DataAnnotations;

namespace Task6.Infrastructure.Options;

public sealed class MediaOptions
{
    public const string SectionName = "Media";

    [Required]
    public string ClipsFilePath { get; init; } = string.Empty;
}
