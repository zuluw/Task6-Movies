using System.ComponentModel.DataAnnotations;

namespace Task6.Application.Options;

public sealed class MovieGenerationOptions
{
    public const string SectionName = "MovieGeneration";

    [Range(1, 100)]
    public int PageSize { get; init; }

    [Required]
    public string DefaultLocale { get; init; } = string.Empty;

    [Range(typeof(long), "0", "9223372036854775807")]
    public long DefaultSeed { get; init; }

    [Range(0.0, 10.0)]
    public double DefaultLikes { get; init; }

    [Range(0.0, 10.0)]
    public double DefaultReviews { get; init; }
}
