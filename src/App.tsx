import { useEffect, useState } from 'react';
import { CitySearch } from './components/CitySearch';
import { CurrentWeather } from './components/CurrentWeather';
import { DailyForecast } from './components/DailyForecast';
import { HourlyForecast } from './components/HourlyForecast';
import { LanguageToggle } from './components/LanguageToggle';
import { localeFor, messages, useLanguage, type Lang } from './lib/i18n';
import { fetchForecast } from './lib/api';
import { selectNextHours } from './lib/forecast';
import { skyTheme } from './lib/sky';
import { getWeatherInfo } from './lib/weatherCodes';
import type { Forecast, Place } from './lib/types';

/** Cidade mostrada ao abrir o painel, antes de qualquer pesquisa. */
const DEFAULT_PLACE: Place = {
  id: 0,
  name: 'Oliveira de Azeméis',
  latitude: 40.839,
  longitude: -8.476,
  admin1: 'Aveiro',
  country: 'Portugal',
};

type ForecastState =
  | { status: 'loading' }
  | { status: 'ready'; forecast: Forecast }
  | { status: 'error'; message: string };

/** 40.839 -> "40,84° N" (pt) / "40.84° N" (en), coordenadas da carta. */
function formatCoordinate(
  value: number,
  positive: string,
  negative: string,
  lang: Lang,
): string {
  const degrees = Math.abs(value)
    .toFixed(2)
    .replace('.', lang === 'en' ? '.' : ',');
  return `${degrees}° ${value >= 0 ? positive : negative}`;
}

/**
 * Fundo-carta: grelha de coordenadas e curvas de nível desenhadas em
 * traço fino sobre a cor lisa do céu do local (data-sky). As marcas
 * nos bordos são as coordenadas reais do local escolhido, ±1 grau -
 * é a moldura de uma carta sinótica, não um céu fotográfico.
 */
