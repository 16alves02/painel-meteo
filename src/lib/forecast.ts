/**
 * Lógica pura sobre a previsão: construção de URLs da Open-Meteo,
 * seleção das próximas horas e junção das séries diárias.
 * Nada aqui faz pedidos de rede - isso vive em api.ts.
 */

import type { DailyPoint, HourlyPoint } from './types';

const GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';

/** URL de pesquisa de cidades (geocoding), resultados em português. */
export function buildGeocodingUrl(query: string, count = 5): string {
  const params = new URLSearchParams({
    name: query.trim(),
    count: String(count),
    language: 'pt',
    format: 'json',
  });
  return `${GEOCODING_BASE}?${params.toString()}`;
}

/** URL da previsão: atual + horária + diária, fuso do local, °C e km/h. */
export function buildForecastUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,is_day',
    hourly: 'temperature_2m,weather_code,precipitation_probability',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
    timezone: 'auto',
    forecast_days: '7',
  });
  return `${FORECAST_BASE}?${params.toString()}`;
}

/**
 * Seleciona as próximas `count` horas a partir da hora atual do local.
 *
 * As horas da API e `currentTime` estão ambas em hora local ISO sem
 * offset, por isso a comparação de cadeias ordena cronologicamente.
 * A hora em curso é incluída (comparação truncada à hora), para a
 * primeira entrada poder ser rotulada "Agora".
 *
 * Se `currentTime` estiver depois de toda a série, devolve [].
 * Se estiver antes, devolve a partir do início da série.
 */
export function selectNextHours(
  hourly: readonly HourlyPoint[],
  currentTime: string,
  count = 12,
): HourlyPoint[] {
  if (count <= 0 || hourly.length === 0) return [];
  const currentHour = currentTime.slice(0, 13); // "2026-12-19T14"
  const start = hourly.findIndex((point) => point.time.slice(0, 13) >= currentHour);
  if (start === -1) return [];
  return hourly.slice(start, start + count);
}

/** True se a entrada horária corresponde à hora em curso. */
export function isCurrentHour(point: HourlyPoint, currentTime: string): boolean {
  return point.time.slice(0, 13) === currentTime.slice(0, 13);
}

/** Séries paralelas tal como vêm da API (arrays alinhados por índice). */
export interface HourlySeries {
  time: string[];
  temperature_2m: (number | null)[];
  weather_code: (number | null)[];
  precipitation_probability: (number | null)[];
}

export interface DailySeries {
  time: string[];
  weather_code: (number | null)[];
  temperature_2m_max: (number | null)[];
  temperature_2m_min: (number | null)[];
  precipitation_probability_max: (number | null)[];
  sunrise: (string | null)[];
  sunset: (string | null)[];
}

/** Junta as séries horárias paralelas numa lista de pontos. */
export function zipHourly(series: HourlySeries): HourlyPoint[] {
  return series.time.map((time, i) => ({
    time,
    temperature: series.temperature_2m[i] ?? null,
    weatherCode: series.weather_code[i] ?? null,
    precipitationProbability: series.precipitation_probability[i] ?? null,
  }));
}

/** Junta as séries diárias paralelas numa lista de dias. */
export function zipDaily(series: DailySeries): DailyPoint[] {
  return series.time.map((date, i) => ({
    date,
    weatherCode: series.weather_code[i] ?? null,
    temperatureMax: series.temperature_2m_max[i] ?? null,
    temperatureMin: series.temperature_2m_min[i] ?? null,
    precipitationProbabilityMax: series.precipitation_probability_max[i] ?? null,
    sunrise: series.sunrise[i] ?? null,
    sunset: series.sunset[i] ?? null,
  }));
}

/**
 * Posição relativa (0-100%) de um intervalo [min, max] dentro do
 * intervalo global da semana, para desenhar a barra de amplitude
 * térmica de cada dia. Devolve null se faltarem valores.
 */
export function temperatureRangeBar(
  min: number | null,
  max: number | null,
  weekMin: number,
  weekMax: number,
): { left: number; width: number } | null {
  if (min === null || max === null) return null;
  const span = weekMax - weekMin;
  if (!Number.isFinite(span) || span <= 0) return { left: 0, width: 100 };
  const left = ((min - weekMin) / span) * 100;
  const width = Math.max(((max - min) / span) * 100, 4);
  return {
    left: Math.min(Math.max(left, 0), 100),
    width: Math.min(width, 100 - Math.min(Math.max(left, 0), 100)),
  };
}
