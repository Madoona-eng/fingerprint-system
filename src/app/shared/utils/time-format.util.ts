function parseTimeToSeconds(value: string | null | undefined): number | null {
  if (!value) return null;
  const trimmed = String(value).trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3] ?? '0');

  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    !Number.isFinite(seconds) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds > 59
  ) {
    return null;
  }

  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Adds a duration (graceTime, e.g. "00:30:00") to scheduleIn (e.g. "09:00:00")
 * for display as a clock deadline (e.g. "09:30").
 */
export function formatGraceDeadline(
  scheduleIn: string | null | undefined,
  graceTime: string | null | undefined,
): string {
  const inSeconds = parseTimeToSeconds(scheduleIn);
  const graceSeconds = parseTimeToSeconds(graceTime);

  if (inSeconds === null || graceSeconds === null) {
    return graceTime || '-';
  }

  const totalSeconds = ((inSeconds + graceSeconds) % 86400 + 86400) % 86400;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');

  if (seconds > 0) {
    const ss = String(seconds).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  return `${hh}:${mm}`;
}
