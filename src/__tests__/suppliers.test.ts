import { getSupplierAHotels } from '../suppliers/supplierA';
import { getSupplierBHotels } from '../suppliers/supplierB';

describe('Supplier Mocks', () => {
  it('Supplier A should return hotels for Delhi', () => {
    const hotels = getSupplierAHotels('delhi');
    expect(hotels.length).toBeGreaterThan(0);
    expect(hotels.some(h => h.name === 'Holtin')).toBe(true);
  });

  it('Supplier B should return hotels for Delhi', () => {
    const hotels = getSupplierBHotels('delhi');
    expect(hotels.length).toBeGreaterThan(0);
    expect(hotels.some(h => h.name === 'Holtin')).toBe(true);
  });

  it('Suppliers should return empty for unknown city', () => {
    expect(getSupplierAHotels('unknown')).toEqual([]);
    expect(getSupplierBHotels('unknown')).toEqual([]);
  });
});
