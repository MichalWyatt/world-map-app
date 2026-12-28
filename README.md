# World Map Application

An interactive world map created for the Western Governors University D280 JavaScript Programming course. Click a country or territory on the SVG map to view its name, capital, region, income level, latitude, and longitude from the [World Bank API](https://api.worldbank.org/v2/country/US?format=json).

## Features

- A world map with 256 countries and territories, showing the name when hovering over a shape.
- Highlighting for the selected country.
- Country information retrieved over HTTPS from the public World Bank API, which does not require an API key.
- Messages when the World Bank has no information for a location or when a request fails.
- Keyboard selection and a layout that adapts to smaller screens.

## Technologies

- Angular 21 and TypeScript
- HTML, CSS, and SVG
- World Bank API

## Run locally

Requires Node.js 20.19 or later in the 20.x series, Node.js 22.12 or later in the 22.x series, or Node.js 24 or later. npm is included with Node.js.

1. Clone the repository and open the project folder.
2. Install dependencies:

   ```bash
   npm ci
   ```

3. Start the development server:

   ```bash
   npm start
   ```

4. Open http://localhost:4200/ in a browser. An internet connection is needed to retrieve country information.

## Build and test

```bash
npm run build
npm test
```

The production build is written to `dist/world-map-app/browser`. Serve that folder with a web server. The app is a browser-only application.

## Project files

- `src/app/app.ts`: map selection and country information state
- `src/app/app.html` and `src/app/app.css`: page template and styles
- `src/app/world-bank.ts`: World Bank API requests
- `src/assets/map-image.svg`: world map shapes
