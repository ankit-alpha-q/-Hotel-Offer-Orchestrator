import { dedupeAndSelectBest } from '../temporal/activities';
import { SupplierHotel } from '../types/hotel';

describe('Hotel Deduplication and Best Price', () => {
  it('should pick the cheaper hotel when names overlap', () => {
    const a: SupplierHotel[] = [
      { hotelId: 'a1', name: 'Holtin', price: 6000, city: 'delhi', commissionPct: 10, supplier: 'Supplier A' },
    ];
    const b: SupplierHotel[] = [
      { hotelId: 'b1', name: 'Holtin', price: 5340, city: 'delhi', commissionPct: 20, supplier: 'Supplier B' },
    ];
    const result = dedupeAndSelectBest(a, b);
    expect(result).toEqual([
      { name: 'Holtin', price: 5340, supplier: 'Supplier B', commissionPct: 20 },
    ]);
  });

  it('should include all unique hotels', () => {
    const a: SupplierHotel[] = [
      { hotelId: 'a2', name: 'Radison', price: 5900, city: 'delhi', commissionPct: 13, supplier: 'Supplier A' },
    ];
    const b: SupplierHotel[] = [
      { hotelId: 'b2', name: 'Taj', price: 9000, city: 'delhi', commissionPct: 18, supplier: 'Supplier B' },
    ];
    const result = dedupeAndSelectBest(a, b);
    expect(result).toEqual([
      { name: 'Radison', price: 5900, supplier: 'Supplier A', commissionPct: 13 },
      { name: 'Taj', price: 9000, supplier: 'Supplier B', commissionPct: 18 },
    ]);
  });
});
