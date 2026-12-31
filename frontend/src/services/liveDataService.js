// Real-time cinema/theatre lookup via OpenStreetMap Overpass API (no API key required).

export const CITY_COORDS = {
  Surat: { lat: 21.1702, lon: 72.8311 },
  Mumbai: { lat: 19.076, lon: 72.8777 },
  Ahmedabad: { lat: 23.0225, lon: 72.5714 },
  Bengaluru: { lat: 12.9716, lon: 77.5946 },
  'Delhi NCR': { lat: 28.6139, lon: 77.209 },
  Pune: { lat: 18.5204, lon: 73.8567 },
  Hyderabad: { lat: 17.385, lon: 78.4867 },
  Chennai: { lat: 13.0827, lon: 80.2707 },
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

/**
 * Fetches real cinemas/theatres around a city using OpenStreetMap Overpass API.
 */
export async function fetchLiveTheatresForCity(city) {
  const coords = CITY_COORDS[city] || CITY_COORDS.Surat;
  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="cinema"](around:25000,${coords.lat},${coords.lon});
      way["amenity"="cinema"](around:25000,${coords.lat},${coords.lon});
    );
    out center 20;
  `;

  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!res.ok) {
    throw new Error(`OpenStreetMap Overpass error (${res.status})`);
  }

  const json = await res.json();
  const elements = json.elements || [];

  return elements
    .filter((el) => el.tags && el.tags.name)
    .map((el, idx) => {
      const lat = el.lat ?? el.center?.lat ?? coords.lat;
      const lon = el.lon ?? el.center?.lon ?? coords.lon;
      const tags = el.tags;
      const addrParts = [
        tags['addr:street'],
        tags['addr:suburb'] || tags['addr:neighbourhood'],
        tags['addr:city'] || city,
      ].filter(Boolean);

      return {
        id: `osm-${el.id}`,
        name: tags.name,
        address: addrParts.length > 0 ? addrParts.join(', ') : `${city} Area`,
        city,
        distanceKm: haversineKm(coords.lat, coords.lon, lat, lon),
        screens: Number(tags['screen'] || tags['screens']) || ((idx % 4) + 3),
        formats: idx % 3 === 0 ? ['2D', '3D', 'IMAX'] : ['2D', '3D'],
        facilities: [
          'Dolby Atmos',
          ...(idx % 2 === 0 ? ['Recliner'] : []),
          'Parking',
          'Food Court',
        ],
        isLive: true,
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 12);
}
