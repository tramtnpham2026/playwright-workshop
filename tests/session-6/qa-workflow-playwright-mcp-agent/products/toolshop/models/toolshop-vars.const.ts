// Toolshop's own environment keys (TEST_TOOLSHOP_*), listed in its section of .env.example.
// Read lazily, so the app-free checks need no .env.
import { Env } from '../../../shared/config/env.global';
import type { Customer } from './customer.model';

function customer(slot: 1 | 2): Customer {
  return {
    email: Env.required(`TEST_TOOLSHOP_CUSTOMER${slot}_EMAIL`),
    password: Env.required(`TEST_TOOLSHOP_CUSTOMER${slot}_PASSWORD`),
    name: Env.required(`TEST_TOOLSHOP_CUSTOMER${slot}_NAME`),
  };
}

export const ToolshopVars = {
  /** Demo customer 1 (Jane Doe in SCRUM-102). */
  get CUSTOMER_1(): Customer {
    return customer(1);
  },
  /** Demo customer 2 (Jack Howe in SCRUM-102). */
  get CUSTOMER_2(): Customer {
    return customer(2);
  },
};
