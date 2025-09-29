import { getSupplierAHotels } from '../suppliers/supplierA';
import { getSupplierBHotels } from '../suppliers/supplierB';
import { SupplierHotel, Hotel } from '../types/hotel';

// Fetch hotels from Supplier A
export async function fetchSupplierA(city: string): Promise<SupplierHotel[]> {
  // In a real scenario, this would be an HTTP call
  return getSupplierAHotels(city);
}

// Fetch hotels from Supplier B
export async function fetchSupplierB(city: string): Promise<SupplierHotel[]> {
  // In a real scenario, this would be an HTTP call
  return getSupplierBHotels(city);
}

// Deduplicate and select best price per hotel name
export function dedupeAndSelectBest(hotelsA: SupplierHotel[], hotelsB: SupplierHotel[]): Hotel[] {
  const hotelMap = new Map<string, Hotel>();

  // Add all from A
  for (const h of hotelsA) {
    hotelMap.set(h.name, {
      name: h.name,
      price: h.price,
      supplier: h.supplier,
      commissionPct: h.commissionPct,
    });
  }

  // Compare with B
  for (const h of hotelsB) {
    if (!hotelMap.has(h.name)) {
      hotelMap.set(h.name, {
        name: h.name,
        price: h.price,
        supplier: h.supplier,
        commissionPct: h.commissionPct,
      });
    } else {
      const existing = hotelMap.get(h.name)!;
      // Pick the cheaper one
      if (h.price < existing.price) {
        hotelMap.set(h.name, {
          name: h.name,
          price: h.price,
          supplier: h.supplier,
          commissionPct: h.commissionPct,
        });
      }
    }
  }

  return Array.from(hotelMap.values());
}
