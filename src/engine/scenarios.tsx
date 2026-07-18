import type { ReactNode } from 'react';
import type { SignalStatus } from '../design-system';
import type { ScenarioDefinition, ScenarioId } from './types';
import { listModulesForIntentSync } from '../services/contentstack';
import {
  CalendarIcon,
  MailIcon,
  PinIcon,
  PlaneIcon,
  HotelIcon,
  IdIcon,
  LeafIcon,
  ForkKnifeIcon,
  AlertIcon,
  ClockIcon,
} from '../icons';

/* ---------------------------------------------------------------------- */
/* Base signals — the raw, unprocessed facts. Scenario.signalOverrides    */
/* patches these; it never replaces the list wholesale.                   */
/* ---------------------------------------------------------------------- */

export interface SignalDef {
  id: string;
  icon: ReactNode;
  label: string;
  status: SignalStatus;
  detail: string;
}

export const SIGNALS: SignalDef[] = [
  { id: 'calendar', icon: <CalendarIcon />, label: 'Google Calendar', status: 'connected', detail: 'Tokyo AI Summit · Day 3' },
  { id: 'gmail', icon: <MailIcon />, label: 'Google Gmail', status: 'connected', detail: '2 booking confirmations' },
  { id: 'gps', icon: <PinIcon />, label: 'GPS', status: 'idle', detail: 'Bengaluru, IN' },
  { id: 'flight', icon: <PlaneIcon />, label: 'Amadeus · Flight', status: 'connected', detail: 'AI 3096 · Direct · scheduled' },
  { id: 'hotel', icon: <HotelIcon />, label: 'Amadeus · Hotel', status: 'connected', detail: 'Shinjuku, Tokyo' },
  { id: 'passport', icon: <IdIcon />, label: 'Passport', status: 'connected', detail: 'Verified · Indian' },
  { id: 'prefs', icon: <LeafIcon />, label: 'Preferences', status: 'connected', detail: 'Vegetarian · English' },
];

/* ---------------------------------------------------------------------- */
/* Six scenarios, in the exact order specified.                          */
/* ---------------------------------------------------------------------- */

export const STAGE_ORDER: ScenarioId[] = [
  'preparing_journey',
  'flight_delayed',
  'landing',
  'reach_hotel',
  'find_food',
  'emergency',
];

