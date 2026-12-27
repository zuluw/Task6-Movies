using System.Text.Json;
using Microsoft.Extensions.Options;
using Task6.Application.Interfaces;
using Task6.Domain.Entities;
using Task6.Infrastructure.Options;

namespace Task6.Infrastructure.Localization;

public sealed class JsonLocaleProvider : ILocaleProvider
{
    private const string JsonSearchPattern = "*.json";

    private static readonly JsonSerializerOptions SerializerOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    private readonly Dictionary<string, LocaleDataset> localesByCode;

    private readonly LocaleDataset[] locales;

    public JsonLocaleProvider(IOptions<LocalizationOptions> options)
    {
        string directoryPath = ResolveDirectoryPath(options.Value.LocalesDirectory);
        locales = LoadLocales(directoryPath);
        localesByCode = locales.ToDictionary(locale => locale.Code, StringComparer.OrdinalIgnoreCase);
    }

    public LocaleDataset[] GetAll()
    {
        return locales;
    }

    public LocaleDataset? FindByCode(string localeCode)
    {
        return localesByCode.TryGetValue(localeCode, out LocaleDataset? locale) ? locale : null;
    }

    private static string ResolveDirectoryPath(string configuredPath)
    {
        string fullPath = Path.IsPathRooted(configuredPath)
            ? configuredPath
            : Path.Combine(AppContext.BaseDirectory, configuredPath);
        if (!Directory.Exists(fullPath))
        {
            throw new DirectoryNotFoundException($"Locales directory not found: {fullPath}");
        }
        return fullPath;
    }

    private static LocaleDataset[] LoadLocales(string directoryPath)
    {
        string[] filePaths = Directory.GetFiles(directoryPath, JsonSearchPattern);
        if (filePaths.Length == 0)
        {
            throw new InvalidOperationException($"No locale files found in: {directoryPath}");
        }
        LocaleDataset[] loadedLocales = new LocaleDataset[filePaths.Length];
        for (int index = 0; index < filePaths.Length; index++)
        {
            loadedLocales[index] = LoadLocale(filePaths[index]);
        }
        return loadedLocales.OrderBy(locale => locale.DisplayName, StringComparer.OrdinalIgnoreCase).ToArray();
    }

    private static LocaleDataset LoadLocale(string filePath)
    {
        string jsonContent = File.ReadAllText(filePath);
        LocaleDataset? dataset = JsonSerializer.Deserialize<LocaleDataset>(jsonContent, SerializerOptions);
        if (dataset is null || string.IsNullOrWhiteSpace(dataset.Code))
        {
            throw new InvalidOperationException($"Invalid locale dataset file: {filePath}");
        }
        return dataset;
    }
}
