// HW5-02 — Profile changes travel both ways: UI → API, then API → UI.
import { test, expect, unique } from './hw-fixtures';

type Me = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  dob: string;
  address: { street: string; house_number: string | null; city: string; state: string; country: string; postal_code: string };
};

test('HW5-02 a profile change made in the UI is saved, and one made through the API is shown', async ({
  customerPage: page,
  customerApi,
  newCustomer,
}) => {
  const id = unique();
  const firstName = `Tram${id.slice(0, 4)}`;
  const phone = `0909${id.replace(/\D/g, '').padEnd(6, '7').slice(0, 6)}`; // digits only, unique enough
  const city = `Da Nang ${id}`;
  let me: Me;

  await test.step('1. API: a new customer is registered', async () => {
    // newCustomer (fixture) registered it through the API; customerApi is logged in as it.
    const res = await customerApi.get('/users/me');
    expect(res.status()).toBe(200);
    me = await res.json();
    expect(me).toMatchObject({ email: newCustomer.email, first_name: newCustomer.first_name });
  });

  await test.step('2. UI: change the first name and phone on the Profile page', async () => {
    await page.goto('/account/profile');
    await expect(page.getByTestId('page-title')).toHaveText('Profile');
    await expect(page.getByTestId('email')).toHaveValue(newCustomer.email); // the form has loaded

    await page.getByTestId('first-name').fill(firstName);
    await page.getByTestId('phone').fill(phone);
    const saved = page.waitForResponse((r) => r.url().endsWith(`/api/users/${me.id}`) && r.request().method() === 'PUT');
    await page.getByTestId('update-profile-submit').click();

    expect((await saved).status()).toBe(200);
    await expect(page.getByRole('alert')).toHaveText('Your profile is successfully updated!');
  });

  await test.step('3. API: GET /users/me returns what was typed in the UI', async () => {
    const res = await customerApi.get('/users/me');
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({
      id: me.id,
      email: newCustomer.email,
      first_name: firstName,
      last_name: newCustomer.last_name,
      phone,
    });
  });

  await test.step('4. API: change the city', async () => {
    const current: Me = await (await customerApi.get('/users/me')).json();
    const res = await customerApi.put(`/users/${me.id}`, {
      data: {
        first_name: current.first_name,
        last_name: current.last_name,
        email: current.email,
        phone: current.phone,
        dob: current.dob,
        address: { ...current.address, city },
      },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ success: true });

    const read = await customerApi.get('/users/me');
    expect(read.status()).toBe(200);
    expect(await read.json()).toMatchObject({ first_name: firstName, phone, address: { city } });
  });

  await test.step('5. UI: after a reload the Profile page shows the new city', async () => {
    await page.reload();
    await expect(page.getByTestId('city')).toHaveValue(city);
    // The UI change from step 2 is still there too.
    await expect(page.getByTestId('first-name')).toHaveValue(firstName);
    await expect(page.getByTestId('phone')).toHaveValue(phone);
  });
});
