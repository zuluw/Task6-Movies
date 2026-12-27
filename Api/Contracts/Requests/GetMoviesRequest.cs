using System.ComponentModel.DataAnnotations;

namespace Task6.Api.Contracts.Requests;

public sealed class GetMoviesRequest
{
    public string? Locale { get; init; }

    [Range(typeof(long), "0", "9223372036854775807")]
    public long? Seed { get; init; }

    [Range(1, int.MaxValue)]
    public int Page { get; init; } = 1;

    [Range(0.0, 10.0)]
    public double? Likes { get; init; }

    [Range(0.0, 10.0)]
    public double? Reviews { get; init; }
}
