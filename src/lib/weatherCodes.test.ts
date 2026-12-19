import { describe, expect, it } from 'vitest';
import { getWeatherInfo } from './weatherCodes';

describe('getWeatherInfo', () => {
  it('traduz os códigos principais para pt-PT', () => {
    expect(getWeatherInfo(0)).toEqual({ label: 'Céu limpo', category: 'clear' });
    expect(getWeatherInfo(2).label).toBe('Parcialmente nublado');
    expect(getWeatherInfo(3).label).toBe('Nublado');
    expect(getWeatherInfo(45).label).toBe('Nevoeiro');
    expect(getWeatherInfo(61).label).toBe('Chuva fraca');
    expect(getWeatherInfo(65).label).toBe('Chuva forte');
    expect(getWeatherInfo(71).label).toBe('Neve fraca');
    expect(getWeatherInfo(82).label).toBe('Aguaceiros violentos');
    expect(getWeatherInfo(95).label).toBe('Trovoada');
    expect(getWeatherInfo(99).label).toBe('Trovoada com granizo forte');
  });

  it('atribui a categoria visual certa', () => {
    expect(getWeatherInfo(51).category).toBe('drizzle');
    expect(getWeatherInfo(80).category).toBe('rain');
    expect(getWeatherInfo(86).category).toBe('snow');
    expect(getWeatherInfo(96).category).toBe('storm');
    expect(getWeatherInfo(48).category).toBe('fog');
  });

  it('códigos desconhecidos ou em falta não rebentam', () => {
    expect(getWeatherInfo(42).label).toBe('Condições desconhecidas');
    expect(getWeatherInfo(42).category).toBe('unknown');
    expect(getWeatherInfo(null).category).toBe('unknown');
    expect(getWeatherInfo(undefined).category).toBe('unknown');
    expect(getWeatherInfo(Number.NaN).category).toBe('unknown');
  });
});
