import { SupplierHotel } from '../types/hotel';

export function getSupplierBHotels(city: string): SupplierHotel[] {
  if (city.toLowerCase() !== 'delhi') return [];
  return [
    {
      hotelId: 'b1',
      name: 'Holtin',
      price: 5340,
      city: 'delhi',
      commissionPct: 20,
      supplier: 'Supplier B',
    },
    {
      hotelId: 'b2',
      name: 'Taj',
      price: 9000,
      city: 'delhi',
      commissionPct: 18,
      supplier: 'Supplier B',
    },
    {
      hotelId: 'b3',
      name: 'Radison',
      price: 6100,
      city: 'delhi',
      commissionPct: 12,
      supplier: 'Supplier B',
    },
  ];
}
