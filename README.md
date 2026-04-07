# Texas Holdem (React + TypeScript + Vite)

## Overview

This project is a browser-based Texas Holdem card game built with React and TypeScript.

Main goal:
- Provide a lightweight, playful poker experience where a player competes against a dealer through standard Holdem stages.

How it works:
1. A 52-card deck is generated and shuffled.
2. A round is dealt: 2 cards to player, 2 to dealer, and 5 community cards.
3. The UI reveals cards by stage: Pre-Flop, Flop, Turn, River, Showdown.
4. At showdown, the app evaluates the best 5-card hand out of 7 cards for both player and dealer.
5. Winner is computed using hand rank + tiebreaker comparison.

The interface is intentionally colorful and playful, with custom card visuals, animated card appearance, and responsive layout for desktop/mobile.

## Installation

### Prerequisites
- Node.js 18+ (or newer LTS)
- npm 9+

### Steps
```bash
npm install
```

## Usage

### Run in development
```bash
npm run dev
```

Starts the Vite dev server with hot reload.

### Build for production
```bash
npm run build
```

Compiles TypeScript and produces a production bundle in dist/.

### Preview production build locally
```bash
npm run preview
```

Serves the built dist/ output.

### Lint the project
```bash
npm run lint
```

Runs ESLint against the codebase.

### Deploy (GitHub Pages)
```bash
npm run deploy
```

Deployment flow:
1. predeploy runs npm run build.
2. deploy publishes dist/ using gh-pages.

Note:
- vite.config.ts sets base to /texas-holdem/, which is required for GitHub Pages subpath hosting.

### Gameplay quick start
1. Open the app.
2. Click Next Street to reveal Flop, Turn, and River.
3. Click Reveal Winner at the end.
4. Click New Hand to reshuffle and play again.

### Tests, examples, and demos
- Automated tests: none configured yet (no test files or test script currently).
- Demo: the app itself is the playable demo in dev mode and preview mode.

## File Structure

```text
texas-holdem/
|- public/
|  |- favicon.svg
|  |- icons.svg
|- src/
|  |- assets/
|  |  |- hero.png
|  |  |- react.svg
|  |  |- vite.svg
|  |- App.tsx
|  |- App.css
|  |- index.css
|  |- main.tsx
|- index.html
|- package.json
|- vite.config.ts
|- eslint.config.js
|- tsconfig.json
|- tsconfig.app.json
|- tsconfig.node.json
|- README.md
```

Major files and directories:
- public/: Static files copied as-is to the final build.
- src/main.tsx: React entry point; mounts App into #root.
- src/App.tsx: Core game logic and UI structure.
  - Defines card/deck types and round state.
  - Implements shuffle/deal behavior.
  - Evaluates 5-card and 7-card poker hands.
  - Controls game stages and winner messaging.
- src/App.css: Component-level styling for the poker table, cards, controls, and responsive behavior.
- src/index.css: Global styles, base typography, and background theme.
- index.html: Minimal host page for Vite + React app.
- package.json: Project metadata, npm scripts, and dependencies.
- vite.config.ts: Vite config with React plugin and GitHub Pages base path.
- eslint.config.js: Linting rules for JS/TS and React hooks.
- tsconfig.json: Root TypeScript project references.
- tsconfig.app.json: App TypeScript settings used during builds.
- tsconfig.node.json: TypeScript settings for Node-side config files.

## Dependencies

Runtime:
- react
- react-dom

Development/build tooling:
- vite, @vitejs/plugin-react
- typescript
- eslint, typescript-eslint, eslint-plugin-react-hooks, eslint-plugin-react-refresh
- gh-pages (for deployment)

## Notes for Advanced Users

- Hand scoring is implemented with straightforward combinatorial evaluation of all 5-card combinations from 7 cards (21 combos), which is simple and reliable for this app scale.
- Current game mode is single-player (You vs Dealer), no betting/economy system.
- A natural next extension is adding chips, betting rounds, and multiple AI opponents.
