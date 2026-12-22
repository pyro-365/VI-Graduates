# VI Graduates – Complete Design Package

This is an engine-independent concept package for a story-based 3D college adventure.

## Folders
- `01_Maps_and_Blueprints/` – isometric campus map, top-down blueprint, navigation graph and visual reference sheet.
- `02_Design_Documents/` – level design, navigation, coordinate and player route documents.
- `03_Game_Data/` – coordinate CSV, building reference CSV, asset list CSV and machine-readable JSON.

## Important assumptions
1. The campus is fictional.
2. Generated images are visual references, not CAD drawings.
3. Coordinates are approximate block-centre planning positions in metres, not surveyed measurements.
4. ID 17 is added for day-scholar bus parking; original IDs 1–16 remain unchanged.
5. Written tables and data files are the source of truth for building IDs.

## Next step
Create a greybox in the chosen game engine using the coordinate CSV. Validate scale, walking distances, sightlines and path connections before building detailed assets.
