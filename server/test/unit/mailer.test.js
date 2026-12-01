import { jest } from '@jest/globals';
import { SmtpMailer } from '../../src/infrastructure/mail/SmtpMailer.js';

describe('Infrastructure: SmtpMailer (Brevo HTTPS & SMTP fallback)', () => {
  const originalFetch = globalThis.fetch;
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.BREVO_API_KEY;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.SMTP_FROM;
    delete process.env.MAIL_FROM;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  it('parses RFC sender headers and defaults sender to support.teammatch@gmail.com', () => {
    const mailer = new SmtpMailer({ brevoApiKey: '' });
    expect(mailer._parseSender('"TeamMatch Platform" <support.teammatch@gmail.com>')).toEqual({
      name: 'TeamMatch Platform',
      email: 'support.teammatch@gmail.com',
    });
    expect(mailer._parseSender('plain@example.com')).toEqual({
      name: 'TeamMatch Platform',
      email: 'plain@example.com',
    });
    expect(mailer._parseSender(mailer.from).email).toBe('support.teammatch@gmail.com');
  });

  it('sends verification PIN via Brevo HTTPS API when BREVO_API_KEY is configured', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      text: async () => '{"messageId":"abc"}',
    });
    globalThis.fetch = fetchMock;

    const mailer = new SmtpMailer({
      brevoApiKey: 'xkeysib-test-key',
      from: '"TeamMatch Platform" <support.teammatch@gmail.com>',
      host: 'smtp.gmail.com',
      user: 'support.teammatch@gmail.com',
      pass: 'unused',
    });

    expect(mailer.transporter).toBeNull();

    await mailer.sendVerificationEmail('student@sxca.edu.in', '4829');

    expect(mailer.sentEmails).toHaveLength(1);
    expect(mailer.sentEmails[0]).toMatchObject({
      type: 'verification',
      to: 'student@sxca.edu.in',
      token: '4829',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(init.method).toBe('POST');
    expect(init.headers['api-key']).toBe('xkeysib-test-key');

    const payload = JSON.parse(init.body);
    expect(payload.sender).toEqual({
      name: 'TeamMatch Platform',
      email: 'support.teammatch@gmail.com',
    });
    expect(payload.to).toEqual([{ email: 'student@sxca.edu.in' }]);
    expect(payload.subject).toContain('4829');
    expect(payload.htmlContent).toContain('4829');
  });

  it('sends password reset code via Brevo HTTPS API', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      text: async () => '{"messageId":"def"}',
    });
    globalThis.fetch = fetchMock;

    const mailer = new SmtpMailer({
      brevoApiKey: 'xkeysib-test-key',
      from: '"TeamMatch Platform" <support.teammatch@gmail.com>',
    });

    await mailer.sendPasswordResetEmail('student@sxca.edu.in', '9102');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(payload.subject).toContain('9102');
    expect(payload.textContent).toContain('9102');
  });

  it('falls back cleanly without throwing when Brevo API returns an error', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      text: async () => '{"message":"Key not found"}',
    });

    const mailer = new SmtpMailer({ brevoApiKey: 'bad-key' });

    await expect(mailer.sendVerificationEmail('student@sxca.edu.in', '1234')).resolves.toBeUndefined();
    expect(mailer.sentEmails).toHaveLength(1);
  });

  it('records sentEmails without network calls when neither Brevo nor SMTP is configured', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock;

    const mailer = new SmtpMailer({ brevoApiKey: '' });
    await mailer.sendVerificationEmail('student@sxca.edu.in', '5678');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(mailer.sentEmails).toHaveLength(1);
    expect(mailer.sentEmails[0].token).toBe('5678');
  });
});
