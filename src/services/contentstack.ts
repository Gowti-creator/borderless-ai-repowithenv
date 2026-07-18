import { createElement } from 'react';
import type { ReactNode } from 'react';
import {
  CompassIcon,
  MessageIcon,
  ForkKnifeIcon,
  PhoneIcon,
  ShieldIcon,
  AlertIcon,
  BusIcon,
  PlaneIcon,
  CardIcon,
  CloudIcon,
  ClockIcon,
  HotelIcon,
  WifiIcon,
} from '../icons';

/* ========================================================================
 * PUBLIC CONTRACT — do not change without also updating every caller
 * ------------------------------------------------------------------------
 * Three things leave this file and nothing else in the app is allowed to
 * change to accommodate them (per the "no UI, no business logic" brief):
 *
 *   fetchExperienceModules(query) -> Promise<ModuleSnapshot[]>
 *     called by engine/useScenarioEngine.ts on every scenario transition
 *
 *   listModulesForIntentSync(intent) -> ModuleSnapshot[]
 *     called synchronously by engine/scenarios.tsx at module-load time
 *     (a real network call can never be synchronous, so this path stays
 *     on the mock fixtures by necessity — see note further down)
 *
 *   ModuleSnapshot (type)
 *     re-exported by engine/types.ts, consumed by the design-system
 *     ExperienceModule component
 * ==================================================================== */

export interface ModuleSnapshot {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
  /** Optional — the ExperienceModule component already supports this
   *  (defaults to "Open module" if omitted), so populating it from real
   *  CMS content required no UI change. */
  ctaLabel?: string;
  /** Optional, not currently rendered anywhere — kept for debugging and
   *  for whatever future UI wants to show provenance across the seven
   *  content types. */
  contentType?: string;
}

export interface ContentstackQuery {
  contentType: string;
  locale: string;
  filters: Record<string, string | number>;
}

/* ========================================================================
 * CONTENT DELIVERY API — REAL RESPONSE SHAPE
 * ------------------------------------------------------------------------
 * Every Contentstack entry carries these system fields regardless of
 * content type. Custom fields vary per content type and per stack, so
 * they're modeled as an open index signature rather than a fixed schema —
 * this file has no way to know your exact field names, and the
 * normalizer below is written defensively to cope with that.
 * ==================================================================== */

export interface ContentstackSystemFields {
  uid: string;
  _version: number;
  locale: string;
  ACL: Record<string, unknown>;
  _in_progress: boolean;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  tags: string[];
  publish_details: {
    environment: string;
    locale: string;
    time: string;
    user: string;
  };
}

export interface RawContentstackEntry extends ContentstackSystemFields {
  title?: string;
  [key: string]: unknown;
}

/** The exact envelope the real CDA returns for an entries query. */
export interface ContentstackQueryResponse<T> {
  entries: T[];
}

/* ========================================================================
 * CONFIG — read from Vite env vars
 * ==================================================================== */

const API_KEY = import.meta.env.VITE_CONTENTSTACK_API_KEY;
const DELIVERY_TOKEN = import.meta.env.VITE_CONTENTSTACK_DELIVERY_TOKEN;
const ENVIRONMENT = import.meta.env.VITE_CONTENTSTACK_ENVIRONMENT;
const REGION = (import.meta.env.VITE_CONTENTSTACK_REGION ?? 'us').toLowerCase();

const REGION_HOSTS: Record<string, string> = {
  us: 'cdn.contentstack.io',
  na: 'cdn.contentstack.io',
  eu: 'eu-cdn.contentstack.com',
  'azure-na': 'azure-na-cdn.contentstack.com',
  'azure-eu': 'azure-eu-cdn.contentstack.com',
  'gcp-na': 'gcp-na-cdn.contentstack.com',
};

const HOST = REGION_HOSTS[REGION] ?? REGION_HOSTS.us;

function credentialsConfigured(): boolean {
  return Boolean(API_KEY && DELIVERY_TOKEN && ENVIRONMENT);
}

/* ========================================================================
 * THE SEVEN CONTENT TYPES
 * ------------------------------------------------------------------------
 * UIDs are the standard Contentstack snake_case derivation of the display
 * names given — if your stack's actual UIDs differ, this is the one
 * place to correct them. Icon + default CTA are client-side concerns
 * (Contentstack can't store a React component), used when an entry
 * doesn't provide its own.
 * ==================================================================== */

interface ContentTypeMeta {
  uid: string;
  label: string;
  icon: ReactNode;
  defaultCta: string;
}

