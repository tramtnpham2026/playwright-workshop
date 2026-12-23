// The exact texts SCRUM-102 specifies, so a test fails when the app changes them.
import type { PaymentMethod } from './payment.model';

export const MESSAGES = {
  added: 'Product added to shopping cart.',
  updated: 'Product quantity updated.',
  deleted: 'Product deleted.',
  invalidLogin: 'Invalid email or password',
  guestEmailRequired: 'Email is required',
  guestFirstNameRequired: 'First name is required',
  guestLastNameRequired: 'Last name is required',
  guestEmailInvalid: 'Email format is invalid',
  paymentSuccess: 'Payment was successful',
  invoice: /^Thanks for your order! Your invoice number is INV-\d+\.$/,
  invoiceNumber: /^INV-\d+$/,
} as const;

export const PAYMENT_ERRORS = {
  cardNumber: 'Invalid card number format.',
  dateFormat: 'Invalid date format. Use MM/YYYY.',
  datePast: 'Expiration date must be in the future.',
  cvv: 'CVV must be 3 or 4 digits.',
  bankName: 'Bank name can only contain letters and spaces.',
  accountName: 'Account name can contain letters, numbers, spaces, periods, apostrophes, and hyphens.',
  accountNumber: 'Account number must be numeric.',
  giftCardNumber: 'Please enter a valid gift card number: exactly 16 letters and/or digits.',
  validationCode: 'Please enter a valid validation code: exactly 4 letters and/or digits.',
} as const;

export const PAYMENT_METHOD_LABELS = [
  'Choose your payment method',
  'Bank Transfer',
  'Cash on Delivery',
  'Credit Card',
  'Buy Now Pay Later',
  'Gift Card',
];

export const INSTALLMENT_LABELS = [
  'Choose your monthly installments',
  '3 Monthly Installments',
  '6 Monthly Installments',
  '9 Monthly Installments',
  '12 Monthly Installments',
];

export const CART_COLUMNS = ['Item', 'Quantity', 'Price', 'Total'];

/** The five methods, for the parametrised happy paths (AC5/AC6). */
export const PAYMENT_METHODS: { label: string; value: PaymentMethod }[] = [
  { label: 'Bank Transfer', value: 'bank-transfer' },
  { label: 'Cash on Delivery', value: 'cash-on-delivery' },
  { label: 'Credit Card', value: 'credit-card' },
  { label: 'Buy Now Pay Later', value: 'buy-now-pay-later' },
  { label: 'Gift Card', value: 'gift-card' },
];
