import { formatHour, formatPercent, formatTemperature } from '../lib/format';
import { hourlyCurvePoints, isCurrentHour, type CurvePoint } from '../lib/forecast';
import type { HourlyPoint } from '../lib/types';
import { getWeatherInfo } from '../lib/weatherCodes';
import { DropletIcon, WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hours: HourlyPoint[];
  currentTime: string;
}

const CURVE_WIDTH = 720;
const CURVE_HEIGHT = 150;

/** Curva suave (Catmull-Rom convertido para Bézier cúbico) pelos pontos reais. */
function smoothPath(points: CurvePoint[]): string {
  if (points.length < 2) return '';
  const first = points[0] as CurvePoint;
  let path = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(i - 1, 0)] as CurvePoint;
    const p1 = points[i] as CurvePoint;
    const p2 = points[i + 1] as CurvePoint;
    const p3 = points[Math.min(i + 2, points.length - 1)] as CurvePoint;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    path += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

export function HourlyForecast({ hours, currentTime }: HourlyForecastProps) {
  const curve = hourlyCurvePoints(hours, CURVE_WIDTH, CURVE_HEIGHT);
  const line = smoothPath(curve);
  const temperatures = curve.map((point) => point.temperature);
  const curveSummary =
    curve.length >= 2
      ? `Curva de temperatura das próximas ${hours.length} horas: entre ${formatTemperature(Math.min(...temperatures))} e ${formatTemperature(Math.max(...temperatures))} graus Celsius. Os valores hora a hora estão na tabela seguinte.`
      : '';
  const gridRows = [0.25, 0.5, 0.75];

  // Resumo do troço, só aritmética sobre as horas devolvidas pela API.
  const firstHour = hours[0];
  const lastHour = hours[hours.length - 1];
  const tempDelta =
    firstHour?.temperature !== null &&
    firstHour?.temperature !== undefined &&
    lastHour?.temperature !== null &&
    lastHour?.temperature !== undefined
      ? Math.round(lastHour.temperature) - Math.round(firstHour.temperature)
      : null;
  const wettest = hours.reduce<HourlyPoint | null>(
    (best, point) =>
      point.precipitationProbability !== null &&
      (best === null ||
        point.precipitationProbability > (best.precipitationProbability ?? -1))
        ? point
        : best,
    null,
  );
  const labelCounts = new Map<string, number>();
  for (const point of hours) {
    const label = getWeatherInfo(point.weatherCode).label;
    labelCounts.set(label, (labelCounts.get(label) ?? 0) + 1);
  }
  const dominant = [...labelCounts.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <section className="panel panel-hourly" aria-labelledby="hourly-heading">
      <div className="panel-header">
        <h2 id="hourly-heading">Próximas {hours.length || 12} horas</h2>
        <p className="panel-note">hora local · gota = prob. de precipitação</p>
      </div>

      {hours.length === 0 ? (
        <p className="panel-empty">
          A Open-Meteo não devolveu horas para este local. Atualiza a leitura ou
          pesquisa outra cidade.
        </p>
      ) : (
        <>
          {line && (
            <figure className="hourly-curve">
              <svg
                viewBox={`0 0 ${CURVE_WIDTH} ${CURVE_HEIGHT}`}
                preserveAspectRatio="none"
                role="img"
                aria-label={curveSummary}
              >
                {gridRows.map((fraction) => (
                  <line
                    key={fraction}
                    x1="0"
                    x2={CURVE_WIDTH}
                    y1={CURVE_HEIGHT * fraction}
                    y2={CURVE_HEIGHT * fraction}
                    className="curve-grid"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {curve.map((point) => (
                  <line
                    key={`tick-${point.index}`}
                    x1={point.x}
                    x2={point.x}
                    y1={CURVE_HEIGHT - 8}
                    y2={CURVE_HEIGHT}
                    className="curve-tick"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                <line
                  x1="0"
                  x2="0"
                  y1="0"
                  y2={CURVE_HEIGHT}
                  className="curve-now-line"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={line}
                  fill="none"
                  className="curve-line"
                  vectorEffect="non-scaling-stroke"
                />
                {curve.map((point) => {
                  const size = point.index === 0 ? 9 : 6;
                  return (
                    <rect
                      key={point.index}
                      x={point.x - size / 2}
                      y={point.y - size / 2}
                      width={size}
                      height={size}
                      className={point.index === 0 ? 'curve-dot is-now' : 'curve-dot'}
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}
              </svg>
              <figcaption className="hourly-curve-caption" aria-hidden="true">
                <span>
                  máx. {formatTemperature(Math.max(...temperatures))} · mín.{' '}
                  {formatTemperature(Math.min(...temperatures))} neste troço
                </span>
                <span>temperatura hora a hora, °C</span>
              </figcaption>
            </figure>
          )}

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
                  <p className={rain !== null && rain > 0 ? 'hourly-rain' : 'hourly-rain is-zero'}>
                    {rain !== null ? (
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

          <dl className="hourly-summary">
            {firstHour && lastHour && tempDelta !== null && (
              <div>
                <dt>Temperatura no troço</dt>
                <dd>
                  {formatTemperature(firstHour.temperature)} agora,{' '}
                  {formatTemperature(lastHour.temperature)} às{' '}
                  {formatHour(lastHour.time)} (
                  {tempDelta > 0 ? `+${tempDelta}` : tempDelta}°)
                </dd>
              </div>
            )}
            {wettest && wettest.precipitationProbability !== null && (
              <div>
                <dt>Precipitação mais provável</dt>
                <dd>
                  {formatPercent(wettest.precipitationProbability)} às{' '}
                  {formatHour(wettest.time)}
                </dd>
              </div>
            )}
            {dominant && (
              <div>
                <dt>Condição dominante</dt>
                <dd>
                  {dominant[0]} em {dominant[1]} de {hours.length} horas
                </dd>
              </div>
            )}
          </dl>
        </>
      )}
    </section>
  );
}