const CONTENT_TYPES: ContentTypeMeta[] = [
  { uid: 'country_guide', label: 'Country Guide', icon: createElement(CompassIcon), defaultCta: 'View country guide' },
  { uid: 'cultural_guide', label: 'Cultural Guide', icon: createElement(MessageIcon), defaultCta: 'View cultural guide' },
  { uid: 'dietary_guide', label: 'Dietary Guide', icon: createElement(ForkKnifeIcon), defaultCta: 'View dietary guide' },
  { uid: 'emergency_card', label: 'Emergency Card', icon: createElement(PhoneIcon), defaultCta: 'View emergency card' },
  { uid: 'safety_advisory', label: 'Safety Advisory', icon: createElement(ShieldIcon), defaultCta: 'View safety advisory' },
  { uid: 'scam_alert', label: 'Scam Alert', icon: createElement(AlertIcon), defaultCta: 'View scam alert' },
  { uid: 'transport_guide', label: 'Transport Guide', icon: createElement(BusIcon), defaultCta: 'View transport guide' },
];

/** Cap the unified shelf at 8 — matches the App.tsx CATALOG_TOTAL
 *  constant exactly, so the existing "view all N" math never goes
 *  negative even though we can no longer touch App.tsx to check. */
const MAX_MODULES = 8;

/* ========================================================================
 * LIVE FETCH — one content type
 * ==================================================================== */

async function fetchContentTypeEntries(contentTypeUid: string, locale: string): Promise<RawContentstackEntry[]> {
  const url = new URL(`https://${HOST}/v3/content_types/${contentTypeUid}/entries`);
  url.searchParams.set('environment', ENVIRONMENT as string);
  if (locale) url.searchParams.set('locale', locale);

  const res = await fetch(url.toString(), {
    headers: {
      api_key: API_KEY as string,
      access_token: DELIVERY_TOKEN as string,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`Contentstack "${contentTypeUid}" responded ${res.status} ${res.statusText}`);
  }

  const data = (await res.json()) as ContentstackQueryResponse<RawContentstackEntry>;
  return data.entries ?? [];
}

/* ========================================================================
 * NORMALIZATION — every entry, from any of the seven content types,
 * becomes the same ModuleSnapshot shape.
 * ------------------------------------------------------------------------
 * Field names are guessed defensively (multiple candidates tried in
 * order) because this file has no way to introspect your stack's actual
 * schema. Verify these against your real content types and adjust the
 * candidate lists if a field isn't showing up as expected.
 * ==================================================================== */

function firstString(entry: RawContentstackEntry, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = entry[key];
    if (typeof value === 'string' && value.trim().length > 0) return value;
  }
  return undefined;
}

