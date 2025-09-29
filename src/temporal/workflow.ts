import { proxyActivities } from '@temporalio/workflow';
import type * as activities from './activities';
import { dedupeAndSelectBest } from './activities';
import { Hotel } from '../types/hotel';

const activitiesProxy = proxyActivities<typeof activities>({
  startToCloseTimeout: '10 seconds',
});

export async function hotelOrchestrator(city: string): Promise<Hotel[]> {
  // Fetch from both suppliers in parallel
  const [hotelsA, hotelsB] = await Promise.all([
    activitiesProxy.fetchSupplierA(city),
    activitiesProxy.fetchSupplierB(city),
  ]);

  // Call dedupeAndSelectBest directly (not via proxy)
  const bestHotels = dedupeAndSelectBest(hotelsA, hotelsB);
  return bestHotels;
}
