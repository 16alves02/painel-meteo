/**
 * Tema visual do céu, derivado apenas de dados reais da Open-Meteo:
 * a categoria da condição atual, o indicador dia/noite (`is_day`) e,
 * quando existem, o nascer e o pôr do sol do dia no local.
 * Nada aqui inventa condições - é só a tradução visual do que a API
 * já devolveu, para a cor lisa da carta acompanhar o tempo lá fora.
 */

import type { WeatherCategory } from './weatherCodes';

export type SkyTheme =
  | 'clear-day'
  | 'clear-night'
  | 'golden'
  | 'cloudy-day'
  | 'cloudy-night'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'storm';

/** Janela (minutos) à volta do nascer/pôr do sol com luz dourada. */
const GOLDEN_WINDOW_MINUTES = 60;

/** "2026-12-19T17:14" -> minutos desde a meia-noite local; null se inválido. */
function minutesOfDay(isoLocal: string | null | undefined): number | null {
  if (!isoLocal) return null;
  const match = /T(\d{2}):(\d{2})/.exec(isoLocal);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export interface SkyInput {
  category: WeatherCategory;
  isDay: boolean;
  /** Hora local atual do local (ISO sem offset, como vem da API). */
  currentTime: string;
  /** Nascer/pôr do sol de hoje no local, se a API os tiver dado. */
  sunrise?: string | null;
  sunset?: string | null;
}

/**
 * Escolhe o tema do céu. Precipitação, nevoeiro e trovoada mandam
 * sobre a hora do dia; a luz dourada só aparece com céu limpo ou
 * parcialmente nublado perto do nascer/pôr do sol reais do local.
 */
export function skyTheme({ category, isDay, currentTime, sunrise, sunset }: SkyInput): SkyTheme {
  switch (category) {
    case 'storm':
      return 'storm';
    case 'rain':
    case 'drizzle':
      return 'rain';
    case 'snow':
      return 'snow';
    case 'fog':
      return 'fog';
    case 'cloudy':
    case 'unknown':
      return isDay ? 'cloudy-day' : 'cloudy-night';
    case 'clear':
    case 'partly-cloudy': {
      const now = minutesOfDay(currentTime);
      const rise = minutesOfDay(sunrise);
      const set = minutesOfDay(sunset);
      const nearGolden =
        now !== null &&
        ((rise !== null && Math.abs(now - rise) <= GOLDEN_WINDOW_MINUTES) ||
          (set !== null && Math.abs(now - set) <= GOLDEN_WINDOW_MINUTES));
      if (nearGolden) return 'golden';
      return isDay ? 'clear-day' : 'clear-night';
    }
  }
}
