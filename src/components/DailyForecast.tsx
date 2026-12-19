import { formatDay, formatHour, formatPercent, formatTemperature } from '../lib/format';
import { temperatureRangeBar } from '../lib/forecast';
import type { DailyPoint } from '../lib/types';
import { messages, type Lang } from '../lib/i18n';
import { getWeatherInfo } from '../lib/weatherCodes';
import { DropletIcon, WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  lang: Lang;
  days: DailyPoint[];
  /** Data local de hoje ("2026-12-19"), para rotular o primeiro dia. */
  today: string;
}

export function DailyForecast({ lang, days, today }: DailyForecastProps) {
  const t = messages[lang];
  const mins = days.map((day) => day.temperatureMin).filter((v): v is number => v !== null);
  const maxs = days.map((day) => day.temperatureMax).filter((v): v is number => v !== null);
  const weekMin = mins.length > 0 ? Math.min(...mins) : 0;
  const weekMax = maxs.length > 0 ? Math.max(...maxs) : 0;

  return (
    <section className="panel panel-daily" aria-labelledby="daily-heading">
      <div className="panel-header">
        <h2 id="daily-heading">{t.dailyHeading(days.length || 7)}</h2>
        <p className="panel-note">{t.dailyNote}</p>
      </div>

      {days.length === 0 ? (
        <p className="panel-empty">{t.dailyEmpty}</p>
      ) : (
        <>
          <ol className="daily-list">
            {days.map((day) => {
              const info = getWeatherInfo(day.weatherCode, lang);
              const bar = temperatureRangeBar(
                day.temperatureMin,
                day.temperatureMax,
                weekMin,
                weekMax,
              );
              const isToday = day.date === today;
              const rain = day.precipitationProbabilityMax;
              return (
                <li key={day.date} className={isToday ? 'daily-item is-today' : 'daily-item'}>
                  <div className="daily-day">
                    <p className="daily-day-name">
                      {isToday ? t.today : formatDay(day.date, lang)}
                    </p>
                    <p className="daily-day-condition">{info.label}</p>
                    {(day.sunrise || day.sunset) && (
                      <p className="daily-sun">
                        <span className="visually-hidden">{t.sunriseSr}</span>
                        <span aria-hidden="true">↑ </span>
                        {formatHour(day.sunrise)}
                        <span className="visually-hidden">{t.sunsetSr}</span>
                        <span aria-hidden="true">, ↓ </span>
                        {formatHour(day.sunset)}
                      </p>
                    )}
                  </div>

                  <WeatherIcon category={info.category} title={info.label} className="daily-icon" />

                  <p className={rain !== null && rain > 0 ? 'daily-rain' : 'daily-rain is-zero'}>
                    {rain !== null ? (
                      <>
                        <DropletIcon />
                        <span className="visually-hidden">{t.precipMaxSr}</span>
                        {formatPercent(rain)}
                      </>
                    ) : (
                      <span aria-hidden="true">-</span>
                    )}
                  </p>

                  <div
                    className="daily-range"
                    role="img"
                    aria-label={t.rangeAria(
                      formatTemperature(day.temperatureMin),
                      formatTemperature(day.temperatureMax),
                    )}
                  >
                    <span className="daily-min" aria-hidden="true">
                      {formatTemperature(day.temperatureMin)}
                    </span>
                    <span className="daily-bar-track" aria-hidden="true">
                      {bar && (
                        <span
                          className="daily-bar"
                          style={{ left: `${bar.left}%`, width: `${bar.width}%` }}
                        />
                      )}
                    </span>
                    <span className="daily-max" aria-hidden="true">
                      {formatTemperature(day.temperatureMax)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="daily-scale" aria-hidden="true">
            <span>{t.weekScale(formatTemperature(weekMin))}</span>
            <span>{formatTemperature(weekMax)}</span>
          </p>
        </>
      )}
    </section>
  );
}
