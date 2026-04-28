import { expect, test } from '@playwright/test';

// Each test must start with a fresh, unauthenticated browser context.
test.use({ storageState: { cookies: [], origins: [] } });

test('signup → create blank resume → fill → export', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

  // Sign up — AuthForm uses label elements (id="auth-email", id="auth-password"), no placeholder
  await page.goto('/signup');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('test-password-1234');
  await page.getByRole('button', { name: /Create account/ }).click();

  // Land on dashboard
  await page.waitForURL(/\/dashboard$/, { timeout: 10_000 });
  await expect(page.getByRole('heading', { name: 'Your résumés.' })).toBeVisible();

  // Wait briefly for the tRPC client to initialise the session before mutating
  await page.waitForTimeout(1000);

  // Create new resume
  const newResumeBtn = page.getByRole('button', { name: /^New résumé →$/ });
  await expect(newResumeBtn).toBeEnabled({ timeout: 5_000 });
  await newResumeBtn.click();
  await page.waitForURL(/\/editor\//, { timeout: 15_000 });

  // Fill in contact fields (editor uses placeholder attributes)
  await page.getByPlaceholder('Full name').fill('Test User');
  await page.getByPlaceholder('Email').fill(email);

  // Wait for autosave (800ms debounce + ~200ms request)
  await page.waitForTimeout(1500);

  // Export PDF — expect a download to start.
  // Allow up to 60s: Puppeteer cold-start on first call can take 20-25s.
  const downloadPromise = page.waitForEvent('download', { timeout: 60_000 });
  await page.getByRole('button', { name: /Export PDF/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
});