const BUSINESS_TRIP_RATIONALE =
  'Inferred from calendar event "Tokyo AI Summit" + return flight booking.';

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'preparing_journey',
    label: 'Preparing Journey',
    icon: <PlaneIcon size={13} />,
    toastMessage: 'New signal: flight booking confirmed, on time',
    toastTone: 'info',
    signalOverrides: [{ signalId: 'flight', status: 'connected', detail: 'AI 3096 · Direct · On time' }],
    mission: { label: 'Business Trip', rationale: BUSINESS_TRIP_RATIONALE, confidencePct: 98 },
    intent: { label: 'Preparing Journey', tags: ['Flight T-18h', 'First visit · Japan', 'Hotel unchecked'] },
    confidence: 96,
    query: {
      contentType: 'experience_module',
      locale: 'en-in',
      filters: { intent: 'preparing_journey', mission: 'business_trip', stage: 'pre_departure' },
    },
    modules: listModulesForIntentSync('preparing_journey'),
    reasoning: { note: 'Calendar event and flight booking together confirm an imminent international departure.' },
  },
  {
    id: 'flight_delayed',
    label: 'Flight Delayed',
    icon: <ClockIcon size={13} />,
    toastMessage: 'New signal: Amadeus flight status changed to Delayed',
    toastTone: 'warning',
    signalOverrides: [{ signalId: 'flight', status: 'new', detail: 'AI 3096 · Delayed +2h40m · Gate 22' }],
    mission: { label: 'Business Trip', rationale: BUSINESS_TRIP_RATIONALE, confidencePct: 97 },
    intent: { label: 'Flight Delayed', tags: ['Delay +2h40m', 'Gate 14 → 22', 'Lounge access available'] },
    confidence: 91,
    query: {
      contentType: 'experience_module',
      locale: 'en-in',
      filters: { intent: 'flight_delayed', mission: 'business_trip', delay_minutes: 160 },
    },
    modules: listModulesForIntentSync('flight_delayed'),
    reasoning: {
      note: 'Amadeus flight-status signal flipped from on-time to delayed — Mission re-evaluated and held; only Intent escalates.',
    },
  },
  {
    id: 'landing',
    label: 'Landing',
    icon: <PinIcon size={13} />,
    toastMessage: 'New signal: GPS — touchdown detected at HND',
    toastTone: 'info',
    signalOverrides: [
      { signalId: 'gps', status: 'live', detail: 'Haneda Airport (HND), Tokyo' },
      { signalId: 'flight', status: 'connected', detail: 'AI 3096 · Landed on schedule' },
    ],
    mission: { label: 'Business Trip', rationale: BUSINESS_TRIP_RATIONALE, confidencePct: 99 },
    intent: { label: 'Landing', tags: ['Touchdown · HND', 'Immigration next', 'eSIM pending'] },
    confidence: 95,
    query: {
      contentType: 'experience_module',
      locale: 'en-in',
      filters: { intent: 'landing', mission: 'business_trip', airport: 'HND' },
    },
    modules: listModulesForIntentSync('landing'),
    reasoning: { note: 'GPS coordinates entered the Haneda Airport geofence — flight signal confirms scheduled landing.' },
  },
  {
    id: 'reach_hotel',
    label: 'Reach Hotel',
    icon: <HotelIcon size={13} />,
    toastMessage: 'New signal: GPS — cleared immigration, heading to hotel',
    toastTone: 'info',
    signalOverrides: [{ signalId: 'gps', status: 'live', detail: 'En route · Shinjuku, Tokyo' }],
    mission: { label: 'Business Trip', rationale: BUSINESS_TRIP_RATIONALE, confidencePct: 98 },
    intent: { label: 'Reach Hotel', tags: ['Transit T-40min', 'Hotel unchecked', 'Suica active'] },
    confidence: 94,
    query: {
      contentType: 'experience_module',
      locale: 'en-in',
      filters: { intent: 'reach_hotel', mission: 'business_trip', transport_mode: 'transit' },
    },
    modules: listModulesForIntentSync('reach_hotel'),
    reasoning: { note: 'GPS trajectory after immigration points toward the booked Shinjuku hotel.' },
  },
  {
    id: 'find_food',
    label: 'Find Food',
    icon: <ForkKnifeIcon size={13} />,
    toastMessage: 'New signal: hotel check-in complete, local time is evening',
    toastTone: 'info',
    signalOverrides: [
      { signalId: 'gps', status: 'live', detail: 'Hotel · Shinjuku, Tokyo' },
      { signalId: 'prefs', status: 'live', detail: 'Vegetarian · evening meal window' },
    ],
    mission: { label: 'Business Trip', rationale: BUSINESS_TRIP_RATIONALE, confidencePct: 98 },
    intent: { label: 'Find Food', tags: ['Near Shinjuku hotel', 'Vegetarian diet', 'Evening'] },
    confidence: 92,
    query: {
      contentType: 'experience_module',
      locale: 'en-in',
      filters: { intent: 'find_food', mission: 'business_trip', diet: 'vegetarian', radius_m: 800 },
    },
    modules: listModulesForIntentSync('find_food'),
    reasoning: { note: 'Hotel check-in signal plus local evening hours raises dinner as the next likely need.' },
  },
  {
    id: 'emergency',
    label: 'Emergency',
    icon: <AlertIcon size={13} />,
    toastMessage: 'Critical signal: flight cancelled and GPS lost, simultaneously',
    toastTone: 'warning',
    signalOverrides: [
      { signalId: 'flight', status: 'new', detail: 'AI 3096 return leg cancelled' },
      { signalId: 'gps', status: 'new', detail: 'Signal lost · last seen Shinjuku' },
    ],
    mission: { label: 'Business Trip', rationale: BUSINESS_TRIP_RATIONALE, confidencePct: 95 },
    intent: { label: 'Emergency', tags: ['Return flight cancelled', 'Risk elevated', 'Support needed'] },
    confidence: 99,
    query: {
      contentType: 'experience_module',
      locale: 'en-in',
      filters: { intent: 'emergency', mission: 'business_trip', priority: 'critical' },
    },
    modules: listModulesForIntentSync('emergency'),
    reasoning: {
      note: 'Two independent signals changed at once — Mission was re-evaluated and confirmed stable; only Intent escalates to Emergency.',
    },
  },
];

export function scenarioById(id: ScenarioId): ScenarioDefinition {
  const found = SCENARIOS.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown scenario: ${id}`);
  return found;
}
