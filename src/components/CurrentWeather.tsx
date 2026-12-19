import {
  formatLocalDateTime,
  formatPercent,
  formatTemperature,
  formatWindSpeed,
  windCardinal,
} from '../lib/format';
import type { CurrentWeather as CurrentWeatherData, Place } from '../lib/types';
import { getWeatherInfo } from '../lib/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherProps {
  place: Place;
  current: CurrentWeatherData;
  timezone: string;
}

export function CurrentWeather({ place, current, timezone }: CurrentWeatherProps) {
  const info = getWeatherInfo(current.weatherCode);
  const placeMeta = [place.admin1, place.country].filter(Boolean).join(', ');

  const metrics = [
    {
      label: 'Sensação térmica',
      value: formatTemperature(current.apparentTemperature),
      detail: 'temperatura aparente',
    },
    {
      label: 'Humidade',
      value: formatPercent(current.humidity),
      detail: 'humidade relativa',
    },
    {
      label: 'Vento',
      value: formatWindSpeed(current.windSpeed),
      detail: `de ${windCardinal(current.windDirection)} (${Math.round(current.windDirection)}°)`,
    },
  ];

  return (
    <section className="current" aria-labelledby="current-heading">
      <div className="current-main">
        <p className="eyebrow">
          Agora · {formatLocalDateTime(current.time)} · hora local
        </p>
        <h2 id="current-heading" className="current-place">
          {place.name}
        </h2>
        {placeMeta && <p className="current-meta">{placeMeta}</p>}

        <div className="current-reading">
          <p
            className="current-temperature"
            aria-label={`Temperatura atual: ${formatTemperature(current.temperature)} graus Celsius`}
          >
            {formatTemperature(current.temperature)}
            <span className="current-unit" aria-hidden="true">
              °C
            </span>
          </p>
          <div className="current-condition">
            <WeatherIcon category={info.category} className="current-icon" />
            <p className="current-condition-label">{info.label}</p>
            <p className="current-condition-detail">
              {current.isDay ? 'Dia' : 'Noite'} · fuso {timezone.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>

      <dl className="metrics">
        {metrics.map((metric) => (
          <div key={metric.label} className="metric">
            <dt>{metric.label}</dt>
            <dd>
              <span className="metric-value">{metric.value}</span>
              <span className="metric-detail">{metric.detail}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
