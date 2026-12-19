/**
 * Tradução dos códigos meteorológicos WMO devolvidos pela Open-Meteo
 * para português europeu, com uma categoria visual para o ícone.
 * Referência: https://open-meteo.com/en/docs (WMO Weather interpretation codes)
 */

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'unknown';

export interface WeatherInfo {
  label: string;
  category: WeatherCategory;
}

const WEATHER_CODES: Readonly<Record<number, WeatherInfo>> = {
  0: { label: 'Céu limpo', category: 'clear' },
  1: { label: 'Predominantemente limpo', category: 'clear' },
  2: { label: 'Parcialmente nublado', category: 'partly-cloudy' },
  3: { label: 'Nublado', category: 'cloudy' },
  45: { label: 'Nevoeiro', category: 'fog' },
  48: { label: 'Nevoeiro com geada', category: 'fog' },
  51: { label: 'Chuvisco fraco', category: 'drizzle' },
  53: { label: 'Chuvisco moderado', category: 'drizzle' },
  55: { label: 'Chuvisco forte', category: 'drizzle' },
  56: { label: 'Chuvisco gelado fraco', category: 'drizzle' },
  57: { label: 'Chuvisco gelado forte', category: 'drizzle' },
  61: { label: 'Chuva fraca', category: 'rain' },
  63: { label: 'Chuva moderada', category: 'rain' },
  65: { label: 'Chuva forte', category: 'rain' },
  66: { label: 'Chuva gelada fraca', category: 'rain' },
  67: { label: 'Chuva gelada forte', category: 'rain' },
  71: { label: 'Neve fraca', category: 'snow' },
  73: { label: 'Neve moderada', category: 'snow' },
  75: { label: 'Neve forte', category: 'snow' },
  77: { label: 'Grãos de neve', category: 'snow' },
  80: { label: 'Aguaceiros fracos', category: 'rain' },
  81: { label: 'Aguaceiros moderados', category: 'rain' },
  82: { label: 'Aguaceiros violentos', category: 'rain' },
  85: { label: 'Aguaceiros de neve fracos', category: 'snow' },
  86: { label: 'Aguaceiros de neve fortes', category: 'snow' },
  95: { label: 'Trovoada', category: 'storm' },
  96: { label: 'Trovoada com granizo fraco', category: 'storm' },
  99: { label: 'Trovoada com granizo forte', category: 'storm' },
};

const UNKNOWN: WeatherInfo = { label: 'Condições desconhecidas', category: 'unknown' };

/** Devolve a descrição pt-PT de um código WMO; nunca lança exceção. */
export function getWeatherInfo(code: number | null | undefined): WeatherInfo {
  if (code === null || code === undefined || !Number.isFinite(code)) {
    return UNKNOWN;
  }
  return WEATHER_CODES[code] ?? UNKNOWN;
}
