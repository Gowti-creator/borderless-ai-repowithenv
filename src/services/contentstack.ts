import { createElement } from 'react';
import type { ReactNode } from 'react';
import {
  PlaneIcon,
  CardIcon,
  CloudIcon,
  ForkKnifeIcon,
  ClockIcon,
  HotelIcon,
  WifiIcon,
  ShieldIcon,
  MessageIcon,
  PhoneIcon,
  BusIcon,
} from '../icons';

/* ========================================================================
 * CONTENT DELIVERY API — RESPONSE SHAPE
 * ------------------------------------------------------------------------
 * These types match Contentstack's real CDA entry schema. Every entry
 * returned by `GET /v3/content_types/{content_type_uid}/entries` carries
 * these system fields alongside whatever custom fields the content type
 * defines — this file's `ExperienceModuleEntry` mirrors that exactly,
 * so a real fetch() response could be substituted with zero shape drift.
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

/** The "experience_module" content type schema: system fields + custom fields. */
export interface ExperienceModuleEntry extends ContentstackSystemFields {
  title: string;
  description: string;
  /** Contentstack can't store a React component — only a reference string.
   *  The client-side icon map below is the same lookup a real integration
   *  would need. */
  icon_key: string;
  /** Custom reference field this content type is queried by. */
  intent: string;
  cta_label: string;
}

/** The exact envelope the real CDA returns for an entries query. */
export interface ContentstackQueryResponse<T> {
  entries: T[];
}

export interface ContentstackQuery {
  contentType: string;
  locale: string;
  filters: Record<string, string | number>;
}

/* ========================================================================
 * MOCK FIXTURES
 * ------------------------------------------------------------------------
 * Stands in for Contentstack's stack content. This is the ONLY place in
 * the app that owns experience-module copy — the engine no longer embeds
 * any module data of its own; it only asks this adapter for it.
 * ==================================================================== */

const NOW = '2026-07-18T04:00:00.000Z';
const ENV = 'blt6bf1f6a5f8d0e4b6';
const AUTHOR = 'blt2eaeb31e5b381908';

function systemFields(uid: string): ContentstackSystemFields {
  return {
    uid,
    _version: 1,
    locale: 'en-in',
    ACL: {},
    _in_progress: false,
    created_at: NOW,
    created_by: AUTHOR,
    updated_at: NOW,
    updated_by: AUTHOR,
    tags: [],
    publish_details: { environment: ENV, locale: 'en-in', time: NOW, user: AUTHOR },
  };
}

function entry(
  uid: string,
  intent: string,
  title: string,
  description: string,
  icon_key: string,
  cta_label = 'Open module',
): ExperienceModuleEntry {
  return { ...systemFields(uid), title, description, icon_key, intent, cta_label };
}

const EXPERIENCE_MODULE_ENTRIES: ExperienceModuleEntry[] = [
  // preparing_journey
  entry('blt1a4f7c2e9b6d1203', 'preparing_journey', 'Airport Arrival Guide', 'Immigration, baggage & customs at HND, tuned for an Indian passport.', 'plane'),
  entry('blt2b5e8d3f0c7a2314', 'preparing_journey', 'Digital Suica Setup', 'Provision a Suica card in Apple Wallet before boarding.', 'card'),
  entry('blt3c6f9e4a1d8b3425', 'preparing_journey', 'Weather Advisory', '7-day Tokyo forecast with packing recommendations.', 'cloud'),
  entry('blt4d7a0f5b2e9c4536', 'preparing_journey', 'Vegetarian Restaurant Guide', 'Verified vegetarian spots within 800m of your hotel.', 'fork'),

  // flight_delayed
  entry('blt5e8b1a6c3f0d5647', 'flight_delayed', 'Rebooking Assistance', 'Amadeus-sourced alternative flights within your fare rules.', 'plane'),
  entry('blt6f9c2b7d4a1e6758', 'flight_delayed', 'Lounge Access Guide', 'Nearest lounge to Gate 22 covered by your card benefits.', 'clock'),
  entry('blt70ad3c8e5b2f7869', 'flight_delayed', 'Weather Advisory', 'Tokyo forecast unaffected — delay is departure-side only.', 'cloud'),
  entry('blt81be4d9f6c3a897a', 'flight_delayed', 'Notify Hotel of Late Arrival', 'Send your revised ETA and hold your Shinjuku check-in.', 'hotel'),

  // landing
  entry('blt92cf5e0a7d4b908b', 'landing', 'Airport Arrival Guide', 'Immigration, baggage & customs at HND, tuned for an Indian passport.', 'plane'),
  entry('bltA3d06f1b8e5c019c', 'landing', 'Digital Suica Setup', 'Activate your pre-provisioned Suica card before the limousine bus.', 'card'),
  entry('bltB4e17a2c9f6d120d', 'landing', 'SIM / eSIM Setup', 'Your eSIM plan switches on automatically now that you have landed.', 'wifi'),
  entry('bltC5f28b3d0a7e231e', 'landing', 'Japanese Etiquette', 'Business greetings, meishi exchange and dining norms.', 'message'),

  // reach_hotel
  entry('bltD6039c4e1b8f342f', 'reach_hotel', 'Transport From Airport', 'Fastest routes from Haneda to Shinjuku, compared by cost and time.', 'bus'),
  entry('bltE714ad5f2c903540', 'reach_hotel', 'Digital Suica Balance', 'Balance check before your ride — top up if under ¥500.', 'card'),
  entry('bltF825be607da04651', 'reach_hotel', 'Japanese Etiquette', 'Business greetings, meishi exchange and dining norms.', 'message'),
  entry('blt09361cf718eb5762', 'reach_hotel', 'SIM / eSIM Setup', 'Confirm your eSIM is active for turn-by-turn transit directions.', 'wifi'),

  // find_food
  entry('blt1a472d082fc06873', 'find_food', 'Vegetarian Restaurant Guide', 'Verified vegetarian spots within 800m of your hotel.', 'fork'),
  entry('blt2b583e193ad17984', 'find_food', 'Japanese Dining Etiquette', 'Ordering, seating and payment norms for solo diners.', 'message'),
  entry('blt3c694f2a4be28a95', 'find_food', 'Weather Advisory', 'Light rain expected after 8pm — pack accordingly.', 'cloud'),
  entry('blt4d7a503b5cf39ba6', 'find_food', 'Emergency Contacts', 'Embassy, insurer, local police and hotel concierge, one tap.', 'phone'),

  // emergency
  entry('blt5e8b614c6da4acb7', 'emergency', 'Emergency Contacts', 'Embassy, insurer, local police and hotel concierge, one tap.', 'phone'),
  entry('blt6f9c725d7eb5bdc8', 'emergency', 'Insurance & Embassy', 'Your policy number and the nearest consulate, pre-filled.', 'shield'),
  entry('blt70ad836e8fc6ced9', 'emergency', 'Rebooking Assistance', 'Amadeus-sourced alternative return flights within fare rules.', 'plane'),
  entry('blt81be947f90d7dea0', 'emergency', 'Hotel Concierge', 'Notify your hotel of the disruption and extend your stay.', 'hotel'),
];

