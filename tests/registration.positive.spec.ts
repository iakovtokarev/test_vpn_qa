import { test, expect } from '@playwright/test';
import { ContactDetailsPage } from '../src/pages/ContactDetailsPage';
import { VerifyEmailPage } from '../src/pages/VerifyEmailPage';
import { CompanyDetailsPage } from '../src/pages/CompanyDetailsPage';
import { TempMail } from '../src/utils/tempMail';
import { owner, company } from '../src/data/testData';

test.describe('Demo request registration', () => {
  test('user submits a demo request through all 3 steps', async ({ page, request }) => {
    const mailbox = await TempMail.create(request);

    const step1 = new ContactDetailsPage(page);
    const step2 = new VerifyEmailPage(page);
    const step3 = new CompanyDetailsPage(page);

    // collect non-GET API calls to the site to assert on the final submission
    const apiCalls: { method: string; url: string; status: number }[] = [];
    page.on('response', (res) => {
      const req = res.request();
      if (req.method() !== 'GET' && res.url().includes('mxp.net')) {
        apiCalls.push({ method: req.method(), url: res.url(), status: res.status() });
      }
    });

    await test.step('Step 1: fill contact details', async () => {
      await step1.open();
      await step1.fill(owner, mailbox.address);
      await step1.submit();
    });

    await test.step('Step 2: verify email with OTP from temp mail', async () => {
      await step2.expectOpened(mailbox.address);
      const otp = await mailbox.waitForOtp();
      await step2.enterOtp(otp);
      await step2.submit();
    });

    await test.step('Step 3: fill company details and send request', async () => {
      await step3.expectOpened();
      await step3.fill(company);
      await step3.submit();
    });

    await test.step('Request is accepted', async () => {
      await expect(step3.heading).toBeHidden();
      expect(apiCalls.length, 'at least one POST/PUT was sent').toBeGreaterThan(0);
      for (const c of apiCalls) {
        expect(c.status, `${c.method} ${c.url}`).toBeLessThan(400);
      }
    });
  });
});