function ChartBackdrop({ lang, place }: { lang: Lang; place: Place }) {
  const longitudes = [-1, 0, 1].map((offset) =>
    formatCoordinate(place.longitude + offset, 'E', lang === 'en' ? 'W' : 'O', lang),
  );
  const latitudes = [1, 0, -1].map((offset) =>
    formatCoordinate(place.latitude + offset, 'N', 'S', lang),
  );

  return (
    <div className="atmosphere" aria-hidden="true">
      <svg className="chart-contours" viewBox="0 0 600 600" focusable="false">
        {[70, 130, 195, 265, 340].map((r) => (
          <path
            key={r}
            d={`M ${300 - r} 300 C ${300 - r} ${300 - r * 0.72}, ${300 - r * 0.55} ${300 - r}, 300 ${300 - r} C ${300 + r * 0.62} ${300 - r}, ${300 + r} ${300 - r * 0.6}, ${300 + r} 300 C ${300 + r} ${300 + r * 0.7}, ${300 + r * 0.5} ${300 + r}, 300 ${300 + r} C ${300 - r * 0.58} ${300 + r}, ${300 - r} ${300 + r * 0.62}, ${300 - r} 300 Z`}
          />
        ))}
        <circle cx="300" cy="300" r="5" className="chart-contours-centre" />
        <path d="M300 268v-22M300 354v-22M268 300h-22M354 300h-22" className="chart-contours-ticks" />
      </svg>
      <span className="chart-orb" />
      <span className="chart-precip" />
      <div className="chart-scale chart-scale-top">
        {longitudes.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="chart-scale chart-scale-left">
        {latitudes.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useLanguage();
  const t = messages[lang];
  const [place, setPlace] = useState<Place>(DEFAULT_PLACE);
  const [state, setState] = useState<ForecastState>({ status: 'loading' });
  const [refreshCount, setRefreshCount] = useState(0);

  // O estado "loading" é definido nos eventos (escolher cidade, atualizar),
  // não dentro do efeito - o efeito só sincroniza com a API externa.
  function handleSelect(nextPlace: Place) {
    setPlace(nextPlace);
    setState({ status: 'loading' });
  }

  function handleRefresh() {
    setState({ status: 'loading' });
    setRefreshCount((count) => count + 1);
  }

  useEffect(() => {
    const controller = new AbortController();

    fetchForecast(place, controller.signal, lang)
      .then((forecast) => {
        if (!controller.signal.aborted) setState({ status: 'ready', forecast });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setState({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : messages[lang].forecastErrorFallback,
        });
      });

    return () => controller.abort();
    // refreshCount força um novo pedido para o mesmo local ("Atualizar").
  }, [place, refreshCount, lang]);

  const forecast = state.status === 'ready' ? state.forecast : null;
  const nextHours = forecast
    ? selectNextHours(forecast.hourly, forecast.current.time, 12)
    : [];
  const today = forecast?.daily.find(
    (day) => day.date === forecast.current.time.slice(0, 10),
  );
  // Sem dados ainda (loading/erro), carta neutra de dia nublado: não se
  // inventa condição nenhuma, é só o fundo enquanto a previsão não chega.
  const sky = forecast
    ? skyTheme({
        category: getWeatherInfo(forecast.current.weatherCode).category,
        isDay: forecast.current.isDay,
        currentTime: forecast.current.time,
        sunrise: today?.sunrise,
        sunset: today?.sunset,
      })
    : 'cloudy-day';

  return (
    <div className="app" data-sky={sky}>
      <ChartBackdrop lang={lang} place={place} />

      <a className="skip-link" href="#conteudo">
        {t.skip}
      </a>

      <div className="app-shell">
        <header className="app-header">
          <div className="brand">
            <p className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 48 48" focusable="false">
                <circle cx="17" cy="16" r="7" className="icon-sun" />
                <path
                  className="icon-cloud"
                  d="M16 41h19a8 8 0 0 0 1.6-15.8A11.5 11.5 0 0 0 16.3 29 6.5 6.5 0 0 0 16 41Z"
                />
              </svg>
            </p>
            <div>
              <h1 className="brand-name">{t.brand}</h1>
              <p className="brand-tagline">{t.tagline}</p>
            </div>
          </div>
          <div className="header-tools">
            <LanguageToggle lang={lang} label={t.language} onChange={setLang} />
            <CitySearch lang={lang} onSelect={handleSelect} />
          </div>
        </header>

        <main id="conteudo" className="sheet" tabIndex={-1}>
          <p className="visually-hidden" role="status" aria-live="polite">
            {state.status === 'loading'
              ? t.statusLoading(place.name)
              : state.status === 'ready'
                ? t.statusReady(place.name)
                : ''}
          </p>

          {state.status === 'loading' && (
            <section className="state-panel" aria-busy="true">
              <p className="state-spinner" aria-hidden="true" />
              <div>
                <h2>{t.loadingTitle(place.name)}</h2>
                <p>{t.loadingBody}</p>
              </div>
            </section>
          )}

          {state.status === 'error' && (
            <section className="state-panel state-panel-error" role="alert">
              <div>
                <h2>{t.errorTitle(place.name)}</h2>
                <p>{state.message}</p>
                <button
                  type="button"
                  className="button-primary"
                  onClick={handleRefresh}
                >
                  {t.retry}
                </button>
              </div>
            </section>
          )}

          {state.status === 'ready' && forecast && (
            <>
              <CurrentWeather
                lang={lang}
                place={place}
                current={forecast.current}
                timezone={forecast.timezone}
                today={today}
              />

              <div className="forecast-grid">
                <HourlyForecast lang={lang} hours={nextHours} currentTime={forecast.current.time} />
                <DailyForecast
                  lang={lang}
                  days={forecast.daily}
                  today={forecast.current.time.slice(0, 10)}
                />
              </div>

              <div className="app-actions">
                <button
                  type="button"
                  className="button-secondary"
                  onClick={handleRefresh}
                >
                  {t.refresh}
                </button>
                <p className="app-actions-note">
                  {t.readingNote(
                    forecast.current.time.slice(11, 16),
                    new Intl.DateTimeFormat(localeFor(lang), {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      timeZone: 'UTC',
                    }).format(
                      new Date(
                        Date.UTC(
                          Number(forecast.current.time.slice(0, 4)),
                          Number(forecast.current.time.slice(5, 7)) - 1,
                          Number(forecast.current.time.slice(8, 10)),
                        ),
                      ),
                    ),
                    place.name,
                  )}
                </p>
              </div>
            </>
          )}
        </main>

        <footer className="app-footer">
          <p>
            {t.footerData}{' '}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo
            </a>{' '}
            {t.footerNote}
          </p>
          <p className="app-footer-tech">{t.footerTech}</p>
        </footer>
      </div>
    </div>
  );
}
