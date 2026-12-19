import {
  formatHour,
  formatLocalDateTime,
  formatPercent,
  formatTemperature,
  formatWindSpeed,
  windCardinal,
} from '../lib/format';
import type { CurrentWeather as CurrentWeatherData, DailyPoint, Place } from '../lib/types';
import { messages, type Lang } from '../lib/i18n';
import { getWeatherInfo } from '../lib/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherProps {
  lang: Lang;
  place: Place;
  current: CurrentWeatherData;
  timezone: string;
  /** Dia de hoje na previsão diária, para nascer/pôr do sol e amplitude. */
  today?: DailyPoint;
}

/** 40.839, -8.476 -> "40,839° N, 8,476° O" (pt) / "40.839° N, 8.476° W" (en) */
function formatCoordinates(place: Place, lang: Lang): string {
  const decimal = lang === 'en' ? '.' : ',';
  const lat = `${Math.abs(place.latitude).toFixed(3).replace('.', decimal)}° ${
    place.latitude >= 0 ? 'N' : 'S'
  }`;
  const lon = `${Math.abs(place.longitude).toFixed(3).replace('.', decimal)}° ${
    place.longitude >= 0 ? 'E' : lang === 'en' ? 'W' : 'O'
  }`;
  return `${lat}, ${lon}`;
}

