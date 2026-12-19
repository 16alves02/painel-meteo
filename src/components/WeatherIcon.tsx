import type { WeatherCategory } from '../lib/weatherCodes';

interface WeatherIconProps {
  category: WeatherCategory;
  /** Nome acessível; se omitido, o ícone é decorativo (aria-hidden). */
  title?: string;
  className?: string;
}

/**
 * Ícones meteorológicos em SVG (traço), desenhados para a identidade
 * editorial clara do painel (creme, tinta e laranja). Sem emojis
 * nem imagens externas.
 */
export function WeatherIcon({ category, title, className }: WeatherIconProps) {
  const common = {
    className,
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    role: title ? ('img' as const) : undefined,
    'aria-label': title,
    'aria-hidden': title ? undefined : true,
    focusable: false,
  };

  const sun = (
    <>
      <circle cx="24" cy="24" r="8" className="icon-sun" />
      <path d="M24 6v5M24 37v5M6 24h5M37 24h5M11.3 11.3l3.5 3.5M33.2 33.2l3.5 3.5M36.7 11.3l-3.5 3.5M14.8 33.2l-3.5 3.5" />
    </>
  );

  const cloud = (
    <path d="M14 36h21a8 8 0 0 0 1.6-15.8A12 12 0 0 0 13.4 23 6.5 6.5 0 0 0 14 36Z" />
  );

  switch (category) {
    case 'clear':
      return <svg {...common}>{sun}</svg>;
    case 'partly-cloudy':
      return (
        <svg {...common}>
          <circle cx="17" cy="16" r="6" className="icon-sun" />
          <path d="M17 4v3.5M5 16h3.5M8.5 7.5l2.5 2.5M25.5 7.5 23 10" />
          <path d="M16 40h20a7.5 7.5 0 0 0 1.5-14.8A11 11 0 0 0 16.4 28 6 6 0 0 0 16 40Z" />
        </svg>
      );
    case 'cloudy':
      return <svg {...common}>{cloud}</svg>;
    case 'fog':
      return (
        <svg {...common}>
          <path d="M15 30h19a7 7 0 0 0 1.4-13.8A10.5 10.5 0 0 0 15.4 19 5.8 5.8 0 0 0 15 30Z" />
          <path d="M12 37h24M16 43h16" />
        </svg>
      );
    case 'drizzle':
      return (
        <svg {...common}>
          {cloud}
          <path d="M18 42h.01M26 42h.01M34 42h.01" strokeWidth={3.4} />
        </svg>
      );
    case 'rain':
      return (
        <svg {...common}>
          <path d="M14 32h21a8 8 0 0 0 1.6-15.8A12 12 0 0 0 13.4 19 6.5 6.5 0 0 0 14 32Z" />
          <path d="M18 37l-2 6M27 37l-2 6M36 37l-2 6" />
        </svg>
      );
    case 'snow':
      return (
        <svg {...common}>
          <path d="M14 30h21a8 8 0 0 0 1.6-15.8A12 12 0 0 0 13.4 17 6.5 6.5 0 0 0 14 30Z" />
          <path d="M18 36v7M15 37.5l6 4M21 37.5l-6 4M31 36v7M28 37.5l6 4M34 37.5l-6 4" />
        </svg>
      );
    case 'storm':
      return (
        <svg {...common}>
          <path d="M14 30h21a8 8 0 0 0 1.6-15.8A12 12 0 0 0 13.4 17 6.5 6.5 0 0 0 14 30Z" />
          <path d="M26 32l-6 9h6l-3 6" className="icon-bolt" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          {cloud}
          <path d="M24 38v.01" strokeWidth={3.4} />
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
