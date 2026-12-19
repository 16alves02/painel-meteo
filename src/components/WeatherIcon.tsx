import type { WeatherCategory } from '../lib/weatherCodes';

interface WeatherIconProps {
  category: WeatherCategory;
  /** Nome acessível; se omitido, o ícone é decorativo (aria-hidden). */
  title?: string;
  className?: string;
  /** Noite troca o sol por lua no céu limpo (dado real `is_day`). */
  isDay?: boolean;
}

/**
 * Ícones meteorológicos em SVG como símbolos de carta: contorno a
 * tinta sobre a folha opaca, sol âmbar liso, chuva azul. As cores e
 * o traço vivem no CSS (.icon-*). Sem emojis nem imagens externas.
 */
export function WeatherIcon({ category, title, className, isDay = true }: WeatherIconProps) {
  const common = {
    className,
    viewBox: '0 0 48 48',
    role: title ? ('img' as const) : undefined,
    'aria-label': title,
    'aria-hidden': title ? undefined : true,
    focusable: false,
  };

  const sun = (
    <g className="icon-sun">
      <circle cx="24" cy="24" r="9" />
      <path
        d="M24 5v4M24 39v4M5 24h4M39 24h4M10.6 10.6l2.8 2.8M34.6 34.6l2.8 2.8M37.4 10.6l-2.8 2.8M13.4 34.6l-2.8 2.8"
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );

  const moon = (
    <g className="icon-moon">
      <path d="M33.5 30.5A14 14 0 1 1 17.5 14.5a11 11 0 0 0 16 16Z" />
      <path d="M36 10l.9 2.6L39.5 13.5l-2.6.9L36 17l-.9-2.6-2.6-.9 2.6-.9Z" />
    </g>
  );

  const cloud = (
    <path
      className="icon-cloud"
      d="M14.5 37h20a8.5 8.5 0 0 0 1.7-16.8A12.5 12.5 0 0 0 13.7 23 7 7 0 0 0 14.5 37Z"
    />
  );

  const cloudHigh = (
    <path
      className="icon-cloud"
      d="M14.5 33h20a8.5 8.5 0 0 0 1.7-16.8A12.5 12.5 0 0 0 13.7 19 7 7 0 0 0 14.5 33Z"
    />
  );

  switch (category) {
    case 'clear':
      return <svg {...common}>{isDay ? sun : moon}</svg>;
    case 'partly-cloudy':
      return (
        <svg {...common}>
          {isDay ? (
            <g className="icon-sun">
              <circle cx="16.5" cy="15.5" r="6.5" />
              <path
                d="M16.5 3.5v3M4.5 15.5h3M8 7l2.1 2.1M25 7l-2.1 2.1"
                fill="none"
                strokeWidth={2.8}
                strokeLinecap="round"
              />
            </g>
          ) : (
            <path
              className="icon-moon"
              d="M24 21a9.5 9.5 0 1 1-9.5-9.5A7.5 7.5 0 0 0 24 21Z"
            />
          )}
          <path
            className="icon-cloud"
            d="M16 41h19a8 8 0 0 0 1.6-15.8A11.5 11.5 0 0 0 16.3 29 6.5 6.5 0 0 0 16 41Z"
          />
        </svg>
      );
    case 'cloudy':
      return (
        <svg {...common}>
          <path
            className="icon-cloud icon-cloud-back"
            d="M18 24h16a7 7 0 0 0 1.4-13.8A10.5 10.5 0 0 0 17.7 13 5.8 5.8 0 0 0 18 24Z"
          />
          {cloud}
        </svg>
      );
    case 'fog':
      return (
        <svg {...common}>
          <path
            className="icon-cloud"
            d="M15 29h18a7.5 7.5 0 0 0 1.5-14.8A11 11 0 0 0 15.4 18 6 6 0 0 0 15 29Z"
          />
          <path
            className="icon-fog-lines"
            d="M11 36h26M15 42h18"
            fill="none"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </svg>
      );
    case 'drizzle':
      return (
        <svg {...common}>
          {cloudHigh}
          <path
            className="icon-rain"
            d="M18 39h.01M25 42h.01M32 39h.01"
            fill="none"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </svg>
      );
    case 'rain':
      return (
        <svg {...common}>
          {cloudHigh}
          <path
            className="icon-rain"
            d="M18.5 37.5 16.5 44M26.5 37.5 24.5 44M34.5 37.5 32.5 44"
            fill="none"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </svg>
      );
    case 'snow':
      return (
        <svg {...common}>
          <path
            className="icon-cloud"
            d="M14.5 31h20a8.5 8.5 0 0 0 1.7-16.8A12.5 12.5 0 0 0 13.7 17 7 7 0 0 0 14.5 31Z"
          />
          <path
            className="icon-snow"
            d="M18 36v7M15 37.8l6 3.4M21 37.8l-6 3.4M31 36v7M28 37.8l6 3.4M34 37.8l-6 3.4"
            fill="none"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </svg>
      );
    case 'storm':
      return (
        <svg {...common}>
          <path
            className="icon-cloud"
            d="M14.5 31h20a8.5 8.5 0 0 0 1.7-16.8A12.5 12.5 0 0 0 13.7 17 7 7 0 0 0 14.5 31Z"
          />
          <path className="icon-bolt" d="M27 30l-7.5 10.5h5.5L21.5 47 32 35h-5.8L29.5 30Z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          {cloud}
          <path
            className="icon-rain"
            d="M24 42h.01"
            fill="none"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

/** Gota pequena para a probabilidade de precipitação (decorativa). */
export function DropletIcon() {
  return (
    <svg
      className="droplet-icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 3c3.2 4.1 6 7.8 6 11a6 6 0 1 1-12 0c0-3.2 2.8-6.9 6-11Z" />
    </svg>
  );
}
