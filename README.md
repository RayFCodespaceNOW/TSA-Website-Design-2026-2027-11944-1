# Technology Student Association Website Design 2026-27

AURORA is an interactive, fictional Mars exploration website created for the Technology Student Association Website Design 2026-27 competition.

The site presents an imaginary crewed mission, an original spacecraft concept, crew roles, open research questions, and classroom community ideas. It is an educational concept and is not affiliated with or endorsed by NASA, ESA, or another space agency.

## Start the website

From the project directory, install dependencies and start the development server:

```bash
npm install
npm.cmd run dev
```

The development server uses `http://localhost:8443` by default. You can override the port:

```bash
PORT=3000 npm run dev
```

## Production build

Create a production build:

```bash
npm run build
```

Preview the built website locally:

```bash
npm run preview
```

The preview server also uses port `8443` unless `PORT` is set. Output is generated in the `dist` directory.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot reload |
| `npm run build` | Create the production build in `dist` |
| `npm run preview` | Preview the production build locally |
| `npm run format` | Format project files with oxfmt |

## Website sections

The website uses hash-based navigation, so these sections can also be reached directly:

- `#overview` - Mission overview, facts, and path selection
- `#mission` - AURORA-1 goals, timeline, and an interactive trip-length planner
- `#spacecraft` - Six-system spacecraft concept with interactive details
- `#crew` - Fictional crew members and required disciplines
- `#research` - Open questions and evidence-tracing ideas
- `#community` - Classroom and community project concepts
- `#reference` - Source citations, credits, and project notes

## Technology

- React 19
- React DOM 19
- TypeScript
- Vite 8
- Tailwind CSS 4
- oxfmt

The application is mounted from `src/main.tsx`. Most page content and component logic are in `src/App.tsx`, while global styling is in `src/index.css`.

## Project structure

```text
src/
  App.tsx       Application pages and interactive components
  index.css     Global styles and Tailwind theme imports
  main.tsx      React entry point
public/
  aurora-spacecraft.png
  favicon.svg
```

## Media and external resources

- NASA archive images are loaded directly from NASA image servers and require an internet connection.
- Google Fonts are loaded for Barlow Condensed, IBM Plex Mono, and Inter.
- The spacecraft diagram, solar-system illustration, and crew icons are original CSS/React illustrations.
- Fact sources and image credits are listed on the Reference page.

The site collects no personal information.
