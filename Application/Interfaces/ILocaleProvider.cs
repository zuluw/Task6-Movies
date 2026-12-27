using Task6.Domain.Entities;

namespace Task6.Application.Interfaces;

public interface ILocaleProvider
{
    LocaleDataset[] GetAll();

    LocaleDataset? FindByCode(string localeCode);
}
