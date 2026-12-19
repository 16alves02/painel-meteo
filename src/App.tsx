import { useEffect, useState } from 'react';
import { CitySearch } from './components/CitySearch';
import { CurrentWeather } from './components/CurrentWeather';
import { DailyForecast } from './components/DailyForecast';
import { HourlyForecast } from './components/HourlyForecast';
import { fetchForecast } from './lib/api';
import { selectNextHours } from './lib/forecast';
import type { Forecast, Place } from './lib/types';

/** Cidade mostrada ao abrir o painel, antes de qualquer pesquisa. */
const DEFAULT_PLACE: Place = {
  id: 0,
  name: 'Oliveira de Azeméis',
  latitude: 40.839,
  longitude: -8.476,
  admin1: 'Aveiro',
  country: 'Portugal',
};

type ForecastState =
  | { status: 'loading' }
  | { status: 'ready'; forecast: Forecast }
  | { status: 'error'; message: string };

export default function App() {
  const [place, setPlace] = useState<Place>(DEFAULT_PLACE);
  const [state, setState] = useState<ForecastState>({ status: 'loading' });
  const [refreshCount, setRefreshCount] = useState(0);

  // O estado "loading" é definido nos eventos (escolher cidade, atualizar),
  // não dentro do efeito - o efeito só sincroniza com a API externa.
  function handleSelect(nextPlace: Place) {
    setPlace(nextPlace);
    setState({ status: 'loading' });
  }

  function handleRefresh() {
    setState({ status: 'loading' });
    setRefreshCount((count) => count + 1);
  }

  useEffect(() => {
    const controller = new AbortController();

    fetchForecast(place, controller.signal)
      .then((forecast) => {
        if (!controller.signal.aborted) setState({ status: 'ready', forecast });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setState({
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Não foi possível carregar a previsão. Tenta novamente.',
        });
      });

    return () => controller.abort();
    // refreshCount força um novo pedido para o mesmo local ("Atualizar").
  }, [place, refreshCount]);

  const forecast = state.status === 'ready' ? state.forecast : null;
  const nextHours = forecast
    ? selectNextHours(forecast.hourly, forecast.current.time, 12)
    : [];

  return (
    <div className="app">
      <a className="skip-link" href="#conteudo">
        Saltar para a previsão
      </a>

      <header className="app-header">
        <div className="brand">
          <p className="brand-mark" aria-hidden="true">
            PM
          </p>
          <div>
            <h1 className="brand-name">
              Painel <span>Meteo</span>
            </h1>
            <p className="brand-tagline">O tempo, sem rodeios. °C e km/h, hora local.</p>
          </div>
        </div>
        <CitySearch onSelect={handleSelect} />
      </header>

      <main id="conteudo" className="app-main" tabIndex={-1}>
        <p className="visually-hidden" role="status" aria-live="polite">
          {state.status === 'loading'
            ? `A carregar a previsão para ${place.name}…`
            : state.status === 'ready'
              ? `Previsão carregada para ${place.name}.`
              : ''}
        </p>

        {state.status === 'loading' && (
          <section className="state-panel" aria-busy="true">
            <p className="state-spinner" aria-hidden="true" />
            <h2>A carregar a previsão para {place.name}…</h2>
            <p>Dados da Open-Meteo, sem chave nem conta.</p>
          </section>
        )}

        {state.status === 'error' && (
          <section className="state-panel state-panel-error" role="alert">
            <h2>Não foi possível carregar a previsão</h2>
            <p>{state.message}</p>
            <button
              type="button"
              className="button-primary"
              onClick={handleRefresh}
            >
              Tentar novamente
            </button>
          </section>
        )}

        {state.status === 'ready' && forecast && (
          <>
            <CurrentWeather place={place} current={forecast.current} timezone={forecast.timezone} />

            <div className="forecast-grid">
              <HourlyForecast hours={nextHours} currentTime={forecast.current.time} />
              <DailyForecast days={forecast.daily} today={forecast.current.time.slice(0, 10)} />
            </div>

            <div className="app-actions">
              <button
                type="button"
                className="button-secondary"
                onClick={handleRefresh}
              >
                Atualizar dados
              </button>
              <p className="app-actions-note">
                Última leitura do serviço: {forecast.current.time.replace('T', ' às ')} (hora
                local de {place.name}).
              </p>
            </div>
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>
          Dados meteorológicos e de geocodificação:{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>{' '}
          (CC BY 4.0). Previsões são estimativas de modelo, não observações garantidas.
        </p>
        <p>React + TypeScript + Vite · lógica pura testada com Vitest</p>
      </footer>
    </div>
  );
}
