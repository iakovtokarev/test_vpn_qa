import { Page, Locator, expect } from '@playwright/test';

/** Step 2: "Verify Your Email" (6 boxes, one digit each) */
export class VerifyEmailPage {
  readonly heading: Locator;
  readonly otpBoxes: Locator;
  readonly verifyButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Verify Your Email' });
    this.otpBoxes = page.locator('input[inputmode="numeric"], input[maxlength="1"]');
    this.verifyButton = page.getByRole('button', { name: /Verify & Continue/i });
  }

  async expectOpened(email: string) {
    await expect(this.heading).toBeVisible();
    await expect(this.page.getByText(email)).toBeVisible();
  }

  async enterOtp(code: string) {
    for (const [index, digit] of [...code].entries()) {
      await this.otpBoxes.nth(index).fill(digit);
    }
  }

  async submit() {
    await this.verifyButton.click();
  }
}