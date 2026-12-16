import { Page, Locator, expect } from '@playwright/test';
import { Owner } from '../data/testData';

/** Step 1: "Share Your Contact Details" */
export class ContactDetailsPage {
  readonly heading: Locator;
  readonly fullName: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly consent: Locator;
  readonly continueButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Share Your Contact Details' });
    this.fullName = page.locator('input[name="name"]');
    this.email = page.locator('input[name="email"]');
    this.phone = page.locator('input[name="tel"]');
    this.consent = page.getByRole('checkbox', { name: /I agree to the processing/i });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
  }

  async open() {
    await this.page.goto('/get-a-demo');
    await this.rejectCookiesIfShown();
    await expect(this.heading).toBeVisible();
  }

  private async rejectCookiesIfShown() {
    const reject = this.page.getByRole('button', { name: 'Reject All' }).first();
    try {
      await reject.click({ timeout: 4_000 });
    } catch {
      /* banner not shown */
    }
  }

  async fill(owner: Owner, email: string) {
    await this.fullName.fill(owner.fullName);
    await this.email.fill(email);
    await this.phone.fill(owner.phone);
    await this.consent.check();
  }

  async submit() {
    await this.continueButton.click();
  }
}
