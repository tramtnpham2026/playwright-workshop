import type { AddressLookup } from './address.model';

/** A Dutch address the postcode lookup resolves (Street, City and State are filled by the app). */
export function createAddress(overrides?: Partial<AddressLookup>): AddressLookup {
  return { country: 'NL', postalCode: '1011AB', houseNumber: '1', ...overrides };
}
