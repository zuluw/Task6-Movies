using Bogus;
using Microsoft.Extensions.Options;
using Task6.Application.Interfaces;
using Task6.Application.Options;
using Task6.Domain.Entities;

namespace Task6.Application.Services;

public sealed class MovieGenerator : IMovieGenerator
{
    private const ulong CoreSalt = 0x11A2B3C4D5E6F701UL;

    private const ulong LikesSalt = 0x22B3C4D5E6F70802UL;

    private const ulong ReviewsSalt = 0x33C4D5E6F7081903UL;

    private const ulong SeriesSalt = 0x44D5E6F708192A04UL;

    private const int MinimumActors = 2;

    private const int MaximumActors = 4;

    private const int MinimumYear = 1975;

    private const int MaximumYear = 2026;

    private const int MinimumDurationMinutes = 78;

    private const int MaximumDurationMinutes = 185;

    private const int MinimumSeasons = 1;

    private const int MaximumSeasons = 5;

    private const int MinimumEpisodesPerSeason = 4;

    private const int MaximumEpisodesPerSeason = 10;

    private const int MinimumEpisodeMinutes = 38;

    private const int MaximumEpisodeMinutes = 62;

    private const double MinimumRating = 4.2;

    private const double MaximumRating = 9.4;

    private const int RatingDecimals = 1;

    private const double BadgeProbability = 0.35;

    private const double SeriesProbability = 0.35;

    private const string AdjectiveToken = "{adj}";

    private const string NounToken = "{noun}";

    private const string VerbToken = "{verb}";

    private const string CityToken = "{city}";

    private const string NameToken = "{name}";

    private const string CompanyToken = "{company}";

    private const string TitleToken = "{title}";

    private readonly MovieGenerationOptions options;

    private readonly TrailerScriptBuilder trailerScriptBuilder;

    public MovieGenerator(IOptions<MovieGenerationOptions> options, TrailerScriptBuilder trailerScriptBuilder)
    {
        this.options = options.Value;
        this.trailerScriptBuilder = trailerScriptBuilder;
    }

    public Movie[] GeneratePage(LocaleDataset locale, long seed, int pageNumber, double averageLikes, double averageReviews)
    {
        int pageSize = options.PageSize;
        Movie[] movies = new Movie[pageSize];
        long firstIndex = ((long)(pageNumber - 1) * pageSize) + 1;
        for (int offset = 0; offset < pageSize; offset++)
        {
            long recordIndex = firstIndex + offset;
            movies[offset] = GenerateMovie(locale, seed, recordIndex, averageLikes, averageReviews);
        }
        return movies;
    }

    private Movie GenerateMovie(LocaleDataset locale, long seed, long recordIndex, double averageLikes, double averageReviews)
    {
        ulong movieSeed = SeededRandom.DeriveMovieSeed(seed, recordIndex, locale.Code);
        SeededRandom rootRandom = new(movieSeed);
        SeededRandom coreRandom = rootRandom.CreateChild(CoreSalt);
        SeededRandom likesRandom = rootRandom.CreateChild(LikesSalt);
        SeededRandom reviewsRandom = rootRandom.CreateChild(ReviewsSalt);
        SeededRandom seriesRandom = rootRandom.CreateChild(SeriesSalt);
        Faker coreFaker = CreateFaker(locale.BogusLocale, coreRandom);
        string title = FillTemplate(coreRandom.PickItem(locale.TitleTemplates), locale, coreFaker, coreRandom, string.Empty);
        string[] actors = GenerateActors(coreFaker, coreRandom);
        string director = coreFaker.Name.FullName();
        string synopsis = FillTemplate(coreRandom.PickItem(locale.SynopsisTemplates), locale, coreFaker, coreRandom, title);
        int likes = likesRandom.NextFractionalCount(averageLikes);
        Review[] reviews = GenerateReviews(locale, title, reviewsRandom, averageReviews);
        TrailerScript trailer = trailerScriptBuilder.BuildScript(locale, title, actors[0], coreRandom);
        Season[] seasons = GenerateSeasons(locale, title, seriesRandom);
        bool isSeries = seasons.Length > 0;
        int durationMinutes = isSeries
            ? (int)Math.Round(seasons[0].Episodes.Average(episode => episode.DurationMinutes))
            : coreRandom.NextInteger(MinimumDurationMinutes, MaximumDurationMinutes + 1);
        return new Movie
        {
            Index = recordIndex,
            Title = title,
            Genre = coreRandom.PickItem(locale.Genres),
            Actors = actors,
            Director = director,
            Year = coreRandom.NextInteger(MinimumYear, MaximumYear + 1),
            DurationMinutes = durationMinutes,
            AgeRating = coreRandom.PickItem(locale.AgeRatings),
            Rating = Math.Round(coreRandom.NextDouble(MinimumRating, MaximumRating), RatingDecimals),
            Badge = PickBadge(locale, coreRandom),
            Synopsis = synopsis,
            Likes = likes,
            Reviews = reviews,
            Trailer = trailer,
            IsSeries = isSeries,
            Seasons = seasons
        };
    }

