// Accounts and URLs for the Session 4 demos.
// Values come from .env (see .env.example). The fallbacks are the public demo accounts
// listed in the README, so the demo runs on a fresh clone — never put real credentials here.

export const API_URL = process.env.API_URL ?? 'http://45.77.169.70:8091';

export const ADMIN = {
  email: process.env.ADMIN_EMAIL ?? 'admin@practicesoftwaretesting.com',
  password: process.env.ADMIN_PASSWORD ?? 'welcome01',
};

export const CUSTOMER = {
  email: process.env.CUSTOMER_EMAIL ?? 'customer@practicesoftwaretesting.com',
  password: process.env.CUSTOMER_PASSWORD ?? 'welcome01',
};
