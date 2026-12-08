/**
 * Expiry and snapshot time handling.
 *
 * Indian index options expire at 15:30 IST, which is 10:00 UTC.
 * Time to expiry is calendar days divided by 365, per the assignment rules.
 */

const MS_PER_YEAR = 365 * 24 * 60 * 60 * 1000;

/**
 * Converts an expiry date to the exact expiry instant: 15:30 IST.
 * Accepts `YYYY-MM-DD` (preferred) or any string/Date that `Date` can parse.
 */
export function expiryInstant(expiry: string | Date): Date {
  if (expiry instanceof Date) {
    if (Number.isNaN(expiry.getTime())) {
      throw new Error('Invalid expiry date');
    }
    return expiry;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(expiry.trim());
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    // 15:30 IST == 10:00 UTC
    return new Date(Date.UTC(year, month - 1, day, 10, 0, 0));
  }

  const parsed = new Date(expiry);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid expiry date: ${expiry}`);
  }
  return parsed;
}

/**
 * Years from the snapshot instant to 15:30 IST on the expiry date.
 * Throws when the snapshot is at or after expiry.
 */
export function yearsToExpiry(
  snapshotTime: string | Date,
  expiry: string | Date,
): number {
  const snapshot =
    snapshotTime instanceof Date ? snapshotTime : new Date(snapshotTime);
  if (Number.isNaN(snapshot.getTime())) {
    throw new Error(`Invalid snapshot time: ${String(snapshotTime)}`);
  }

  const expiryAt = expiryInstant(expiry);
  const ms = expiryAt.getTime() - snapshot.getTime();
  if (ms <= 0) {
    throw new Error(
      'Snapshot time must be before 15:30 IST on the expiry date',
    );
  }
  return ms / MS_PER_YEAR;
}

/** Calendar days from snapshot to expiry, for display. */
export function daysToExpiry(
  snapshotTime: string | Date,
  expiry: string | Date,
): number {
  return yearsToExpiry(snapshotTime, expiry) * 365;
}
