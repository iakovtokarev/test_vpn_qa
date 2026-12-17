import { test, expect } from '@playwright/test';
import { ContactDetailsPage } from '../src/pages/ContactDetailsPage';
import { VerifyEmailPage } from '../src/pages/VerifyEmailPage';
import { CompanyDetailsPage } from '../src/pages/CompanyDetailsPage';
import { TempMail } from '../src/utils/tempMail';
import { owner, company } from '../src/data/testData';

test.describe('Demo request registration', () => {
  test('user submits a demo request through all 3 steps', async ({ page, request }) => {
    const mailbox = await TempMail.create(request);

    const contactPage = new ContactDetailsPage(page);
    const verifyPage = new VerifyEmailPage(page);
    const companyPage = new CompanyDetailsPage(page);

    await test.step('Step 1: fill contact details', async () => {
      await contactPage.open();
      await contactPage.fill(owner, mailbox.address);
      await contactPage.submit();
    });

    await test.step('Step 2: verify email with the code from the letter', async () => {
      await verifyPage.expectOpened(mailbox.address);
      await verifyPage.enterOtp(await mailbox.waitForOtp());
      await verifyPage.submit();
    });

    await test.step('Step 3: fill company details and send the request', async () => {
      await companyPage.expectOpened();
      await companyPage.fill(company);

      const [response] = await Promise.all([
        page.waitForResponse((res) => res.url().includes('/v1/auth/organization')),
        companyPage.submit(),
      ]);
      expect(response.status()).toBe(200);
    });

    await test.step('The site confirms the request', async () => {
      await companyPage.expectSubmitted();
    });
  });
});