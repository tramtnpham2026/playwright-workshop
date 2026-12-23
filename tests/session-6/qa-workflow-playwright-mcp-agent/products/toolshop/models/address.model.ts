/** The fields a user types on the Billing Address step; the postcode lookup fills the rest. */
export interface AddressLookup {
  country: string;
  postalCode: string;
  houseNumber: string;
}
