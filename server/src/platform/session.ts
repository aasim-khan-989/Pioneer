import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import { config, isProduction } from './config.js';

/**
 * Cookie sessions without dependencies: the value is `<uuid>.<hmac>`; the HMAC
 * proves the server issued the id. The analytics session is anonymous by
 * design — a random UUID, never tied to personal data.
 */

function sign(value: string): string {
  return createHmac('sha256', config.sessionSecret).update(value).digest('base64url');
}

function pack(id: string): string {
  return `${id}.${sign(id)}`;
}

function unpack(raw: string | undefined): string | null {
  if (!raw) return null;
  const dot = raw.lastIndexOf('.');
  if (dot === -1) return null;
  const id = raw.slice(0, dot);
  const mac = Buffer.from(raw.slice(dot + 1));
  const expected = Buffer.from(sign(id));
  if (mac.length !== expected.length || !timingSafeEqual(mac, expected)) return null;
  return id;
}

function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) return decodeURIComponent(part.slice(eq + 1).trim());
  }
  return undefined;
}

function setCookie(res: Response, name: string, value: string, maxAgeDays: number): void {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.round(maxAgeDays * 24 * 3600)}`,
  ];
  if (isProduction) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearCookie(res: Response, name: string): void {
  const parts = [`${name}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isProduction) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

// ── Anonymous analytics session ───────────────────────────────────────────────

export const ANALYTICS_COOKIE = 'pioneer_sid';

export function readAnalyticsSession(req: Request): string | null {
  return unpack(readCookie(req, ANALYTICS_COOKIE));
}

export function startAnalyticsSession(res: Response): string {
  const id = randomUUID();
  setCookie(res, ANALYTICS_COOKIE, pack(id), config.analyticsSessionDays);
  return id;
}

export function refreshAnalyticsSession(res: Response, id: string): void {
  setCookie(res, ANALYTICS_COOKIE, pack(id), config.analyticsSessionDays);
}

// ── Admin session ─────────────────────────────────────────────────────────────

export const ADMIN_COOKIE = 'pioneer_admin';

export function readAdminSession(req: Request): string | null {
  return unpack(readCookie(req, ADMIN_COOKIE));
}

export function startAdminSession(res: Response, adminId: string): void {
  setCookie(res, ADMIN_COOKIE, pack(adminId), config.adminSessionDays);
}

export function endAdminSession(res: Response): void {
  clearCookie(res, ADMIN_COOKIE);
}
