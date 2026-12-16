import { APIRequestContext, expect } from '@playwright/test';

const API = 'https://api.mail.tm';

/**
 * Temporary mailbox on the public mail.tm API (no API key needed).
 * Usage: const box = await TempMail.create(request); ... await box.waitForOtp();
 */
export class TempMail {
  private constructor(
    private readonly request: APIRequestContext,
    readonly address: string,
    private readonly token: string,
  ) {}

  static async create(request: APIRequestContext): Promise<TempMail> {
    const domainsRes = await request.get(`${API}/domains`);
    expect(domainsRes.ok(), 'mail.tm /domains is available').toBeTruthy();
    const domain = (await domainsRes.json())['hydra:member'][0].domain as string;

    const local = `qa.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
    const address = `${local}@${domain}`;
    const password = `Pw-${Math.random().toString(36).slice(2)}A1!`;

    const accRes = await request.post(`${API}/accounts`, { data: { address, password } });
    expect(accRes.status(), 'mail.tm account created').toBe(201);
    const acc = await accRes.json();
    console.log('mail.tm account:', acc.address);

        let token = '';
    for (let attempt = 1; attempt <= 5; attempt++) {
      const tokenRes = await request.post(`${API}/token`, { data: { address: acc.address, password } });
      if (tokenRes.ok()) {
        token = (await tokenRes.json()).token;
        break;
      }
      if (attempt === 5) {
        throw new Error(`mail.tm token failed: ${tokenRes.status()} ${await tokenRes.text()}`);
      }
      await new Promise((r) => setTimeout(r, 1500));
    }

    return new TempMail(request, acc.address, token);
  }

  private get headers() {
    return { Authorization: `Bearer ${this.token}` };
  }

  /** Polls the inbox until a message with a 6-digit code arrives and returns the code. */
  async waitForOtp(timeoutMs = 90_000): Promise<string> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const list = await this.request.get(`${API}/messages`, { headers: this.headers });
      const messages = (await list.json())['hydra:member'] as Array<{ id: string }>;
      for (const m of messages) {
        const full = await this.request.get(`${API}/messages/${m.id}`, { headers: this.headers });
        const body = await full.json();
                const htmlText = (body.html ?? [])
          .join('\n')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<[^>]+>/g, ' ');
        const text = `${body.subject ?? ''}\n${body.text ?? ''}\n${htmlText}`;
        console.log('MAIL:', body.subject, '|', text.replace(/\s+/g, ' ').slice(0, 600));
        const codeMatch = text.match(/(?<![#\w])(\d)[\s-]?(\d)[\s-]?(\d)[\s-]?(\d)[\s-]?(\d)[\s-]?(\d)(?![\w])/);
        if (codeMatch) return codeMatch.slice(1).join('');
      }
      await new Promise((r) => setTimeout(r, 3_000));
    }
    throw new Error(`OTP did not arrive in ${timeoutMs} ms`);
  }
}
