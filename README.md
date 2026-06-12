# Jaan's Coffee Passport

A personal coffee-shop discovery journal with mood-based recommendations, saved places, visit check-ins, and passport stamps.

## Run

```bash
./run.sh
```

Open `http://127.0.0.1:8081`.

No dependencies or API keys are required. Data is saved in the browser using `localStorage`.

## Current Features

- Two-page experience: map-first Explore view and visited-place Passport view
- Discover curated shops in DC and other cities
- Search real nearby cafés by address, neighborhood, or city using OpenStreetMap
- Filter and sort live results by distance, available public rating, and personal match
- Paginated result cards and map pins with `Load more`
- Select a result to highlight it on the map or open it in Google Maps
- Filter recommendations by mood and city
- Save places for later
- Get a random `Surprise me` recommendation
- Check in and record what made a place worth returning to
- Add personal 1–5 ratings and view them in the passport

Live discovery uses Nominatim for geocoding and Overpass/OpenStreetMap for nearby café data. OpenStreetMap rarely contains consumer star ratings, so the rating filter only applies to shops where a rating is available. A Google Places or Yelp integration would be needed for consistent public ratings.
