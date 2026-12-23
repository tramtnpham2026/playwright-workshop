import type { AddressLookup } from '../models/address.model';
import { ToolshopBasePage } from './toolshop-base.page';

/** /checkout step 3 — the billing address (AC4). */
export class BillingAddressPage extends ToolshopBasePage {
  elements = {
    countrySelect: () => this.page.getByRole('combobox', { name: 'Country' }),
    postalCodeInput: () => this.page.getByRole('textbox', { name: 'Postal code' }),
    houseNumberInput: () => this.page.getByRole('textbox', { name: 'House number' }),
    streetInput: () => this.page.getByRole('textbox', { name: 'Street' }),
    cityInput: () => this.page.getByRole('textbox', { name: 'City' }),
    stateInput: () => this.page.getByRole('textbox', { name: 'State' }),
    lookupHintText: () =>
      this.page.getByText('Enter country, postal code and house number. We will fill in the rest automatically.'),
    proceedButton: () => this.page.getByTestId('proceed-3'),
    // CSS: inline field errors are plain <div class="alert-danger"> without role or test id.
    inlineErrorAlert: () => this.page.locator('.alert-danger'),
    /** All address fields, in screen order. */
    addressFields: () => [
      this.elements.countrySelect(),
      this.elements.postalCodeInput(),
      this.elements.houseNumberInput(),
      this.elements.streetInput(),
      this.elements.cityInput(),
      this.elements.stateInput(),
    ],
    /** The text fields BR5 makes mandatory, by label. */
    mandatoryTextInputs: () => ({
      'Postal code': this.elements.postalCodeInput(),
      'House number': this.elements.houseNumberInput(),
      City: this.elements.cityInput(),
      State: this.elements.stateInput(),
    }),
  };

  /** Fills country, postal code and house number and leaves the field, which starts the postcode lookup. */
  async fillLookupFields(address: AddressLookup): Promise<void> {
    await this.elements.countrySelect().selectOption(address.country);
    await this.elements.postalCodeInput().fill(address.postalCode);
    await this.elements.houseNumberInput().fill(address.houseNumber);
    await this.elements.houseNumberInput().blur();
  }

  async clearStreet(): Promise<void> {
    await this.elements.streetInput().fill('');
    await this.elements.streetInput().blur();
  }

  async proceed(): Promise<void> {
    await this.elements.proceedButton().click();
  }
}
