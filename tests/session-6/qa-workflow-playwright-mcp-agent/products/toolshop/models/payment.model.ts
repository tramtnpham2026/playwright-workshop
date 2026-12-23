export type PaymentMethod = 'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

export interface CreditCard {
  number: string;
  expiry: string;
  cvv: string;
  holder: string;
}

export interface BankTransfer {
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export interface GiftCard {
  number: string;
  validationCode: string;
}

/** Monthly installments offered for Buy Now Pay Later (option values). */
export type Installments = '3' | '6' | '9' | '12';
