using Task6.Domain.Entities;

namespace Task6.Application.Interfaces;

public interface IMediaCatalogProvider
{
    string[] GetMoods();

    MediaClip[] GetClipsByMood(string mood);
}
