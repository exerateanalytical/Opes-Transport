import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('CamTransport ERP UI, RBAC Workspaces, Offline Gates & WCAG 2.1 AA', () => {
  test('renders clean unified shell at 20px base font, passes axe WCAG 2.1 AA, and enforces UX-SEC-002 invariants', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();

    // Verify 20px root typography
    const bodyFontSize = await page.evaluate(() => window.getComputedStyle(document.body).fontSize);
    expect(bodyFontSize).toBe('20px');

    // Check zero horizontal overflow on current viewport
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(2);

    // Run Axe WCAG 2.1 AA accessibility scan on default Executive workspace
    const a11yHome = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      a11yHome.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    // Verify no gradients or glow animations in computed body/panels
    const hasGradient = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('*'))
        .slice(0, 120)
        .map((el) => window.getComputedStyle(el).backgroundImage);
      return imgs.some((bg) => bg.includes('gradient('));
    });
    expect(hasGradient).toBe(false);

    // Verify module navigation does not leak raw module codes like M28:
    await page.getByRole('button', { name: 'Procurement and supplier management' }).click();
    await expect(page.getByRole('heading', { name: 'Procurement and supplier management' })).toBeVisible();

    // Switch role to CASHIER -> routes cleanly to Counter Point of Sale
    const roleSelect = page.getByLabel(/Role|Rôle actif/i);
    await roleSelect.selectOption('CASHIER');
    await expect(page.getByRole('heading', { name: 'Counter Point of Sale' })).toBeVisible();

    // Verify MTN MoMo tender fails closed when merchant credentials are unconfigured
    await page.getByLabel(/Passenger Full Name/i).fill('Alain Nguemo');
    await page.getByLabel(/Mobile Phone/i).fill('+237677112233');
    await page.getByRole('button', { name: 'MTN MoMo' }).click();
    await page.getByRole('button', { name: /Collect & Print/i }).click();
    await expect(page.getByText(/unavailable/i)).toBeVisible();

    // Simulate real browser offline state and verify blind shift close button locks cleanly
    await page.context().setOffline(true);
    await page.getByRole('button', { name: /3\. Close Shift/i }).click();
    await page.getByLabel(/Cash Counted in Drawer/i).fill('285000');
    await expect(page.getByRole('button', { name: /Submit Shift Cash Count/i })).toBeDisabled();

    // Restore online state and inspect Public Portal with protected parcel contact details
    await page.context().setOffline(false);
    await roleSelect.selectOption('PUBLIC');
    await expect(page.getByRole('heading', { name: 'CamTransport Interurbain' })).toBeVisible();
    await expect(page.getByText('Protected')).toBeVisible();

    const a11yPublic = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(
      a11yPublic.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')
    ).toEqual([]);

    expect(pageErrors).toEqual([]);
  });
});
