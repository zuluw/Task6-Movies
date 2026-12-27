using Task6.Domain.Entities;

namespace Task6.Application.Interfaces;

public interface IMovieGenerator
{
    Movie[] GeneratePage(LocaleDataset locale, long seed, int pageNumber, double averageLikes, double averageReviews);
}
