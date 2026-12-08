import { test, expect } from '@playwright/test';
import { CartPage } from '../../pages/cart-page';
import { ContactPage } from '../../pages/contact-page';
import { HomePage } from '../../pages/home-page';
import { ProductPage } from '../../pages/product-page';

// Session 1 homework — see homework/session-1/README.md for the four test cases.
// Write one test per test case below. Submit on branch hw/s1.
// Session 3 Part A: every locator now lives in a page object in pages/.

test.describe('Session 1 homework', () => {
  test('TC-01 contact form shows validation errors, then accepts a valid message', async ({ page }) => {
    const homePage = new HomePage(page);
    const contactPage = new ContactPage(page);

    // Step 1: open the home page and go to Contact using the header link
    await homePage.goto();
    await homePage.header.openContact();

    // Step 2: click Send without filling anything in — every required field reports an error
    await contactPage.sendMessage();
    await expect(contactPage.errors).toHaveText([
      'First name is required',
      'Last name is required',
      'Email is required',
      'Subject is required',
      'Message is required',
    ]);

    // Step 3: invalid email and a too-short message — only those two errors remain
    await contactPage.fillIn({
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'not-an-email',
      subject: 'Warranty',
      message: 'Too short',
    });
    await contactPage.sendMessage();
    await expect(contactPage.errors).toHaveText([
      'Email format is invalid',
      'Message must be minimal 50 characters',
    ]);

    // Step 4: fix the email and write a message of 50+ characters — the message is accepted
    // The form re-validates when a field loses focus. Clicking Send straight away removes the two
    // error lines mid-click, the button jumps up and the click is lost — so leave the field first
    // (fixEmailAndMessage does) and wait for the errors to clear before clicking.
    await contactPage.fixEmailAndMessage(
      'jane.doe@example.com',
      'My hammer broke after two days of normal use. Is this covered by the warranty?',
    );
    await expect(contactPage.errors).toHaveCount(0);
    await contactPage.sendMessage();
    await expect(contactPage.thankYouMessage).toBeVisible();
  });

  test('TC-02 cart updates quantities and totals, and can be emptied', async ({ page }) => {
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    // Step 1: find Slip Joint Pliers like a user — look through the product list page by page
    await homePage.goto();
    await homePage.findAndOpenProduct('Slip Joint Pliers');

    // Step 2: increase the quantity to 3 and add to cart
    await productPage.setQuantity('3');
    await productPage.addProductToCart();
    await expect(productPage.message('Product added to shopping cart.')).toBeVisible();
    await expect(productPage.header.cartQuantity).toHaveText('3');

    // Step 3: open the cart from the header
    await productPage.header.openCart();
    await expect(cartPage.linePrice('Slip Joint Pliers')).toHaveText('$27.51');
    await expect(cartPage.total).toHaveText('$27.51');

    // Step 4: change the quantity in the cart to 1 (the update fires when the field loses focus)
    await cartPage.changeQuantity('Slip Joint Pliers', '1');
    await expect(cartPage.message('Product quantity updated.')).toBeVisible();
    await expect(cartPage.total).toHaveText('$9.17');
    await expect(cartPage.header.cartQuantity).toHaveText('1');

    // Step 5: remove the item (see CartPage.removeProduct for why the remove button has no better locator;
    // the real fix is in the app: give the button an aria-label such as "Remove Slip Joint Pliers")
    await cartPage.removeProduct('Slip Joint Pliers');
    await expect(cartPage.message('Product deleted.')).toBeVisible();
    await expect(cartPage.emptyMessage).toBeVisible();
  });

  test('TC-03 an out-of-stock product cannot be added to the cart', async ({ page }) => {
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);

    // Step 1: open the home page and search for "long nose"
    // (goto waits for the initial product list so it can't overwrite the search results)
    await homePage.goto();
    await homePage.search('long nose');
    await expect(homePage.searchResultInfo("1 product found for 'long nose'")).toBeVisible();
    await expect(homePage.outOfStockLabel('Long Nose Pliers')).toBeVisible();

    // Step 2: open Long Nose Pliers — none of the buying controls can be used
    await homePage.openProduct('Long Nose Pliers');
    await expect(productPage.name).toHaveText('Long Nose Pliers');
    await expect(productPage.addToCart).toBeDisabled();
    await expect(productPage.quantity).toBeDisabled();
    await expect(productPage.increaseQuantity).toBeDisabled();
    await expect(productPage.decreaseQuantity).toBeDisabled();
  });

  test('TC-04 filtering by Drill and sorting by price lists the drills cheapest first', async ({ page }) => {
    // Why only 2 of the 4 cordless drills? All four are in the Drill category, but the home page's
    // "Price Range" filter defaults to $1–$100. Cordless Drill 18V ($119.24) and 20V ($125.23)
    // cost more than $100, so they are filtered out even though they are drills.
    const homePage = new HomePage(page);

    // Step 1: open the home page (goto waits for the initial list so it can't overwrite the filtered one)
    await homePage.goto();

    // Step 2: tick the Drill category; filterByCategory waits for the filtered list, so a late filter
    // response can't replace the sorted list in step 3
    await homePage.filterByCategory('Drill');
    await expect(homePage.productNames).toHaveCount(2);

    // Step 3: sort by price, low to high
    await homePage.sortBy('Price (Low - High)');

    // Expected: exactly these 2 products, in this order. toHaveText with an array checks the count,
    // the order and each value, and retries until the sorted list has loaded.
    await expect(homePage.productNames).toHaveText(['Cordless Drill 12V', 'Cordless Drill 24V']);
    await expect(homePage.productPrices).toHaveText(['$46.50', '$66.54']);
  });
});
