using System.Globalization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Task6.Api.Contracts.Requests;
using Task6.Api.Contracts.Responses;
using Task6.Application.Interfaces;
using Task6.Application.Options;
using Task6.Domain.Entities;

namespace Task6.Api.Controllers;

[ApiController]
[Route("api/movies")]
public sealed class MoviesController : ControllerBase
{
    private readonly ILocaleProvider localeProvider;

    private readonly IMovieGenerator movieGenerator;

    private readonly MovieGenerationOptions options;

    public MoviesController(
        ILocaleProvider localeProvider,
        IMovieGenerator movieGenerator,
        IOptions<MovieGenerationOptions> options)
    {
        this.localeProvider = localeProvider;
        this.movieGenerator = movieGenerator;
        this.options = options.Value;
    }

    [HttpGet]
    public ActionResult<MoviePageResponse> GetMovies([FromQuery] GetMoviesRequest request)
    {
        string localeCode = string.IsNullOrWhiteSpace(request.Locale) ? options.DefaultLocale : request.Locale.Trim();
        LocaleDataset? locale = localeProvider.FindByCode(localeCode);
        if (locale is null)
        {
            return BadRequest(new { message = $"Unsupported locale: {localeCode}" });
        }
        long seed = request.Seed ?? options.DefaultSeed;
        double likes = request.Likes ?? options.DefaultLikes;
        double reviews = request.Reviews ?? options.DefaultReviews;
        Movie[] movies = movieGenerator.GeneratePage(locale, seed, request.Page, likes, reviews);
        MoviePageResponse response = new()
        {
            Locale = locale.Code,
            Seed = seed.ToString(CultureInfo.InvariantCulture),
            Page = request.Page,
            PageSize = options.PageSize,
            Movies = movies.Select(MapMovie).ToArray()
        };
        return Ok(response);
    }

    private static MovieResponse MapMovie(Movie movie)
    {
        return new MovieResponse
        {
            Index = movie.Index,
            Title = movie.Title,
            Genre = movie.Genre,
            Actors = movie.Actors,
            Director = movie.Director,
            Year = movie.Year,
            DurationMinutes = movie.DurationMinutes,
            AgeRating = movie.AgeRating,
            Rating = movie.Rating,
            Badge = movie.Badge,
            Synopsis = movie.Synopsis,
            Likes = movie.Likes,
            Reviews = movie.Reviews.Select(MapReview).ToArray(),
            Trailer = MapTrailer(movie.Trailer),
            IsSeries = movie.IsSeries,
            Seasons = movie.Seasons.Select(MapSeason).ToArray()
        };
    }

    private static ReviewResponse MapReview(Review review)
    {
        return new ReviewResponse
        {
            Author = review.Author,
            Organization = review.Organization,
            Text = review.Text
        };
    }

    private static TrailerScriptResponse MapTrailer(TrailerScript trailer)
    {
        return new TrailerScriptResponse
        {
            TotalDurationSeconds = trailer.TotalDurationSeconds,
            AudioMood = trailer.AudioMood,
            TempoBeatsPerMinute = trailer.TempoBeatsPerMinute,
            BaseFrequencyHertz = trailer.BaseFrequencyHertz,
            ColorAccentHex = trailer.ColorAccentHex,
            Scenes = trailer.Scenes.Select(MapScene).ToArray(),
            TitleCards = trailer.TitleCards.Select(MapTitleCard).ToArray()
        };
    }

    private static TrailerSceneResponse MapScene(TrailerScene scene)
    {
        return new TrailerSceneResponse
        {
            VideoUrl = scene.VideoUrl,
            StartTimeSeconds = scene.StartTimeSeconds,
            DurationSeconds = scene.DurationSeconds,
            PlaybackRate = scene.PlaybackRate,
            ZoomStart = scene.ZoomStart,
            ZoomEnd = scene.ZoomEnd,
            ColorFilter = scene.ColorFilter,
            TransitionType = scene.TransitionType
        };
    }

    private static TrailerTitleCardResponse MapTitleCard(TrailerTitleCard titleCard)
    {
        return new TrailerTitleCardResponse
        {
            Text = titleCard.Text,
            StartTimeSeconds = titleCard.StartTimeSeconds,
            DurationSeconds = titleCard.DurationSeconds,
            AnimationStyle = titleCard.AnimationStyle,
            TextStyle = titleCard.TextStyle
        };
    }

    private static SeasonResponse MapSeason(Season season)
    {
        return new SeasonResponse
        {
            Number = season.Number,
            Episodes = season.Episodes.Select(MapEpisode).ToArray()
        };
    }

    private static EpisodeResponse MapEpisode(Episode episode)
    {
        return new EpisodeResponse
        {
            Number = episode.Number,
            Title = episode.Title,
            DurationMinutes = episode.DurationMinutes
        };
    }
}
