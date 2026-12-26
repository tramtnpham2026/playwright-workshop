import { ToolshopBasePage } from './toolshop-base.page';

/** /checkout step 2 — the "Sign in" tab and the logged-in greeting (AC3). */
export class SignInStepPage extends ToolshopBasePage {
  elements = {
    signInTab: () => this.page.getByRole('tab', { name: 'Sign in' }),
    /** Both tabs have an "Email address *" label, so labels are read inside this panel. */
    signInPanel: () => this.page.getByRole('tabpanel').filter({ has: this.page.getByTestId('login-submit') }),
    emailLabel: () => this.elements.signInPanel().getByText('Email address *', { exact: true }),
    passwordLabel: () => this.elements.signInPanel().getByText('Password *', { exact: true }),
    emailInput: () => this.page.getByTestId('email'),
    passwordInput: () => this.page.getByTestId('password'),
    loginButton: () => this.page.getByRole('button', { name: 'Login' }),
    loginErrorText: () => this.page.getByTestId('login-error'),
    registerLink: () => this.page.getByRole('link', { name: 'Register your account' }),
    forgotPasswordLink: () => this.page.getByRole('link', { name: 'Forgot your Password?' }),
    anyGreetingText: () => this.page.getByText(/you are already logged in/),
    /** "Hello <name>, you are already logged in. You can proceed to checkout." */
    greetingText: (customerName: string) =>
      this.page.getByText(`Hello ${customerName}, you are already logged in. You can proceed to checkout.`),
    proceedButton: () => this.page.getByTestId('proceed-2'),
  };

  async fillCredentials(email: string, password: string): Promise<void> {
    await this.elements.emailInput().fill(email);
    await this.elements.passwordInput().fill(password);
  }

  async clickLogin(): Promise<void> {
    await this.elements.loginButton().click();
  }

  async proceed(): Promise<void> {
    await this.elements.proceedButton().click();
  }
}
