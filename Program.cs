using Task6.Application.Interfaces;
using Task6.Application.Options;
using Task6.Application.Services;
using Task6.Infrastructure.Localization;
using Task6.Infrastructure.Media;
using Task6.Infrastructure.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services
    .AddOptions<MovieGenerationOptions>()
    .BindConfiguration(MovieGenerationOptions.SectionName)
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services
    .AddOptions<LocalizationOptions>()
    .BindConfiguration(LocalizationOptions.SectionName)
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services
    .AddOptions<MediaOptions>()
    .BindConfiguration(MediaOptions.SectionName)
    .ValidateDataAnnotations()
    .ValidateOnStart();

builder.Services.AddSingleton<ILocaleProvider, JsonLocaleProvider>();
builder.Services.AddSingleton<IMediaCatalogProvider, MediaCatalogProvider>();
builder.Services.AddSingleton<TrailerScriptBuilder>();
builder.Services.AddSingleton<IMovieGenerator, MovieGenerator>();

var application = builder.Build();

application.Services.GetRequiredService<ILocaleProvider>();
application.Services.GetRequiredService<IMediaCatalogProvider>();

application.UseDefaultFiles();
application.UseStaticFiles();

application.MapControllers();
application.MapFallbackToFile("index.html");

string? port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrEmpty(port))
{
    application.Run($"http://0.0.0.0:{port}");
}
else
{
    application.Run();
}
