/**
 * Camada de rede: pedidos à Open-Meteo (sem chave de API).
 * A lógica pura (URLs, seleção de horas, formatação) vive nos
 * restantes módulos de src/lib e é testada sem rede.
 */

import {
  buildForecastUrl,
  buildGeocodingUrl,
  zipDaily,
  zipHourly,
  type DailySeries,
  type HourlySeries,
} from './forecast';
import { messages, type Lang } from './i18n';
import type { Forecast, Place } from './types';

interface GeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
    timezone?: string;
  }>;
}

interface ForecastResponse {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    weather_code: number;
    is_day: number;
  };
  hourly: HourlySeries;
  daily: DailySeries;
}

async function fetchJson<T>(url: string, signal?: AbortSignal, lang: Lang = 'pt'): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new Error(messages[lang].apiNoConnection, { cause: error });
  }
  if (!response.ok) {
    throw new Error(messages[lang].apiServiceError(response.status));
  }
  return (await response.json()) as T;
}

/** Pesquisa cidades pelo nome. Devolve [] quando não há resultados. */
export async function searchCities(
  query: string,
  signal?: AbortSignal,
  lang: Lang = 'pt',
): Promise<Place[]> {
  const data = await fetchJson<GeocodingResponse>(
    buildGeocodingUrl(query, 5, lang),
    signal,
    lang,
  );
  if (!data.results) return [];
  return data.results.map((result) => ({
    id: result.id,
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country,
    admin1: result.admin1,
    timezone: result.timezone,
  }));
}

/** Previsão completa (atual, horária e diária) para um local. */
export async function fetchForecast(
  place: Place,
  signal?: AbortSignal,
  lang: Lang = 'pt',
): Promise<Forecast> {
  const data = await fetchJson<ForecastResponse>(
    buildForecastUrl(place.latitude, place.longitude),
    signal,
    lang,
  );
  if (!data.current || !data.hourly || !data.daily) {
    throw new Error(messages[lang].apiIncomplete);
  }
  return {
    timezone: data.timezone,
    current: {
      time: data.current.time,
      temperature: data.current.temperature_2m,
      apparentTemperature: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      windSpeed: data.current.wind_speed_10m,
      windDirection: data.current.wind_direction_10m,
      weatherCode: data.current.weather_code,
      isDay: data.current.is_day === 1,
    },
    hourly: zipHourly(data.hourly),
    daily: zipDaily(data.daily),
  };
}
