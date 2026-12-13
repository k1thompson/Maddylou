import type { Page } from 'playwright';

export interface BookingTarget {
  playDate: string;      // YYYY-MM-DD
  startTime: string;     // HH:MM
  endTime: string;       // HH:MM
  courtsWanted: number;
}

export interface BookingResult {
  booked: boolean;
  courts?: string[];
  confirmationCode?: string;
  /** Human-readable reason when not booked (e.g. "no courts free at 17:30"). */
  reason?: string;
}

/** One per club portal. Keep selectors here, not in the runner. */
export interface ClubAdapter {
  clubId: string;
  /** Sign in before the release time so the drop itself is a single fast action. */
  login(page: Page, creds: { username: string; password: string }): Promise<void>;
  /** Pick the slot and fill the form. Must not submit the final confirmation when dryRun is true. */
  book(page: Page, target: BookingTarget, opts: { dryRun: boolean }): Promise<BookingResult>;
}
