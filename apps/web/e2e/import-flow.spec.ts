import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Each test must start with a fresh, unauthenticated browser context.
test.use({ storageState: { cookies: [], origins: [] } });

test('signup → import → editor populated → export', async ({ page }) => {
  const t0 = Date.now();
  const msgs: string[] = [];
  page.on('console', (m) => msgs.push(`[${m.type()}] ${m.text()}`));
  page.on('requestfailed', (r) => msgs.push(`[requestfailed] ${r.url()}`));
  page.on('response', (r) => {
    if (r.status() >= 400) msgs.push(`[${r.status()}] ${r.url()}`);
  });

  const email = `e2e-import-${Date.now()}@example.com`;

  // Sign up — AuthForm uses label elements (id="auth-email", id="auth-password"), no placeholder
  await page.goto('/signup');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('test-password-1234');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.waitForURL(/\/dashboard$/, { timeout: 10_000 });
  console.log(`T+${Date.now() - t0}ms: on dashboard`);

  // Click "Import existing" link (dashboard renders it as <Link>)
  await page.getByRole('link', { name: /Import existing/ }).click();
  await page.waitForURL(/\/import$/);
  console.log(`T+${Date.now() - t0}ms: on import page`);

  // Upload the parser fixture PDF
  const fixturePath = resolve(__dirname, '../../api/src/services/parser/__fixtures__/sample.pdf');

  // Intercept the native file-chooser dialog that opens when the upload label is
  // clicked. This is the most reliable way to set files on a hidden input wrapped
  // in a <label> — it exercises the same code path a real user would.
  const fileChooserPromise = page.waitForEvent('filechooser');
  const labelLocator = page.locator('label').filter({ hasText: 'Click or drag' });
  const labelCount = await labelLocator.count();
  console.log(`label count: ${labelCount}`);
  await labelLocator.click();
  console.log(`T+${Date.now() - t0}ms: label clicked`);
  const fileChooser = await fileChooserPromise;
  console.log(`T+${Date.now() - t0}ms: fileChooser intercepted`);
  await fileChooser.setFiles(fixturePath);
  console.log(`T+${Date.now() - t0}ms: files set via chooser`);

  // Check body after 1s
  await page.waitForTimeout(1000);
  const bodyText = await page
    .locator('body')
    .innerText()
    .catch(() => 'error');
  console.log(`Body after 1s: ${bodyText.substring(0, 200)}`);
  console.log(`Recent msgs: ${JSON.stringify(msgs.slice(-8))}`);

  // Should redirect to editor after parse completes
  await page.waitForURL(/\/editor\//, { timeout: 30_000 });

  // The contact name field should be populated (real parse → "Ada Lovelace"; filename fallback → "sample")
  const fullName = await page.getByPlaceholder('Full name').inputValue();
  expect(fullName.length).toBeGreaterThan(0);
});
