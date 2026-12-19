# Painel Meteo

Painel meteorológico em português europeu: condições atuais, próximas 12 horas
e previsão para 7 dias de qualquer cidade, com dados da
[Open-Meteo](https://open-meteo.com/) - sem chave de API, sem conta e sem
backend.

**Demo:** https://painel-meteo-16alves02.vercel.app

![Vista desktop](https://painel-meteo-16alves02.vercel.app/screenshot-desktop.png)

![Vista mobile](https://painel-meteo-16alves02.vercel.app/screenshot-mobile.png)

## O problema

Consultar o tempo costuma implicar aplicações pesadas, cheias de publicidade,
ou páginas genéricas em inglês com unidades imperiais. Este painel resolve
isso com uma página leve e direta: abrir, ver a temperatura e as condições da
cidade, pesquisar outra se for preciso - sempre em pt-PT, em °C e km/h, e na
hora local do local pesquisado (não na hora do navegador).

## Funcionalidades

- **Cidade por defeito** ao abrir: Oliveira de Azeméis.
- **Pesquisa de cidade** com sugestões em tempo real (geocoding da
  Open-Meteo, resultados em português), navegável por teclado
  (setas + Enter + Escape) com o padrão combobox/listbox.
- **Condições atuais:** temperatura, sensação térmica, humidade relativa,
  vento (velocidade em km/h e direção em ponto cardeal pt-PT) e descrição
  das condições traduzida dos códigos WMO.
- **Próximas 12 horas:** temperatura, condição e probabilidade de
  precipitação hora a hora, com a hora em curso destacada como "Agora".
- **Próximos 7 dias:** mínima/máxima com barra de amplitude térmica relativa
  à semana, probabilidade máxima de precipitação e nascer/pôr do sol.
- **Estados completos:** carregamento, erro com botão de tentar novamente,
  pesquisa sem resultados e painéis vazios - nenhum estado deixa a página
  em branco ou sem explicação.
- **Acessível:** HTML semântico, foco visível, `aria-live` para mudanças de
  estado, textos alternativos nas leituras principais e respeito por
  `prefers-reduced-motion`.
- **Responsivo:** do telemóvel ao ecrã largo, sem deslocação horizontal.

## Decisões técnicas

- **React + TypeScript (strict) + Vite.** Sem framework de CSS nem biblioteca
  de componentes: o CSS é próprio, com variáveis para a paleta.
- **Identidade visual editorial clara**, alinhada com o portefólio
  16alves02: fundo creme `#FDFDF1`/`#fafaf8`, tinta quase preta `#191919`,
  laranja `#FF6B00`/`#ff6a2a`, cinzentos quentes `#aaa9a1`, tipografia
  expressiva (Archivo em pesos fortes + IBM Plex Mono para rótulos e
  números) e sombras duras deslocadas em vez de gradientes suaves.
- **Lógica pura separada da rede e da interface** (`src/lib/`):
  tradução dos códigos WMO, formatação pt-PT, seleção das próximas horas,
  construção de URLs e junção das séries da API são funções sem efeitos
  secundários, testáveis sem rede nem DOM. `src/lib/api.ts` é a única
  camada que faz `fetch`.
- **Horas locais tratadas como cadeias ISO.** Com `timezone=auto`, a
  Open-Meteo devolve horas locais do local sem offset
  (`2026-12-19T14:00`). Passá-las por `new Date()` interpretá-las-ia no
  fuso do navegador e deslocaria as horas mostradas para cidades noutros
  fusos; por isso a hora e o dia da semana são lidos diretamente da
  cadeia (o dia da semana via data construída em UTC).
- **Pedidos canceláveis** com `AbortController`: pesquisas rápidas e trocas
  de cidade não deixam respostas antigas sobrescreverem as novas.
- **`base: './'` no Vite**, para o build funcionar em qualquer subcaminho
  (por exemplo, GitHub Pages) sem reconfiguração.
- **ESLint** (flat config, regras recomendadas de TypeScript e React Hooks)
  além do `tsc` em modo strict com `noUnusedLocals`/`noUnusedParameters`.

## Como correr

Requer Node.js 20+ (desenvolvido com Node 24).

```bash
npm install
npm run dev        # servidor de desenvolvimento (Vite)
```

Outros comandos:

```bash
npm run build      # typecheck (tsc -b) + build de produção para dist/
npm run preview    # pré-visualizar o build de produção
npm test           # testes unitários (Vitest, uma passagem)
npm run test:watch # testes em modo watch
npm run lint       # ESLint
npm run typecheck  # apenas verificação de tipos
```

## Testes

A suite Vitest cobre a lógica pura de `src/lib/`:

- `weatherCodes.test.ts` - mapeamento dos códigos WMO para pt-PT e
  categorias visuais, incluindo códigos desconhecidos e valores em falta.
- `format.test.ts` - arredondamentos (incluindo o caso `-0°`), unidades,
  pontos cardeais do vento (incluindo normalização fora de 0-360°) e
  formatação de horas/dias a partir de cadeias ISO locais.
- `forecast.test.ts` - seleção das próximas horas (hora em curso incluída,
  atravessar a meia-noite, série vazia, hora depois do fim da série),
  construção das URLs da Open-Meteo, junção das séries paralelas e
  geometria da barra de amplitude térmica.

Os componentes e os pedidos de rede não têm testes automatizados nesta
versão; a verificação é manual no navegador (ver limitações).

## Estrutura

```
src/
  App.tsx                  estado global da página e composição
  index.css                identidade visual e layout responsivo
  components/
    CitySearch.tsx         combobox de pesquisa com sugestões
    CurrentWeather.tsx     condições atuais e métricas
    HourlyForecast.tsx     próximas 12 horas
    DailyForecast.tsx      próximos 7 dias
    WeatherIcon.tsx        ícones SVG por categoria meteorológica
  lib/
    api.ts                 pedidos à Open-Meteo (única camada de rede)
    forecast.ts            URLs, próximas horas, junção de séries
    format.ts              formatação pt-PT (temperaturas, vento, datas)
    weatherCodes.ts        códigos WMO traduzidos para pt-PT
    types.ts               tipos partilhados
    *.test.ts              testes Vitest da lógica pura
```

## Limitações honestas

- **Depende da Open-Meteo em tempo real.** Sem internet ou com o serviço em
  baixo, o painel mostra o estado de erro - não há cache nem modo offline.
- **Previsão é estimativa de modelo**, não observação: valores podem diferir
  de estações locais, sobretudo precipitação e vento.
- **Sem geolocalização do navegador** nesta versão: a cidade inicial é fixa
  e a troca faz-se pela pesquisa.
- **Unidades fixas** em °C e km/h (decisão de âmbito, não limitação técnica).
- **Sem testes de componentes/E2E**; apenas a lógica pura está coberta por
  testes automatizados.
- As fontes (Archivo e IBM Plex Mono) são carregadas do Google Fonts; sem
  rede, o painel cai para fontes do sistema mantendo o layout.

## Dados e licença dos dados

Dados meteorológicos e de geocodificação da
[Open-Meteo](https://open-meteo.com/), disponibilizados sob CC BY 4.0.
A atribuição está também no rodapé da aplicação.
