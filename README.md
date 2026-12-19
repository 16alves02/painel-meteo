# Painel Meteo

Painel meteorológico em português europeu: condições atuais, próximas 12 horas
e previsão para 7 dias de qualquer cidade, com dados da
[Open-Meteo](https://open-meteo.com/) - sem chave de API, sem conta e sem
backend.

**Demo:** https://painel-meteo-16alves02.vercel.app

![Vista desktop](https://painel-meteo-16alves02.vercel.app/screenshot-desktop.png)

![Desktop view in English](https://painel-meteo-16alves02.vercel.app/screenshot-desktop-en.png)

**PT/EN:** interface bilingue com interruptor PT/EN no cabeçalho - a escolha
fica guardada no navegador e pode ser partilhada por link com `?lang=en` ou
`?lang=pt`. / Bilingual interface with a PT/EN switch in the header - the
choice is stored in the browser and can be shared by link with `?lang=en` or
`?lang=pt`.

![Vista mobile](https://painel-meteo-16alves02.vercel.app/screenshot-mobile.png)

## O problema

Consultar o tempo costuma implicar aplicações pesadas, cheias de publicidade,
ou páginas genéricas em inglês com unidades imperiais. Este painel resolve
isso com uma página leve e direta: abrir, ver a temperatura e as condições da
cidade, pesquisar outra se for preciso - sempre em pt-PT, em °C e km/h, e na
hora local do local pesquisado (não na hora do navegador).

## Funcionalidades

- **PT/EN real:** todas as strings, condições WMO, dias da semana, cardeais
  e coordenadas traduzidos; datas e números em pt-PT ou en-GB.
- **Cidade por defeito** ao abrir: Oliveira de Azeméis.
- **Pesquisa de cidade** com sugestões em tempo real (geocoding da
  Open-Meteo, resultados em português), navegável por teclado
  (setas + Enter + Escape) com o padrão combobox/listbox.
- **Condições atuais:** temperatura gigante, sensação térmica (com a
  diferença para a temperatura do ar), humidade relativa, vento em km/h
  com bússola do rumo de onde sopra (ponto cardeal pt-PT e graus),
  nascer/pôr do sol de hoje numa escala de luz 00:00-24:00 com a hora da
  leitura marcada, coordenadas do local, código WMO e descrição das
  condições traduzida dos códigos WMO.
- **Boletim sobre a carta do céu do local:** a cor lisa do fundo, o
  sol/lua como símbolo de carta e as marcas de precipitação/nevoeiro/
  estrelas mudam com a condição e a hora reais devolvidas pela API (dia,
  noite, luz dourada perto do nascer/pôr do sol, nublado, nevoeiro,
  chuva, neve ou trovoada). Por cima, uma folha opaca de cantos retos com
  grelha de coordenadas, curvas de nível e as coordenadas reais do local
  nas margens - sem gradientes decorativos nem vidro fosco.
- **Próximas 12 horas:** curva de temperatura como registo de instrumento
  (papel pautado, marcas quadradas, hora em curso assinalada), tabela
  horária com temperatura, condição e probabilidade de precipitação, e
  um resumo do troço calculado dos mesmos valores (variação de
  temperatura, hora de precipitação mais provável, condição dominante).
- **Próximos 7 dias:** mínima/máxima com barra de amplitude térmica à
  escala da semana (escala indicada por baixo da tabela), probabilidade
  máxima de precipitação e nascer/pôr do sol.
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
- **Linguagem visual de boletim/carta sinótica**, própria deste
  mini-projeto: cor lisa do céu por tema (`data-sky`, derivado em
  `src/lib/sky.ts` apenas da categoria WMO, do `is_day` e do nascer/pôr
  do sol reais), grelha lat/long, curvas de nível e coordenadas do local
  nas margens; folha de dados opaca azul-acinzentada com regras que
  separam leituras em vez de cartões, cantos retos e sombra dura de
  placa. Tipografia técnica IBM Plex (Sans Condensed nos títulos e
  valores, Sans no texto, Mono nas coordenadas, horas e escalas),
  números tabulares, ícones como símbolos de carta com contorno a tinta.
  O texto sobre a folha e sobre cada cor de céu mantém contraste acima
  de 4,5:1.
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
  construção das URLs da Open-Meteo, junção das séries paralelas,
  geometria da barra de amplitude térmica e da curva horária.
- `sky.test.ts` - tema do céu por condição e hora: dia/noite, luz
  dourada só perto do nascer/pôr do sol reais e precipitação a mandar
  sobre a hora do dia.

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
    sky.ts                 tema da carta (cor do céu) a partir dos dados reais
    weatherCodes.ts        códigos WMO traduzidos para pt-PT e inglês
    i18n.ts                dicionários PT/EN, ?lang= e persistência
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
-  As fontes (IBM Plex) são carregadas do Google Fonts; sem
  rede, o painel cai para fontes do sistema mantendo o layout.

## Dados e licença dos dados

Dados meteorológicos e de geocodificação da
[Open-Meteo](https://open-meteo.com/), disponibilizados sob CC BY 4.0.
A atribuição está também no rodapé da aplicação.