/** icon_key -> rendered icon. Same mapping a real integration needs, since
 *  Contentstack entries only ever carry the string reference. */
const ICON_MAP: Record<string, ReactNode> = {
  plane: createElement(PlaneIcon),
  card: createElement(CardIcon),
  cloud: createElement(CloudIcon),
  fork: createElement(ForkKnifeIcon),
  clock: createElement(ClockIcon),
  hotel: createElement(HotelIcon),
  wifi: createElement(WifiIcon),
  shield: createElement(ShieldIcon),
  message: createElement(MessageIcon),
  phone: createElement(PhoneIcon),
  bus: createElement(BusIcon),
};

const NETWORK_LATENCY_MS = 90;

function simulateNetwork<T>(payload: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(payload), NETWORK_LATENCY_MS));
}

/**
 * Simulates a Contentstack Content Delivery API call — the JS SDK
 * equivalent would be:
 *
 *   stack.contentType(query.contentType)
 *     .entries()
 *     .query({ locale: query.locale, intent: query.filters.intent })
 *     .find()
 *
 * Returns the exact envelope the real CDA returns: `{ entries: [...] }`.
 * To point this at the real API, replace the body with a `fetch()` to
 * `https://cdn.contentstack.io/v3/content_types/{contentType}/entries`
 * — the return type doesn't change, so nothing downstream has to.
 */
export async function queryEntries(
  query: ContentstackQuery,
): Promise<ContentstackQueryResponse<ExperienceModuleEntry>> {
  const wantedIntent = query.filters.intent;
  const matches = EXPERIENCE_MODULE_ENTRIES.filter((e) => e.intent === wantedIntent);
  return simulateNetwork({ entries: matches });
}

/* ========================================================================
 * APP-FACING ADAPTER
 * ------------------------------------------------------------------------
 * Everything below this line is the stable contract the rest of the app
 * depends on. The engine calls `fetchExperienceModules` and gets back its
 * own domain shape — it has no idea, and no way to tell, whether the
 * entries above came from this mock or a real network round trip.
 * ==================================================================== */

export interface ModuleSnapshot {
  id: string;
  icon: ReactNode;
  title: string;
  description: string;
}

function toModuleSnapshot(entry: ExperienceModuleEntry): ModuleSnapshot {
  return {
    id: entry.uid,
    icon: ICON_MAP[entry.icon_key] ?? createElement(PlaneIcon),
    title: entry.title,
    description: entry.description,
  };
}

/** The live path: async, latency-simulated, used by every scenario
 *  transition. This is what the Orchestration overlay's "Fetching
 *  trusted modules" step is actually waiting on. */
export async function fetchExperienceModules(query: ContentstackQuery): Promise<ModuleSnapshot[]> {
  const response = await queryEntries(query);
  return response.entries.map(toModuleSnapshot);
}

/** A synchronous read of the same fixtures, used only to seed static
 *  scenario metadata (e.g. the "view full catalog" list) where the
 *  existing UI expects a plain array rather than a promise. Same source
 *  of truth as `fetchExperienceModules` — just without the network
 *  simulation, the way a warmed cache wouldn't re-hit the network either. */
export function listModulesForIntentSync(intent: string): ModuleSnapshot[] {
  return EXPERIENCE_MODULE_ENTRIES.filter((e) => e.intent === intent).map(toModuleSnapshot);
}
