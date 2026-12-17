import { APIRequestContext, expect } from '@playwright/test';

const API = 'https://api.mail.tm';

/** Temporary mailbox on the public mail.tm API (no API key needed). */
export class TempMail {
  private constructor(
    private readonly request: APIRequestContext,
    readonly address: string,
    private readonly token: string,
  ) {}

  static async create(request: APIRequestContext): Promise<TempMail> {
    const domainsRes = await request.get(`${API}/domains`);
    expect(domainsRes.ok(), 'mail.tm /domains is available').toBeTruthy();
    const domain = (await domainsRes.json())['hydra:member'][0].domain;

    const password = `Pw-${Math.random().toString(36).slice(2)}A1!`;
    const accountRes = await request.post(`${API}/accounts`, {
      data: { address: `qa${Date.now()}@${domain}`, password },
    });
    expect(accountRes.status(), 'mail.tm account created').toBe(201);

    // mail.tm may normalize the address, so log in with the one the server returned
    const { address } = await accountRes.json();
    const tokenRes = await request.post(`${API}/token`, { data: { address, password } });
    expect(tokenRes.ok(), 'mail.tm token received').toBeTruthy();

    return new TempMail(request, address, (await tokenRes.json()).token);
  }

  /** Waits for the letter with the verification code and returns the 6 digits. */
  async waitForOtp(): Promise<string> {
    let code = '';
    await expect
      .poll(
        async () => {
          code = await this.findCode();
          return code;
        },
        { message: 'OTP email did not arrive', timeout: 90_000, intervals: [3_000] },
      )
      .not.toBe('');
    return code;
  }

  private async findCode(): Promise<string> {
    const headers = { Authorization: `Bearer ${this.token}` };
    const list = await this.request.get(`${API}/messages`, { headers });

    for (const { id } of (await list.json())['hydra:member']) {
      const message = await (await this.request.get(`${API}/messages/${id}`, { headers })).json();

      // Strip <style> and tags first, otherwise CSS colors like #101828 look like a code
      const html = (message.html ?? [])
        .join(' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ');

      // The code may be split into separate digits, so allow spaces or a dash between them
      const match = `${message.text ?? ''} ${html}`.match(/(?<![#\w])\d(?:[\s-]*\d){5}(?!\w)/);
      if (match) return match[0].replace(/\D/g, '');
    }
    return '';
  }
}