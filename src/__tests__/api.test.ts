import request from 'supertest';
import express from 'express';
import * as supplierA from '../suppliers/supplierA';
import * as supplierB from '../suppliers/supplierB';
import { dedupeAndSelectBest } from '../temporal/activities';

// Import the app (refactor server.ts to export app for testability)
let app: express.Express;

beforeAll(async () => {
  // Dynamically import the app after setting up any needed mocks
  app = (await import('../api/server')).default;
});

describe('API Endpoints', () => {
  it('should return best-priced hotels for a valid city', async () => {
    const res = await request(app).get('/api/hotels?city=delhi');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((h: any) => h.name === 'Holtin')).toBe(true);
  });

  it('should return empty array for city with no results', async () => {
    const res = await request(app).get('/api/hotels?city=unknown');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should filter hotels by price range', async () => {
    const res = await request(app).get('/api/hotels?city=delhi&minPrice=5500&maxPrice=8000');
    expect(res.status).toBe(200);
    expect(res.body.every((h: any) => h.price >= 5500 && h.price <= 8000)).toBe(true);
  });

  it('should return supplier health status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.suppliers).toBeDefined();
    expect(['up', 'down']).toContain(res.body.suppliers.supplierA);
    expect(['up', 'down']).toContain(res.body.suppliers.supplierB);
  });
});
