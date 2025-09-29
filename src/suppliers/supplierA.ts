import { SupplierHotel } from '../types/hotel';

export function getSupplierAHotels(city: string): SupplierHotel[] {
  if (city.toLowerCase() !== 'delhi') return [];
  return [
    {
      hotelId: 'a1',
      name: 'Holtin',
      price: 6000,
      city: 'delhi',
      commissionPct: 10,
      supplier: 'Supplier A',
    },
    {
      hotelId: 'a2',
      name: 'Radison',
      price: 5900,
      city: 'delhi',
      commissionPct: 13,
      supplier: 'Supplier A',
    },
    {
      hotelId: 'a3',
      name: 'Oberoi',
      price: 8000,
      city: 'delhi',
      commissionPct: 15,
      supplier: 'Supplier A',
    },
  ];
}
