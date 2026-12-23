import type { BankTransfer, CreditCard, GiftCard } from './payment.model';

/** Valid test card data (a well-known test number; no real card). */
export function createCreditCard(overrides?: Partial<CreditCard>): CreditCard {
  return { number: '4111-1111-1111-1111', expiry: '12/2030', cvv: '123', holder: 'Gina Guest', ...overrides };
}

export function createBankTransfer(overrides?: Partial<BankTransfer>): BankTransfer {
  return { bankName: 'First Bank', accountName: "Gina O'Neil-Jr.", accountNumber: '123456789', ...overrides };
}

/** Exactly 16 letters/digits and exactly 4 letters/digits: the AC5 boundaries. */
export function createGiftCard(overrides?: Partial<GiftCard>): GiftCard {
  return { number: 'ABCD1234EFGH5678', validationCode: 'AB12', ...overrides };
}
