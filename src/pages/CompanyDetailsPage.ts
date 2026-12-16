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
        this.companyName = page.getByRole('textbox', { name: 'Company Name' });
    this.companySize = page.getByRole('combobox', { name: 'Company Size' });
    this.legalAddress = page.getByRole('textbox', { name: 'Legal Address' });
    this.taxId = page.getByRole('textbox', { name: 'Tax ID' });
    this.role = page.getByRole('textbox', { name: 'Your Role' });
    this.message = page.getByRole('textbox', { name: 'Message' });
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
