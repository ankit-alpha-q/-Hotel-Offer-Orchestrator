import Redis from 'ioredis';
import dotenv from 'dotenv';
dotenv.config();
import { Hotel } from '../types/hotel';

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  lazyConnect: true,
});

async function ensureConnected(): Promise<boolean> {
  try {
    // If status is 'ready' or 'connecting', let it proceed
    if ((redis as any).status === 'ready' || (redis as any).status === 'connecting') return true;
    await redis.connect();
    return true;
  } catch {
    return false;
  }
}

// Save hotel list for a city
export async function saveHotelsForCity(city: string, hotels: Hotel[]): Promise<void> {
  try {
    const ok = await ensureConnected();
    if (!ok) return;
    await redis.set(`hotels:${city.toLowerCase()}`, JSON.stringify(hotels));
  } catch {
    // ignore cache errors in dev/local
  }
}

// Get hotel list for a city
export async function getHotelsForCity(city: string): Promise<Hotel[] | null> {
  try {
    const ok = await ensureConnected();
    if (!ok) return null;
    const data = await redis.get(`hotels:${city.toLowerCase()}`);
    if (!data) return null;
    try {
      return JSON.parse(data) as Hotel[];
    } catch {
      return null;
    }
  } catch {
    return null;
  }
}

// Filter hotels by price range
export function filterHotelsByPrice(hotels: Hotel[], minPrice?: number, maxPrice?: number): Hotel[] {
  return hotels.filter(hotel => {
    if (minPrice !== undefined && hotel.price < minPrice) return false;
    if (maxPrice !== undefined && hotel.price > maxPrice) return false;
    return true;
  });
}

export default redis;
