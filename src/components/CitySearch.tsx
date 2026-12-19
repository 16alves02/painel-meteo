import { useEffect, useId, useRef, useState } from 'react';
import { searchCities } from '../lib/api';
import { messages, type Lang } from '../lib/i18n';
import type { Place } from '../lib/types';

interface CitySearchProps {
  lang: Lang;
  onSelect: (place: Place) => void;
}

type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'results'; places: Place[] }
  | { status: 'empty' }
  | { status: 'error'; message: string };

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 350;

/**
 * Pesquisa de cidade com sugestões (geocoding Open-Meteo).
 * Padrão combobox/listbox: setas para navegar, Enter para escolher,
 * Escape para fechar; o estado é anunciado a leitores de ecrã.
 */
export function CitySearch({ lang, onSelect }: CitySearchProps) {
  const t = messages[lang];
  const [query, setQuery] = useState('');
  const [state, setState] = useState<SearchState>({ status: 'idle' });
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const statusId = useId();

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setState({ status: 'loading' });
      setOpen(true);
      searchCities(trimmed, controller.signal, lang)
        .then((places) => {
          setState(places.length > 0 ? { status: 'results', places } : { status: 'empty' });
          setHighlighted(places.length > 0 ? 0 : -1);
          setOpen(true);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'AbortError') return;
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : messages[lang].searchUnexpectedError,
          });
          setOpen(true);
        });
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, lang]);

  const places = state.status === 'results' ? state.places : [];

  function choose(place: Place) {
    onSelect(place);
    setQuery('');
    setState({ status: 'idle' });
    setOpen(false);
    setHighlighted(-1);
    inputRef.current?.blur();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && places.length > 0) {
      event.preventDefault();
      setOpen(true);
      setHighlighted((current) => (current + 1) % places.length);
    } else if (event.key === 'ArrowUp' && places.length > 0) {
      event.preventDefault();
      setOpen(true);
      setHighlighted((current) => (current - 1 + places.length) % places.length);
    } else if (event.key === 'Enter' && open && highlighted >= 0 && places[highlighted]) {
      event.preventDefault();
      choose(places[highlighted]);
    } else if (event.key === 'Escape') {
      setOpen(false);
      setHighlighted(-1);
    }
  }

  const statusMessage =
    state.status === 'loading'
      ? t.searching
      : state.status === 'empty'
        ? t.noResultsStatus(query.trim())
        : state.status === 'error'
          ? state.message
          : state.status === 'results'
            ? t.resultsStatus(places.length)
            : '';

  return (
    <div className="city-search">
      <label htmlFor="city-search-input" className="city-search-label">
        {t.searchLabel}
      </label>
      <div className="city-search-field">
        <svg
          className="city-search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.8-3.8" />
        </svg>
        <input
          ref={inputRef}
          id="city-search-input"
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={
            open && highlighted >= 0 ? `${listboxId}-option-${highlighted}` : undefined
          }
          aria-autocomplete="list"
          aria-describedby={statusId}
          autoComplete="off"
          placeholder={t.searchPlaceholder}
          value={query}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            if (value.trim().length < MIN_QUERY_LENGTH) {
              setState({ status: 'idle' });
              setOpen(false);
              setHighlighted(-1);
            }
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (state.status !== 'idle') setOpen(true);
          }}
          onBlur={() => {
            // Pequeno atraso para o clique numa sugestão registar primeiro.
            window.setTimeout(() => setOpen(false), 120);
          }}
        />
      </div>

      <p id={statusId} className="visually-hidden" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {open && state.status !== 'idle' && (
        <div className="city-search-dropdown">
          {state.status === 'loading' && <p className="city-search-note">{t.searching}</p>}
          {state.status === 'empty' && (
            <p className="city-search-note">{t.noResultsNote(query.trim())}</p>
          )}
          {state.status === 'error' && (
            <p className="city-search-note city-search-note-error" role="alert">
              {state.message}
            </p>
          )}
          {state.status === 'results' && (
            <ul id={listboxId} role="listbox" aria-label={t.citiesFound}>
              {places.map((place, index) => (
                <li
                  key={place.id}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={index === highlighted}
                  className={
                    index === highlighted
                      ? 'city-search-option is-highlighted'
                      : 'city-search-option'
                  }
                  onMouseEnter={() => setHighlighted(index)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    choose(place);
                  }}
                >
                  <span className="city-search-option-name">{place.name}</span>
                  <span className="city-search-option-meta">
                    {[place.admin1, place.country].filter(Boolean).join(', ')}
                  </span>
                  <span className="city-search-option-coords" aria-hidden="true">
                    {Math.abs(place.latitude)
                      .toFixed(2)
                      .replace('.', lang === 'en' ? '.' : ',')}°{' '}
                    {place.latitude >= 0 ? 'N' : 'S'}, {' '}
                    {Math.abs(place.longitude)
                      .toFixed(2)
                      .replace('.', lang === 'en' ? '.' : ',')}°{' '}
                    {place.longitude >= 0 ? 'E' : lang === 'en' ? 'W' : 'O'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
