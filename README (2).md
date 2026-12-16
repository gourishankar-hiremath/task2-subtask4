# Community Asset and Youth Mapping Prototype

A frontend prototype for setting a simulated centre, viewing a radius and exploring simulated community resources.

## Features
- Centre marker and adjustable 8–10 km radius.
- Simulated resources across configurable resource types.
- Coloured resource markers with hover labels and click-to-view details.
- Resource-type filter and Clear filter control.
- Selected resources are highlighted in the map and resource cards.
- Add Resource form with required-field and coordinate validation.
- Offline schematic map fallback when the Leaflet map library is unavailable.
- Responsive resource cards and map controls.

## Run locally
1. Keep `index.html`, `style.css`, and `script.js` in the same folder.
2. Open `index.html` with VS Code Live Server, or open it in a browser.
3. Internet access is used for the Leaflet library and OpenStreetMap tiles. If Leaflet cannot load, the page shows a schematic offline map.

## Resource types
Edit the `RESOURCE_TYPES` array in `script.js` to add categories.

## Sample data and privacy
All sample records, locations, and contact details are fictional placeholders. Do not add actual organisations or personal contact information unless staff have confirmed the data is approved for this prototype.

## Data storage limitation
New resources are held in browser memory for this prototype and reset when the page is refreshed. A backend/database is required for permanent shared storage.

