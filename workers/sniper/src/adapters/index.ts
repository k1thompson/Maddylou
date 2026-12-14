import type { ClubAdapter } from './types.js';

/**
 * Club portal adapters. None are written yet, because each portal's pages and selectors have to be
 * recorded against your real account: run `npx playwright codegen <club booking url>`, sign in,
 * walk through one booking up to (not including) the final confirm, and paste the steps into an
 * adapter like the template below.
 */
const notImplemented = (clubId: string): ClubAdapter => ({
  clubId,
  async login() { throw new Error(`No portal adapter for ${clubId} yet; see workers/sniper/src/adapters/index.ts`); },
  async book() { return { booked: false, reason: 'adapter not implemented' }; },
});

export const ADAPTERS: Record<string, ClubAdapter> = {
  aytc: notImplemented('aytc'),
  boeing: notImplemented('boeing'),
  uw_nordstrom: notImplemented('uw_nordstrom'),
};

/* Template:
export const aytc: ClubAdapter = {
  clubId: 'aytc',
  async login(page, { username, password }) {
    await page.goto(process.env.CLUB_BOOKING_URL!);
    await page.getByLabel('Email').fill(username);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL(/dashboard/);
  },
  async book(page, target, { dryRun }) {
    await page.reload();                                   // pick up newly released slots
    // ...select date, time, courts...
    if (dryRun) return { booked: false, reason: 'dry run: stopped before confirm' };
    await page.getByRole('button', { name: 'Confirm' }).click();
    const code = await page.getByTestId('confirmation-number').textContent();
    return { booked: true, confirmationCode: code ?? undefined };
  },
};
*/
