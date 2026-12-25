import { useSyncExternalStore } from 'react';
import type { AnalyticsEventType, AnalyticsMetaValue } from './api-types';

/**
 * Consent-based, first-party analytics.
 *
 * Nothing is sent until the visitor clicks "Allow" on the consent banner. We
 * record only the page path, a coarse device category and an anonymous session
 * cookie set by our own server — never fingerprints, IPs or third-party data.
 */

const CONSENT_KEY = 'pioneer.analytics.consent';

export type ConsentChoice = 'granted' | 'denied';

type Listener = () => void;
const listeners = new Set<Listener>();

function readConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

/** The visitor's stored choice, or null if they have not answered yet. */
export function getConsent(): ConsentChoice | null {
  return readConsent();
}

/** Stores the visitor's choice and notifies subscribers. */
export function setConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage can be unavailable (private mode); the choice still applies for
    // this page load through the subscribers below.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Reactive access to the consent state. */
export function useConsent(): ConsentChoice | null {
  return useSyncExternalStore(subscribe, readConsent, () => null);
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const hasSent = { value: false };

/**
 * Sends an event to our own API. Silently does nothing until consent is
 * granted, and never throws — analytics must not break the page.
 */
export function track(
  type: AnalyticsEventType,
  meta?: Record<string, AnalyticsMetaValue>,
  page: string = window.location.pathname,
): void {
  if (readConsent() !== 'granted') return;

  const body = JSON.stringify({
    type,
    page,
    // The external referrer is only meaningful for the first event of a visit.
    referrer: hasSent.value ? undefined : document.referrer || undefined,
    meta,
  });
  hasSent.value = true;

  const url = `${API_BASE}/api/analytics/events`;

  try {
    // sendBeacon survives page navigations; fall back to fetch otherwise.
    if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }))) {
      return;
    }
  } catch {
    // Fall through to fetch.
  }

  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    credentials: 'include',
    keepalive: true,
  }).catch(() => undefined);
}

/** Records a page view for the current path. */
export function trackPageView(path: string = window.location.pathname): void {
  track('page_view', undefined, path);
}
