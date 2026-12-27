using System.ComponentModel.DataAnnotations;

namespace Task6.Infrastructure.Options;

public sealed class LocalizationOptions
{
    public const string SectionName = "Localization";

    [Required]
    public string LocalesDirectory { get; init; } = string.Empty;
}