    private static Season[] GenerateSeasons(LocaleDataset locale, string title, SeededRandom random)
    {
        if (locale.EpisodeTemplates.Length == 0 || !random.NextBoolean(SeriesProbability))
        {
            return [];
        }
        Faker episodeFaker = CreateFaker(locale.BogusLocale, random);
        int seasonCount = random.NextInteger(MinimumSeasons, MaximumSeasons + 1);
        Season[] seasons = new Season[seasonCount];
        for (int seasonIndex = 0; seasonIndex < seasonCount; seasonIndex++)
        {
            seasons[seasonIndex] = new Season
            {
                Number = seasonIndex + 1,
                Episodes = GenerateEpisodes(locale, title, episodeFaker, random)
            };
        }
        return seasons;
    }

    private static Episode[] GenerateEpisodes(LocaleDataset locale, string title, Faker faker, SeededRandom random)
    {
        int episodeCount = random.NextInteger(MinimumEpisodesPerSeason, MaximumEpisodesPerSeason + 1);
        Episode[] episodes = new Episode[episodeCount];
        for (int episodeIndex = 0; episodeIndex < episodeCount; episodeIndex++)
        {
            string template = random.PickItem(locale.EpisodeTemplates);
            episodes[episodeIndex] = new Episode
            {
                Number = episodeIndex + 1,
                Title = FillTemplate(template, locale, faker, random, title),
                DurationMinutes = random.NextInteger(MinimumEpisodeMinutes, MaximumEpisodeMinutes + 1)
            };
        }
        return episodes;
    }

    private static Faker CreateFaker(string bogusLocale, SeededRandom random)
    {
        int fakerSeed = random.NextInteger(1, int.MaxValue);
        return new Faker(bogusLocale)
        {
            Random = new Randomizer(fakerSeed)
        };
    }

    private static string[] GenerateActors(Faker faker, SeededRandom random)
    {
        int actorCount = random.NextInteger(MinimumActors, MaximumActors + 1);
        string[] actors = new string[actorCount];
        for (int index = 0; index < actorCount; index++)
        {
            actors[index] = faker.Name.FullName();
        }
        return actors;
    }

    private static Review[] GenerateReviews(LocaleDataset locale, string title, SeededRandom random, double averageReviews)
    {
        int reviewCount = random.NextFractionalCount(averageReviews);
        if (reviewCount == 0)
        {
            return [];
        }
        Faker reviewFaker = CreateFaker(locale.BogusLocale, random);
        Review[] reviews = new Review[reviewCount];
        for (int index = 0; index < reviewCount; index++)
        {
            string template = random.PickItem(locale.ReviewTemplates);
            reviews[index] = new Review
            {
                Author = reviewFaker.Name.FullName(),
                Organization = reviewFaker.Company.CompanyName(),
                Text = FillTemplate(template, locale, reviewFaker, random, title)
            };
        }
        return reviews;
    }

    private static string PickBadge(LocaleDataset locale, SeededRandom random)
    {
        bool hasBadge = locale.BadgeLabels.Length > 0 && random.NextBoolean(BadgeProbability);
        return hasBadge ? random.PickItem(locale.BadgeLabels) : string.Empty;
    }

    private static string FillTemplate(string template, LocaleDataset locale, Faker faker, SeededRandom random, string movieTitle)
    {
        string result = template;
        if (result.Contains(AdjectiveToken))
        {
            result = result.Replace(AdjectiveToken, random.PickItem(locale.Adjectives));
        }
        if (result.Contains(NounToken))
        {
            result = result.Replace(NounToken, random.PickItem(locale.Nouns));
        }
        if (result.Contains(VerbToken))
        {
            result = result.Replace(VerbToken, random.PickItem(locale.Verbs));
        }
        if (result.Contains(CityToken))
        {
            result = result.Replace(CityToken, faker.Address.City());
        }
        if (result.Contains(NameToken))
        {
            result = result.Replace(NameToken, faker.Name.FullName());
        }
        if (result.Contains(CompanyToken))
        {
            result = result.Replace(CompanyToken, faker.Company.CompanyName());
        }
        if (result.Contains(TitleToken))
        {
            result = result.Replace(TitleToken, movieTitle);
        }
        return result;
    }
}
