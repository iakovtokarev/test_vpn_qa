import { Page, Locator, expect } from '@playwright/test';
import { Company } from '../data/testData';

/** Step 3: "Tell Us About Your Company" */
export class CompanyDetailsPage {
  readonly heading: Locator;
  readonly companyName: Locator;
  readonly companySize: Locator;
  readonly legalAddress: Locator;
  readonly taxId: Locator;
  readonly role: Locator;
  readonly message: Locator;
  readonly requestDemoButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Tell Us About Your Company' });
    this.companyName = page.getByPlaceholder('Enter your company name');
    this.companySize = page.getByRole('combobox', { name: /Company Size/i })
      .or(page.getByRole('button', { name: /Select company size/i }));
    this.legalAddress = page.getByPlaceholder('Enter your legal address');
    this.taxId = page.getByPlaceholder('Enter your Tax ID');
    this.role = page.getByPlaceholder('Enter your role');
    this.message = page.locator('textarea');
    this.requestDemoButton = page.getByRole('button', { name: 'Request a Demo' });
  }

  async expectOpened() {
    await expect(this.heading).toBeVisible();
  }

  async fill(company: Company) {
    await this.companyName.fill(company.name);
    await this.selectFirstCompanySize();
    await this.legalAddress.fill(company.legalAddress);
    await this.taxId.fill(company.taxId);
    await this.role.fill(company.role);
    await this.message.fill(company.message);
  }

  private async selectFirstCompanySize() {
    await this.companySize.first().click();
    await this.page.getByRole('option').first().click();
  }

  async submit() {
    await this.requestDemoButton.click();
  }
}
