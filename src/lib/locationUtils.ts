
interface VoiceLocation {
    lat: number;
    lng: number;
    city: string;
    country: string;
}

const MAJOR_CITIES = [
    { city: 'New York', lat: 40.7128, lng: -74.0060, country: 'USA' },
    { city: 'Los Angeles', lat: 34.0522, lng: -118.2437, country: 'USA' },
    { city: 'London', lat: 51.5074, lng: -0.1278, country: 'UK' },
    { city: 'Austin', lat: 30.2672, lng: -97.7431, country: 'USA' },
    { city: 'Miami', lat: 25.7617, lng: -80.1918, country: 'USA' },
    { city: 'Toronto', lat: 43.6532, lng: -79.3832, country: 'Canada' },
    { city: 'Berlin', lat: 52.5200, lng: 13.4050, country: 'Germany' },
    { city: 'San Francisco', lat: 37.7749, lng: -122.4194, country: 'USA' },
    { city: 'Chicago', lat: 41.8781, lng: -87.6298, country: 'USA' },
    { city: 'Washington DC', lat: 38.9072, lng: -77.0369, country: 'USA' },
    { city: 'Sydney', lat: -33.8688, lng: 151.2093, country: 'Australia' },
    { city: 'Tokyo', lat: 35.6762, lng: 139.6503, country: 'Japan' },
    { city: 'Paris', lat: 48.8566, lng: 2.3522, country: 'France' },
    { city: 'Dubai', lat: 25.2048, lng: 55.2708, country: 'UAE' },
    { city: 'Singapore', lat: 1.3521, lng: 103.8198, country: 'Singapore' },
    { city: 'Sao Paulo', lat: -23.5505, lng: -46.6333, country: 'Brazil' },
    { city: 'Stockholm', lat: 59.3293, lng: 18.0686, country: 'Sweden' },
    { city: 'Tel Aviv', lat: 32.0853, lng: 34.7818, country: 'Israel' },
    { city: 'Moscow', lat: 55.7558, lng: 37.6173, country: 'Russia' },
    { city: 'Nashville', lat: 36.1627, lng: -86.7816, country: 'USA' },
];

export function getVoiceLocation(voiceId: string): VoiceLocation {
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < voiceId.length; i++) {
        hash = voiceId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % MAJOR_CITIES.length;
    const city = MAJOR_CITIES[index];

    // Add small random jitter so distinct voices in same city don't overlap perfectly
    const jitter = 1.5; // degrees
    // Use second hash pass for jitter
    const jLat = ((Math.abs(hash * 31) % 100) / 100 - 0.5) * jitter;
    const jLng = ((Math.abs(hash * 17) % 100) / 100 - 0.5) * jitter;

    return {
        lat: city.lat + jLat,
        lng: city.lng + jLng,
        city: city.city,
        country: city.country
    };
}
