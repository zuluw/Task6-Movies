using Microsoft.AspNetCore.Mvc;
using Task6.Api.Contracts.Responses;
using Task6.Application.Interfaces;

namespace Task6.Api.Controllers;

[ApiController]
[Route("api/locales")]
public sealed class LocalesController : ControllerBase
{
    private readonly ILocaleProvider localeProvider;

    public LocalesController(ILocaleProvider localeProvider)
    {
        this.localeProvider = localeProvider;
    }

    [HttpGet]
    public ActionResult<LocaleOptionResponse[]> GetLocales()
    {
        LocaleOptionResponse[] locales = localeProvider
            .GetAll()
            .Select(locale => new LocaleOptionResponse
            {
                Code = locale.Code,
                DisplayName = locale.DisplayName
            })
            .ToArray();
        return Ok(locales);
    }
}
