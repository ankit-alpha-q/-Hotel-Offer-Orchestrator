import express from 'express';
import { getSupplierAHotels } from '../suppliers/supplierA';
import { getSupplierBHotels } from '../suppliers/supplierB';
import { Connection, Client } from '@temporalio/client';
import { saveHotelsForCity, getHotelsForCity, filterHotelsByPrice } from '../redis/client';
import { Hotel } from '../types/hotel';

const app = express();
const PORT = process.env.PORT || 3000;

// Supplier A mock endpoint
app.get('/supplierA/hotels', (req, res) => {
  const city = req.query.city as string;
  if (!city) {
    return res.status(400).json({ error: 'City is required' });
  }
  const hotels = getSupplierAHotels(city);
  res.json(hotels);
});

// Supplier B mock endpoint
app.get('/supplierB/hotels', (req, res) => {
  const city = req.query.city as string;
  if (!city) {
    return res.status(400).json({ error: 'City is required' });
  }
  const hotels = getSupplierBHotels(city);
  res.json(hotels);
});

// Main hotels API
app.get('/api/hotels', async (req, res) => {
  const city = (req.query.city as string)?.toLowerCase();
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  if (!city) {
    return res.status(400).json({ error: 'City is required' });
  }
  try {
    let hotels = await getHotelsForCity(city);
    if (!hotels) {
      // Orchestrate via Temporal if not cached; short-timeout + fallback
      const temporalAddress = process.env.TEMPORAL_ADDRESS || 'temporal:7233';
      const withTimeout = async <T,>(p: Promise<T>, timeoutMs: number): Promise<T> => {
        return await Promise.race([
          p,
          new Promise<T>((_, rej) => setTimeout(() => rej(new Error('temporal-timeout')), timeoutMs)),
        ]);
      };
      try {
        const run = async () => {
          const connection = await Connection.connect({ address: temporalAddress });
          const client = new Client({ connection });
          const handle = await client.workflow.start('hotelOrchestrator', {
            args: [city],
            taskQueue: 'hotel-offer-orchestrator',
            workflowId: `hotel-orchestrator-${city}-${Date.now()}`,
          });
          return await handle.result();
        };
        hotels = await withTimeout(run(), 1500);
      } catch (e) {
        const [a, b] = await Promise.all([
          Promise.resolve(getSupplierAHotels(city)),
          Promise.resolve(getSupplierBHotels(city)),
        ]);
        const bestMap = new Map<string, { name: string; price: number; supplier: string; commissionPct: number }>();
        for (const h of a) {
          const ex = bestMap.get(h.name);
          if (!ex || h.price < ex.price) bestMap.set(h.name, { name: h.name, price: h.price, supplier: h.supplier, commissionPct: h.commissionPct });
        }
        for (const h of b) {
          const ex = bestMap.get(h.name);
          if (!ex || h.price < ex.price) bestMap.set(h.name, { name: h.name, price: h.price, supplier: h.supplier, commissionPct: h.commissionPct });
        }
        hotels = Array.from(bestMap.values());
      }
      if (hotels && hotels.length > 0) {
        await saveHotelsForCity(city, hotels);
      }
    }
    if (!hotels) {
      return res.json([]);
    }
    const filtered = filterHotelsByPrice(hotels, minPrice, maxPrice);
    res.json(filtered);
  } catch (err) {
    console.error('Error in /api/hotels:', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Health check endpoint
app.get('/health', async (req, res) => {
  const city = 'delhi'; // Use a city that should always return data
  const results: Record<string, string> = {};
  try {
    const [aRes, bRes] = await Promise.all([
      fetch(`http://localhost:${PORT}/supplierA/hotels?city=${city}`),
      fetch(`http://localhost:${PORT}/supplierB/hotels?city=${city}`),
    ]);
    results.supplierA = aRes.ok ? 'up' : 'down';
    results.supplierB = bRes.ok ? 'up' : 'down';
    res.json({ suppliers: results });
  } catch (err) {
    res.status(500).json({ error: 'Health check failed', details: err instanceof Error ? err.message : err });
  }
});

export default app;
// Start server only when not under test
if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on port ${port}`);
  });
}
