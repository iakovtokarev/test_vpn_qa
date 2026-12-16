import { Page, Locator, expect } from '@playwright/test';

/** Step 2: "Verify Your Email" (6 single-digit boxes) */
export class VerifyEmailPage {
  readonly heading: Locator;
  readonly verifyButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Verify Your Email' });
    this.verifyButton = page.getByRole('button', { name: /Verify & Continue/i });
  }

  async expectOpened(email: string) {
    await expect(this.heading).toBeVisible();
    await expect(this.page.getByText(email)).toBeVisible();
  }

  async enterOtp(code: string) {
    const boxes = this.page.locator('input[inputmode="numeric"], input[maxlength="1"]');
    if ((await boxes.count()) >= 6) {
      // one digit per box
      for (let i = 0; i < 6; i++) await boxes.nth(i).fill(code[i]);
    } else {
      // single input or auto-advancing boxes
      await this.page.locator('input').first().click();
      await this.page.keyboard.type(code);
    }
  }

  async submit() {
    await this.verifyButton.click();
  }
}
