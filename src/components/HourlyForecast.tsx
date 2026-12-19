import { formatHour, formatPercent, formatTemperature } from '../lib/format';
import { isCurrentHour } from '../lib/forecast';
import type { HourlyPoint } from '../lib/types';
import { getWeatherInfo } from '../lib/weatherCodes';
import { DropletIcon, WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hours: HourlyPoint[];
  currentTime: string;
}

export function HourlyForecast({ hours, currentTime }: HourlyForecastProps) {
  return (
    <section className="panel" aria-labelledby="hourly-heading">
      <div className="panel-header">
        <h2 id="hourly-heading">Próximas horas</h2>
        <p className="panel-note">hora local do local</p>
      </div>

      {hours.length === 0 ? (
        <p className="panel-empty">Sem dados horários para mostrar de momento.</p>
      ) : (
        <ol className="hourly-list">
          {hours.map((point) => {
            const info = getWeatherInfo(point.weatherCode);
            const now = isCurrentHour(point, currentTime);
            const rain = point.precipitationProbability;
            return (
              <li key={point.time} className={now ? 'hourly-item is-now' : 'hourly-item'}>
                <p className="hourly-time">{now ? 'Agora' : formatHour(point.time)}</p>
                <WeatherIcon category={info.category} title={info.label} className="hourly-icon" />
                <p
                  className="hourly-temperature"
                  aria-label={`${formatTemperature(point.temperature)} graus Celsius`}
                >
                  {formatTemperature(point.temperature)}
                </p>
                <p className="hourly-rain">
                  {rain !== null && rain > 0 ? (
                    <>
                      <DropletIcon />
                      <span className="visually-hidden">Probabilidade de precipitação: </span>
                      {formatPercent(rain)}
                    </>
                  ) : (
                    <span aria-hidden="true">-</span>
                  )}
                </p>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