function firstNumber(entry: RawContentstackEntry, keys: string[]): number | undefined {
  for (const key of keys) {
    const value = entry[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return undefined;
}

function normalizeEntry(
  raw: RawContentstackEntry,
  meta: ContentTypeMeta,
): { module: ModuleSnapshot; priority?: number } {
  const title = firstString(raw, ['title', 'name', 'heading']) ?? meta.label;
  const description =
    firstString(raw, ['description', 'summary', 'overview', 'body', 'content']) ?? '';
  const ctaLabel = firstString(raw, ['cta', 'cta_label', 'button_label']) ?? meta.defaultCta;
  const priority = firstNumber(raw, ['priority', 'rank', 'order', 'weight']);

  return {
    module: {
      id: raw.uid,
      icon: meta.icon,
      title,
      description,
      ctaLabel,
      contentType: meta.uid,
    },
    priority,
  };
}

/* ========================================================================
 * LIVE PATH — query all seven content types in parallel, merge, sort
 * ==================================================================== */

async function queryAllContentTypesLive(locale: string): Promise<ModuleSnapshot[]> {
  const results = await Promise.allSettled(
    CONTENT_TYPES.map((meta) =>
      fetchContentTypeEntries(meta.uid, locale).then((entries) => ({ meta, entries })),
    ),
  );

  const normalized: { module: ModuleSnapshot; priority?: number }[] = [];

  results.forEach((result, i) => {
    const meta = CONTENT_TYPES[i];
    if (result.status === 'fulfilled') {
      result.value.entries.forEach((raw) => normalized.push(normalizeEntry(raw, meta)));
    } else {
      // One content type failing doesn't stop the others — log and move on.
      // eslint-disable-next-line no-console
      console.warn(`[contentstack] "${meta.uid}" failed, continuing with the rest:`, result.reason);
    }
  });

  // Sort by priority where the entry provides one (ascending — lower
  // number surfaces first, the common CMS convention). Entries without a
  // priority field keep their original fetch order, appended after every
  // prioritized entry rather than interleaved arbitrarily.
  const withPriority = normalized.filter((x) => x.priority !== undefined) as { module: ModuleSnapshot; priority: number }[];
  const withoutPriority = normalized.filter((x) => x.priority === undefined);
  withPriority.sort((a, b) => a.priority - b.priority);

  return [...withPriority, ...withoutPriority].map((x) => x.module).slice(0, MAX_MODULES);
}

/* ========================================================================
 * MOCK FALLBACK — unchanged from the previous mock adapter, used when
 * Contentstack is unreachable, unconfigured, or returns nothing.
 * ==================================================================== */

const MOCK_ENTRIES: { intent: string; module: ModuleSnapshot }[] = [
  { intent: 'preparing_journey', module: { id: 'blt1a4f7c2e9b6d1203', icon: createElement(PlaneIcon), title: 'Airport Arrival Guide', description: 'Immigration, baggage & customs at HND, tuned for an Indian passport.' } },
  { intent: 'preparing_journey', module: { id: 'blt2b5e8d3f0c7a2314', icon: createElement(CardIcon), title: 'Digital Suica Setup', description: 'Provision a Suica card in Apple Wallet before boarding.' } },
  { intent: 'preparing_journey', module: { id: 'blt3c6f9e4a1d8b3425', icon: createElement(CloudIcon), title: 'Weather Advisory', description: '7-day Tokyo forecast with packing recommendations.' } },
  { intent: 'preparing_journey', module: { id: 'blt4d7a0f5b2e9c4536', icon: createElement(ForkKnifeIcon), title: 'Vegetarian Restaurant Guide', description: 'Verified vegetarian spots within 800m of your hotel.' } },

  { intent: 'flight_delayed', module: { id: 'blt5e8b1a6c3f0d5647', icon: createElement(PlaneIcon), title: 'Rebooking Assistance', description: 'Amadeus-sourced alternative flights within your fare rules.' } },
  { intent: 'flight_delayed', module: { id: 'blt6f9c2b7d4a1e6758', icon: createElement(ClockIcon), title: 'Lounge Access Guide', description: 'Nearest lounge to Gate 22 covered by your card benefits.' } },
  { intent: 'flight_delayed', module: { id: 'blt70ad3c8e5b2f7869', icon: createElement(CloudIcon), title: 'Weather Advisory', description: 'Tokyo forecast unaffected — delay is departure-side only.' } },
  { intent: 'flight_delayed', module: { id: 'blt81be4d9f6c3a897a', icon: createElement(HotelIcon), title: 'Notify Hotel of Late Arrival', description: 'Send your revised ETA and hold your Shinjuku check-in.' } },

  { intent: 'landing', module: { id: 'blt92cf5e0a7d4b908b', icon: createElement(PlaneIcon), title: 'Airport Arrival Guide', description: 'Immigration, baggage & customs at HND, tuned for an Indian passport.' } },
  { intent: 'landing', module: { id: 'bltA3d06f1b8e5c019c', icon: createElement(CardIcon), title: 'Digital Suica Setup', description: 'Activate your pre-provisioned Suica card before the limousine bus.' } },
  { intent: 'landing', module: { id: 'bltB4e17a2c9f6d120d', icon: createElement(WifiIcon), title: 'SIM / eSIM Setup', description: 'Your eSIM plan switches on automatically now that you have landed.' } },
  { intent: 'landing', module: { id: 'bltC5f28b3d0a7e231e', icon: createElement(MessageIcon), title: 'Japanese Etiquette', description: 'Business greetings, meishi exchange and dining norms.' } },

  { intent: 'reach_hotel', module: { id: 'bltD6039c4e1b8f342f', icon: createElement(BusIcon), title: 'Transport From Airport', description: 'Fastest routes from Haneda to Shinjuku, compared by cost and time.' } },
  { intent: 'reach_hotel', module: { id: 'bltE714ad5f2c903540', icon: createElement(CardIcon), title: 'Digital Suica Balance', description: 'Balance check before your ride — top up if under ¥500.' } },
  { intent: 'reach_hotel', module: { id: 'bltF825be607da04651', icon: createElement(MessageIcon), title: 'Japanese Etiquette', description: 'Business greetings, meishi exchange and dining norms.' } },
  { intent: 'reach_hotel', module: { id: 'blt09361cf718eb5762', icon: createElement(WifiIcon), title: 'SIM / eSIM Setup', description: 'Confirm your eSIM is active for turn-by-turn transit directions.' } },

  { intent: 'find_food', module: { id: 'blt1a472d082fc06873', icon: createElement(ForkKnifeIcon), title: 'Vegetarian Restaurant Guide', description: 'Verified vegetarian spots within 800m of your hotel.' } },
  { intent: 'find_food', module: { id: 'blt2b583e193ad17984', icon: createElement(MessageIcon), title: 'Japanese Dining Etiquette', description: 'Ordering, seating and payment norms for solo diners.' } },
  { intent: 'find_food', module: { id: 'blt3c694f2a4be28a95', icon: createElement(CloudIcon), title: 'Weather Advisory', description: 'Light rain expected after 8pm — pack accordingly.' } },
  { intent: 'find_food', module: { id: 'blt4d7a503b5cf39ba6', icon: createElement(PhoneIcon), title: 'Emergency Contacts', description: 'Embassy, insurer, local police and hotel concierge, one tap.' } },

  { intent: 'emergency', module: { id: 'blt5e8b614c6da4acb7', icon: createElement(PhoneIcon), title: 'Emergency Contacts', description: 'Embassy, insurer, local police and hotel concierge, one tap.' } },
  { intent: 'emergency', module: { id: 'blt6f9c725d7eb5bdc8', icon: createElement(ShieldIcon), title: 'Insurance & Embassy', description: 'Your policy number and the nearest consulate, pre-filled.' } },
  { intent: 'emergency', module: { id: 'blt70ad836e8fc6ced9', icon: createElement(PlaneIcon), title: 'Rebooking Assistance', description: 'Amadeus-sourced alternative return flights within fare rules.' } },
  { intent: 'emergency', module: { id: 'blt81be947f90d7dea0', icon: createElement(HotelIcon), title: 'Hotel Concierge', description: 'Notify your hotel of the disruption and extend your stay.' } },
];

const MOCK_NETWORK_LATENCY_MS = 90;

function fetchMockModules(query: ContentstackQuery): Promise<ModuleSnapshot[]> {
  const wantedIntent = query.filters.intent;
  const matches = MOCK_ENTRIES.filter((e) => e.intent === wantedIntent).map((e) => e.module);
  return new Promise((resolve) => setTimeout(() => resolve(matches), MOCK_NETWORK_LATENCY_MS));
}

/* ========================================================================
 * APP-FACING ADAPTER
 * ==================================================================== */

/**
 * Live path: queries all seven Contentstack content types in parallel,
 * normalizes every entry into ModuleSnapshot, sorts by priority, and
 * returns the unified shelf. Falls back to the mock fixtures if
 * credentials are missing, every content type fails, or the live query
 * returns nothing.
 *
 * `query.filters.intent` (e.g. "preparing_journey") is only used by the
 * mock fallback — the real seven content types aren't modeled around
 * this app's intent taxonomy, so the live path intentionally returns one
 * unified shelf regardless of which scenario triggered the call. That's
 * the point of the architecture: UI, Signals, Mission, and Intent still
 * work exactly as before; only what shows up in the Experience Shelf
 * changes from "4 modules picked for this intent" to "the best of what's
 * actually published in Contentstack right now."
 */
export async function fetchExperienceModules(query: ContentstackQuery): Promise<ModuleSnapshot[]> {
  if (credentialsConfigured()) {
    try {
      const modules = await queryAllContentTypesLive(query.locale || 'en-us');
      if (modules.length > 0) {
        return modules;
      }
      // eslint-disable-next-line no-console
      console.warn('[contentstack] Live query returned no entries across all seven content types — falling back to mock data.');
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('[contentstack] Live query failed entirely — falling back to mock data.', err);
    }
  }
  return fetchMockModules(query);
}

/**
 * A real network call can't be synchronous, but `engine/scenarios.tsx`
 * calls this at module-load time to seed static scenario metadata (the
 * "view full catalog" drawer) — that call site is business logic and is
 * off-limits to change. This intentionally stays on the mock fixtures;
 * it's the one code path that structurally cannot go live without an
 * engine change.
 */
export function listModulesForIntentSync(intent: string): ModuleSnapshot[] {
  return MOCK_ENTRIES.filter((e) => e.intent === intent).map((e) => e.module);
}
