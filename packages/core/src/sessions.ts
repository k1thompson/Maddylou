export type SessionStatus = 'completed' | 'in_progress' | 'next' | 'upcoming' | 'cancelled';

export interface SessionTimes {
  id: string;
  startsAt: Date;
  endsAt: Date;
  cancelled?: boolean;
}

/**
 * Status is derived from the clock, never stored, so the schedule can't go stale.
 * Exactly one future (or in-progress) session per list is "next"/"in_progress".
 */
export function deriveStatuses<T extends SessionTimes>(sessions: T[], now: Date): (T & { status: SessionStatus })[] {
  const sorted = [...sessions].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  let nextAssigned = false;
  return sorted.map((s) => {
    let status: SessionStatus;
    if (s.cancelled) status = 'cancelled';
    else if (s.endsAt <= now) status = 'completed';
    else if (s.startsAt <= now) { status = 'in_progress'; nextAssigned = true; }
    else if (!nextAssigned) { status = 'next'; nextAssigned = true; }
    else status = 'upcoming';
    return { ...s, status };
  });
}

/** Court cost per attending player, rounded up to the cent. */
export function costPerPlayer(costTotalCents: number, attendingCount: number): number | null {
  if (attendingCount <= 0) return null;
  return Math.ceil(costTotalCents / attendingCount);
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
