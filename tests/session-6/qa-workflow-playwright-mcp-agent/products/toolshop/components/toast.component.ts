import type { Page } from '@playwright/test';

/** Toast notifications. Each toast is its own alert; they stack at page level, so there is no wrapper root. */
export class ToastComponent {
  constructor(protected page: Page) {}

  elements = {
    /** The newest toast with this text (the same text can be shown more than once). */
    messageAlert: (text: string) => this.page.getByRole('alert').filter({ hasText: text }).last(),
  };
}
