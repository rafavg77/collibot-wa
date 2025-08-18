import { audit } from './logger';

// In-memory store for failed attempts and blocks. Replace with DB if needed.
const failedAttempts = new Map<string, { count: number; firstAt: number }>();
const blocked = new Map<string, number>(); // phone -> unblockAt (epoch ms)

export const isBlocked = (phone: string): boolean => {
  const until = blocked.get(phone);
  if (!until) return false;
  if (Date.now() > until) {
    blocked.delete(phone);
    return false;
  }
  return true;
};

export const getRemainingMs = (phone: string): number => {
  const until = blocked.get(phone);
  if (!until) return 0;
  const rem = until - Date.now();
  return rem > 0 ? rem : 0;
};

export const registerFailed = (
  phone: string,
  maxFailed: number,
  blockHours: number
): { blocked: boolean; remaining: number; until?: number } => {
  const now = Date.now();
  const rec = failedAttempts.get(phone) || { count: 0, firstAt: now };
  rec.count += 1;
  failedAttempts.set(phone, rec);

  audit('access_failed_attempt', { phone, count: rec.count });

  if (rec.count >= maxFailed) {
    const until = now + blockHours * 60 * 60 * 1000;
    blocked.set(phone, until);
    failedAttempts.delete(phone);
    audit('access_blocked', { phone, until });
    return { blocked: true, remaining: 0, until };
  }
  return { blocked: false, remaining: Math.max(0, maxFailed - rec.count) };
};

export const resetAttempts = (phone: string) => {
  failedAttempts.delete(phone);
};

export const listBlocked = (): Array<{ phone: string; until: number }> => {
  const now = Date.now();
  const entries: Array<{ phone: string; until: number }> = [];
  for (const [phone, until] of blocked.entries()) {
    if (until > now) entries.push({ phone, until });
    else blocked.delete(phone);
  }
  return entries.sort((a, b) => a.until - b.until);
};

export const addBlock = (phone: string, hours: number): number => {
  const until = Date.now() + hours * 60 * 60 * 1000;
  blocked.set(phone, until);
  failedAttempts.delete(phone);
  audit('access_blocked_manual', { phone, until });
  return until;
};

export const removeBlock = (phone: string): boolean => {
  const existed = blocked.delete(phone);
  audit('access_unblocked_manual', { phone, existed });
  return existed;
};

export const formatRemaining = (ms: number): string => {
  const totalSec = Math.ceil(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const parts = [] as string[];
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  if (s || parts.length === 0) parts.push(`${s}s`);
  return parts.join(' ');
};