/** "2026-12-19T07:53" -> minutos desde a meia-noite; null se inválido. */
function minutesOfDay(isoLocal: string | null | undefined): number | null {
  if (!isoLocal) return null;
  const match = /T(\d{2}):(\d{2})/.exec(isoLocal);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Bússola do vento: a seta entra pelo rumo de onde o vento sopra
 * (direção real da API, em graus) e aponta para o centro.
 */
function WindCompass({ direction, lang }: { direction: number; lang: Lang }) {
  return (
    <svg className="wind-compass" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="27" className="wind-compass-ring" />
      <path d="M32 1v4M32 59v4M1 32h4M59 32h4" className="wind-compass-ticks" />
      <text x="32" y="17" className="wind-compass-label">N</text>
      <text x="48" y="35" className="wind-compass-label">E</text>
      <text x="32" y="52" className="wind-compass-label">S</text>
      <text x="16" y="35" className="wind-compass-label">{lang === 'en' ? 'W' : 'O'}</text>
      <g transform={`rotate(${direction} 32 32)`}>
        <path d="M32 9v17" className="wind-compass-needle" />
        <path d="M27.5 21 32 29l4.5-8Z" className="wind-compass-arrow" />
      </g>
      <circle cx="32" cy="32" r="2.4" className="wind-compass-centre" />
    </svg>
  );
}

/**
 * Escala de luz do dia: faixa das 00:00 às 24:00 com o troço entre o
 * nascer e o pôr do sol reais assinalado, e a hora da leitura marcada.
 */
function DaylightScale({
  lang,
  sunrise,
  sunset,
  currentTime,
}: {
  lang: Lang;
  sunrise: string;
  sunset: string;
  currentTime: string;
}) {
  const t = messages[lang];
  const rise = minutesOfDay(sunrise);
  const set = minutesOfDay(sunset);
  const now = minutesOfDay(currentTime);
  if (rise === null || set === null || set <= rise) return null;

  const left = (rise / 1440) * 100;
  const width = ((set - rise) / 1440) * 100;
  const hours = Math.floor((set - rise) / 60);
  const minutes = (set - rise) % 60;

  return (
    <div
      className="daylight"
      role="img"
      aria-label={t.daylightAria(formatHour(sunrise), formatHour(sunset), hours, minutes)}
    >
      <div className="daylight-track" aria-hidden="true">
        <span className="daylight-span" style={{ left: `${left}%`, width: `${width}%` }} />
        {now !== null && (
          <span className="daylight-now" style={{ left: `${(now / 1440) * 100}%` }} />
        )}
      </div>
      <p className="daylight-labels" aria-hidden="true">
        <span>00:00</span>
        <span className="daylight-hours">
          {t.daylightHours(hours, String(minutes).padStart(2, '0'))}
        </span>
        <span>24:00</span>
      </p>
    </div>
  );
}

export function CurrentWeather({ lang, place, current, timezone, today }: CurrentWeatherProps) {
  const t = messages[lang];
  const info = getWeatherInfo(current.weatherCode, lang);
  const placeMeta = [place.admin1, place.country].filter(Boolean).join(', ');
  const apparentDiff =
    Math.round(current.apparentTemperature) - Math.round(current.temperature);
  const apparentDetail =
    apparentDiff === 0
      ? t.feelsEqual
      : apparentDiff < 0
        ? t.feelsBelow(Math.abs(apparentDiff))
        : t.feelsAbove(apparentDiff);

  return (
    <section className="current" aria-labelledby="current-heading">
      <div className="current-strip">
        <p className="current-strip-when">
          {t.readingOf(formatLocalDateTime(current.time, lang), timezone.replace('_', ' '))}
        </p>
        <p className="current-strip-coords">
          {formatCoordinates(place, lang)}, {t.wmoCode(current.weatherCode)}
        </p>
      </div>

      <div className="current-grid">
        <div className="current-main">
          <h2 id="current-heading" className="current-place">
            {place.name}
          </h2>
          {placeMeta && <p className="current-meta">{placeMeta}</p>}

          <div className="current-reading">
            <p
              className="current-temperature"
              aria-label={t.currentTempAria(formatTemperature(current.temperature))}
            >
              {formatTemperature(current.temperature).replace('°', '')}
              <span className="current-unit" aria-hidden="true">
                °C
              </span>
            </p>
            <div className="current-condition">
              <WeatherIcon
                category={info.category}
                isDay={current.isDay}
                className="current-icon"
              />
              <p className="current-condition-label">{info.label}</p>
              <p className="current-condition-detail">
                {t.conditionDetail(
                  current.isDay,
                  today && today.temperatureMin !== null
                    ? formatTemperature(today.temperatureMin)
                    : null,
                  today && today.temperatureMax !== null
                    ? formatTemperature(today.temperatureMax)
                    : null,
                )}
              </p>
            </div>
          </div>
        </div>

        <dl className="readings">
          <div className="reading">
            <dt>{t.feelsLike}</dt>
            <dd>
              <span className="reading-value">
                {formatTemperature(current.apparentTemperature)}
              </span>
              <span className="reading-detail">{apparentDetail}</span>
            </dd>
          </div>
          <div className="reading">
            <dt>{t.humidity}</dt>
            <dd>
              <span className="reading-value">{formatPercent(current.humidity)}</span>
              <span className="reading-detail">
                {current.humidity >= 85
                  ? t.humiditySaturated
                  : current.humidity >= 60
                    ? t.humidityHumid
                    : current.humidity >= 40
                      ? t.humidityModerate
                      : t.humidityDry}
              </span>
            </dd>
          </div>
          <div className="reading reading-wind">
            <dt>{t.windAt10m}</dt>
            <dd>
              <span className="reading-value">{formatWindSpeed(current.windSpeed)}</span>
              <span className="reading-detail">
                {t.windFrom(
                  windCardinal(current.windDirection, lang),
                  Math.round(current.windDirection),
                )}
              </span>
            </dd>
            <WindCompass direction={current.windDirection} lang={lang} />
          </div>
          {today && today.sunrise && today.sunset && (
            <div className="reading reading-sun">
              <dt>{t.sunToday}</dt>
              <dd>
                <span className="reading-value">
                  {formatHour(today.sunrise)} - {formatHour(today.sunset)}
                </span>
                <span className="reading-detail">{t.sunriseSunset}</span>
              </dd>
              <DaylightScale
                lang={lang}
                sunrise={today.sunrise}
                sunset={today.sunset}
                currentTime={current.time}
              />
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}
