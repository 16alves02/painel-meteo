/** Tipos partilhados entre a camada de API e a interface. */

export interface Place {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
}

export interface CurrentWeather {
  /** Hora local do local, em ISO sem offset (ex.: "2026-12-19T14:15"). */
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  isDay: boolean;
}

export interface HourlyPoint {
  time: string;
  temperature: number | null;
  weatherCode: number | null;
  precipitationProbability: number | null;
}

export interface DailyPoint {
  /** Data local do local (ex.: "2026-12-19"). */
  date: string;
  weatherCode: number | null;
  temperatureMax: number | null;
  temperatureMin: number | null;
  precipitationProbabilityMax: number | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface Forecast {
  timezone: string;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
}
