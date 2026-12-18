export type DayHours = { open: string; close: string; breakStart?: string; breakEnd?: string } | { closed: true };
export type WeeklyHours = { version: 1; timezone: "Asia/Seoul"; days: Record<string, DayHours> };
const DAY = 86_400_000;
const OFFSET = 9 * 3_600_000;
const keys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const minute = (s: string) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const time = (v: unknown): v is string => typeof v === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/.test(v);

export function parseWeeklyHours(value: unknown): WeeklyHours | null {
  if (!value || typeof value !== "object") return null;
  const v = value as WeeklyHours;
  if (v.version !== 1 || v.timezone !== "Asia/Seoul" || !v.days) return null;
  for (const key of keys) {
    const d = v.days[key];
    if (!d || typeof d !== "object") return null;
    if ("closed" in d && d.closed === true) continue;
    if (!("open" in d) || !time(d.open) || !time(d.close) || d.open === "24:00" || d.open === d.close) return null;
    if (Boolean(d.breakStart) !== Boolean(d.breakEnd)) return null;
    if (d.breakStart && d.breakEnd) {
      if (!time(d.breakStart) || !time(d.breakEnd)) return null;
      const start = minute(d.open), end = minute(d.close) + (minute(d.close) <= start ? 1440 : 0);
      const bs = minute(d.breakStart) + (minute(d.breakStart) < start ? 1440 : 0);
      const be = minute(d.breakEnd) + (minute(d.breakEnd) <= minute(d.breakStart) ? 1440 : 0) + (minute(d.breakStart) < start ? 1440 : 0);
      if (bs < start || bs >= end || be <= bs || be > end) return null;
    }
  }
  return v;
}

export function resolveWeeklyHours(value: unknown, now: Date) {
  const schedule = parseWeeklyHours(value);
  if (!schedule || !Number.isFinite(now.getTime())) return null;
  const midnight = Math.floor((now.getTime() + OFFSET) / DAY) * DAY - OFFSET;
  const boundaries: number[] = [];
  let status: "open" | "break_time" | "closed_for_day" | "regular_closed" = "closed_for_day";
  const today = schedule.days[keys[new Date(midnight + OFFSET).getUTCDay()]];
  if ("closed" in today) status = "regular_closed";
  // Yesterday's overnight operation remains valid after midnight on a day off.
  for (let delta = -1; delta <= 7; delta++) {
    const base = midnight + delta * DAY;
    const d = schedule.days[keys[new Date(base + OFFSET).getUTCDay()]];
    boundaries.push(base);
    if ("closed" in d) continue;
    const start = base + minute(d.open) * 60_000;
    const end = base + (minute(d.close) + (minute(d.close) <= minute(d.open) ? 1440 : 0)) * 60_000;
    boundaries.push(start, end);
    let inBreak = false;
    if (d.breakStart && d.breakEnd) {
      const bs = base + (minute(d.breakStart) + (minute(d.breakStart) < minute(d.open) ? 1440 : 0)) * 60_000;
      const be = bs + ((minute(d.breakEnd) - minute(d.breakStart) + 1440) % 1440) * 60_000;
      boundaries.push(bs, be);
      inBreak = now.getTime() >= bs && now.getTime() < be;
    }
    if (now.getTime() >= start && now.getTime() < end) status = inBreak ? "break_time" : "open";
  }
  return { value: status, expiresAt: new Date(Math.min(...boundaries.filter(t => t > now.getTime()))) };
}

/** Parses only explicitly displayed regular weekly hours, never reviews or live badges. */
export function parseNaverRegularHours(text: string): WeeklyHours | null {
  if (/매달|매월|번째|공휴일|명절|성탄절|임시|격주/.test(text)) return null;
  text = text.replace(/다음 날\s*/g, "");
  if (/매일\s/.test(text)) {
    const daily = text.slice(text.indexOf("매일") + 2).split(/접기/)[0];
    if (/[월화수목금토일]요일|휴무|휴일/.test(daily)) return null;
    return parseNaverRegularHours(["일","월","화","수","목","금","토"].map(day => `${day} ${daily}`).join(" "));
  }
  const dayNames: Record<string, string> = { 일: "sun", 월: "mon", 화: "tue", 수: "wed", 목: "thu", 금: "fri", 토: "sat" };
  const matches = [...text.matchAll(/(?:^|\s)([일월화수목금토])(?:\(\d+\/\d+\))?\s+(?=\d{2}:\d{2}|24시간|정기휴무)/g)];
  if (matches.length !== 7) return null;
  const days: Record<string, DayHours> = {};
  for (let i = 0; i < matches.length; i++) {
    const key = dayNames[matches[i][1]];
    if (days[key]) return null;
    const part = text.slice(matches[i].index! + matches[i][0].length, matches[i + 1]?.index);
    if (/정기휴무/.test(part)) { days[key] = {closed:true}; continue; }
    if (/24시간 영업/.test(part)) { days[key] = {open:"00:00",close:"24:00"}; continue; }
    const ranges = [...part.matchAll(/(\d{2}:\d{2})\s*[-~–]\s*(\d{2}:\d{2})/g)];
    if (!ranges.length || ranges.length > 2 || /휴무|휴일/.test(part)) return null;
    const d: Exclude<DayHours, {closed:true}> = {open:ranges[0][1],close:ranges[0][2]};
    if (ranges.length === 2) {
      if (!/브레이크타임/.test(part)) return null;
      d.breakStart = ranges[1][1]; d.breakEnd = ranges[1][2];
    }
    days[key] = d;
  }
  return parseWeeklyHours({version:1,timezone:"Asia/Seoul",days});
}
