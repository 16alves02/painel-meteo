import {
  formatHour,
  formatLocalDateTime,
  formatPercent,
  formatTemperature,
  formatWindSpeed,
  windCardinal,
} from '../lib/format';
import type { CurrentWeather as CurrentWeatherData, DailyPoint, Place } from '../lib/types';
import { getWeatherInfo } from '../lib/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherProps {
  place: Place;
  current: CurrentWeatherData;
  timezone: string;
  /** Dia de hoje na previsão diária, para nascer/pôr do sol e amplitude. */
  today?: DailyPoint;
}

/** 40.839, -8.476 -> "40,839° N · 8,476° O" */
function formatCoordinates(place: Place): string {
  const lat = `${Math.abs(place.latitude).toFixed(3).replace('.', ',')}° ${
    place.latitude >= 0 ? 'N' : 'S'
  }`;
  const lon = `${Math.abs(place.longitude).toFixed(3).replace('.', ',')}° ${
    place.longitude >= 0 ? 'E' : 'O'
  }`;
  return `${lat} · ${lon}`;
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
function WindCompass({ direction }: { direction: number }) {
  return (
    <svg className="wind-compass" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="27" className="wind-compass-ring" />
      <path d="M32 1v4M32 59v4M1 32h4M59 32h4" className="wind-compass-ticks" />
      <text x="32" y="17" className="wind-compass-label">N</text>
      <text x="48" y="35" className="wind-compass-label">E</text>
      <text x="32" y="52" className="wind-compass-label">S</text>
      <text x="16" y="35" className="wind-compass-label">O</text>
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
  sunrise,
  sunset,
  currentTime,
}: {
  sunrise: string;
  sunset: string;
  currentTime: string;
}) {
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
      aria-label={`Nascer do sol às ${formatHour(sunrise)}, pôr do sol às ${formatHour(sunset)}: ${hours} horas e ${minutes} minutos de luz.`}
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
          {hours} h {String(minutes).padStart(2, '0')} de luz
        </span>
        <span>24:00</span>
      </p>
    </div>
  );
}

export function CurrentWeather({ place, current, timezone, today }: CurrentWeatherProps) {
  const info = getWeatherInfo(current.weatherCode);
  const placeMeta = [place.admin1, place.country].filter(Boolean).join(', ');
  const apparentDiff =
    Math.round(current.apparentTemperature) - Math.round(current.temperature);
  const apparentDetail =
    apparentDiff === 0
      ? 'igual à temperatura do ar'
      : apparentDiff < 0
        ? `${Math.abs(apparentDiff)}° abaixo da temperatura do ar`
        : `${apparentDiff}° acima da temperatura do ar`;

  return (
    <section className="current" aria-labelledby="current-heading">
      <div className="current-strip">
        <p className="current-strip-when">
          Leitura de {formatLocalDateTime(current.time)} - hora local (
          {timezone.replace('_', ' ')})
        </p>
        <p className="current-strip-coords">
          {formatCoordinates(place)} · cód. WMO {current.weatherCode}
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
              aria-label={`Temperatura atual: ${formatTemperature(current.temperature)} graus Celsius`}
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
                {current.isDay ? 'De dia' : 'De noite'} no local
                {today &&
                  today.temperatureMin !== null &&
                  today.temperatureMax !== null &&
                  ` · hoje entre ${formatTemperature(today.temperatureMin)} e ${formatTemperature(today.temperatureMax)}`}
              </p>
            </div>
          </div>
        </div>

        <dl className="readings">
          <div className="reading">
            <dt>Sensação térmica</dt>
            <dd>
              <span className="reading-value">
                {formatTemperature(current.apparentTemperature)}
              </span>
              <span className="reading-detail">{apparentDetail}</span>
            </dd>
          </div>
          <div className="reading">
            <dt>Humidade relativa</dt>
            <dd>
              <span className="reading-value">{formatPercent(current.humidity)}</span>
              <span className="reading-detail">
                {current.humidity >= 85
                  ? 'ar quase saturado'
                  : current.humidity >= 60
                    ? 'ar húmido'
                    : current.humidity >= 40
                      ? 'ar moderado'
                      : 'ar seco'}
              </span>
            </dd>
          </div>
          <div className="reading reading-wind">
            <dt>Vento a 10 m</dt>
            <dd>
              <span className="reading-value">{formatWindSpeed(current.windSpeed)}</span>
              <span className="reading-detail">
                de {windCardinal(current.windDirection)} (
                {Math.round(current.windDirection)}°)
              </span>
            </dd>
            <WindCompass direction={current.windDirection} />
          </div>
          {today && today.sunrise && today.sunset && (
            <div className="reading reading-sun">
              <dt>Sol de hoje</dt>
              <dd>
                <span className="reading-value">
                  {formatHour(today.sunrise)} - {formatHour(today.sunset)}
                </span>
                <span className="reading-detail">nascer - pôr do sol</span>
              </dd>
              <DaylightScale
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
