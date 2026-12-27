using System.Text.Json;
using Microsoft.Extensions.Options;
using Task6.Application.Interfaces;
using Task6.Domain.Entities;
using Task6.Infrastructure.Options;

namespace Task6.Infrastructure.Media;

public sealed class MediaCatalogProvider : IMediaCatalogProvider
{
    private static readonly JsonSerializerOptions SerializerOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private readonly Dictionary<string, MediaClip[]> clipsByMood;

    private readonly MediaClip[] allClips;

    private readonly string[] moods;

    public MediaCatalogProvider(IOptions<MediaOptions> options)
    {
        string filePath = ResolveFilePath(options.Value.ClipsFilePath);
        allClips = LoadClips(filePath);
        clipsByMood = GroupClipsByMood(allClips);
        moods = clipsByMood.Keys.OrderBy(mood => mood, StringComparer.OrdinalIgnoreCase).ToArray();
    }

    public string[] GetMoods()
    {
        return moods;
    }

    public MediaClip[] GetClipsByMood(string mood)
    {
        return clipsByMood.TryGetValue(mood, out MediaClip[]? clips) ? clips : allClips;
    }

    private static string ResolveFilePath(string configuredPath)
    {
        string fullPath = Path.IsPathRooted(configuredPath)
            ? configuredPath
            : Path.Combine(AppContext.BaseDirectory, configuredPath);
        if (!File.Exists(fullPath))
        {
            throw new FileNotFoundException($"Media clips file not found: {fullPath}");
        }
        return fullPath;
    }

    private static MediaClip[] LoadClips(string filePath)
    {
        string jsonContent = File.ReadAllText(filePath);
        MediaClip[]? clips = JsonSerializer.Deserialize<MediaClip[]>(jsonContent, SerializerOptions);
        if (clips is null || clips.Length == 0)
        {
            throw new InvalidOperationException($"Media clips file is empty or invalid: {filePath}");
        }
        return clips;
    }

    private static Dictionary<string, MediaClip[]> GroupClipsByMood(MediaClip[] clips)
    {
        return clips
            .Where(clip => !string.IsNullOrWhiteSpace(clip.Mood) && !string.IsNullOrWhiteSpace(clip.Url))
            .GroupBy(clip => clip.Mood, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(group => group.Key, group => group.ToArray(), StringComparer.OrdinalIgnoreCase);
    }
}
