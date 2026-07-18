import type { ReactNode } from 'react';
import type { SignalStatus } from '../design-system';
import type { ScenarioDefinition, ScenarioId } from './types';
import {
  CalendarIcon,
  MailIcon,
  PinIcon,
  PlaneIcon,
  HotelIcon,
  IdIcon,
  LeafIcon,
  BusIcon,
  CardIcon,
  ForkKnifeIcon,
  PhoneIcon,
  MessageIcon,
  WifiIcon,
  CloudIcon,
  ShieldIcon,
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
    modules: [
      { id: 'arrival_guide_pj', icon: <PlaneIcon />, title: 'Airport Arrival Guide', description: 'Immigration, baggage & customs at HND, tuned for an Indian passport.' },
      { id: 'suica_pj', icon: <CardIcon />, title: 'Digital Suica Setup', description: 'Provision a Suica card in Apple Wallet before boarding.' },
      { id: 'weather_pj', icon: <CloudIcon />, title: 'Weather Advisory', description: '7-day Tokyo forecast with packing recommendations.' },
      { id: 'veg_pj', icon: <ForkKnifeIcon />, title: 'Vegetarian Restaurant Guide', description: 'Verified vegetarian spots within 800m of your hotel.' },
    ],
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
    modules: [
      { id: 'rebooking_fd', icon: <PlaneIcon />, title: 'Rebooking Assistance', description: 'Amadeus-sourced alternative flights within your fare rules.' },
      { id: 'lounge_fd', icon: <ClockIcon />, title: 'Lounge Access Guide', description: 'Nearest lounge to Gate 22 covered by your card benefits.' },
      { id: 'weather_fd', icon: <CloudIcon />, title: 'Weather Advisory', description: 'Tokyo forecast unaffected — delay is departure-side only.' },
      { id: 'notify_fd', icon: <HotelIcon />, title: 'Notify Hotel of Late Arrival', description: 'Send your revised ETA and hold your Shinjuku check-in.' },
    ],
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
    modules: [
      { id: 'arrival_guide_l', icon: <PlaneIcon />, title: 'Airport Arrival Guide', description: 'Immigration, baggage & customs at HND, tuned for an Indian passport.' },
      { id: 'suica_l', icon: <CardIcon />, title: 'Digital Suica Setup', description: 'Activate your pre-provisioned Suica card before the limousine bus.' },
      { id: 'esim_l', icon: <WifiIcon />, title: 'SIM / eSIM Setup', description: 'Your eSIM plan switches on automatically now that you have landed.' },
      { id: 'etiquette_l', icon: <MessageIcon />, title: 'Japanese Etiquette', description: 'Business greetings, meishi exchange and dining norms.' },
    ],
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
    modules: [
      { id: 'transport_rh', icon: <BusIcon />, title: 'Transport From Airport', description: 'Fastest routes from Haneda to Shinjuku, compared by cost and time.' },
      { id: 'suica_rh', icon: <CardIcon />, title: 'Digital Suica Balance', description: 'Balance check before your ride — top up if under ¥500.' },
      { id: 'etiquette_rh', icon: <MessageIcon />, title: 'Japanese Etiquette', description: 'Business greetings, meishi exchange and dining norms.' },
      { id: 'esim_rh', icon: <WifiIcon />, title: 'SIM / eSIM Setup', description: 'Confirm your eSIM is active for turn-by-turn transit directions.' },
    ],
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
    modules: [
      { id: 'veg_ff', icon: <ForkKnifeIcon />, title: 'Vegetarian Restaurant Guide', description: 'Verified vegetarian spots within 800m of your hotel.' },
      { id: 'dining_ff', icon: <MessageIcon />, title: 'Japanese Dining Etiquette', description: 'Ordering, seating and payment norms for solo diners.' },
      { id: 'weather_ff', icon: <CloudIcon />, title: 'Weather Advisory', description: 'Light rain expected after 8pm — pack accordingly.' },
      { id: 'emergency_ff', icon: <PhoneIcon />, title: 'Emergency Contacts', description: 'Embassy, insurer, local police and hotel concierge, one tap.' },
    ],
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
    modules: [
      { id: 'emergency_e', icon: <PhoneIcon />, title: 'Emergency Contacts', description: 'Embassy, insurer, local police and hotel concierge, one tap.' },
      { id: 'insurance_e', icon: <ShieldIcon />, title: 'Insurance & Embassy', description: 'Your policy number and the nearest consulate, pre-filled.' },
      { id: 'rebooking_e', icon: <PlaneIcon />, title: 'Rebooking Assistance', description: 'Amadeus-sourced alternative return flights within fare rules.' },
      { id: 'concierge_e', icon: <HotelIcon />, title: 'Hotel Concierge', description: 'Notify your hotel of the disruption and extend your stay.' },
    ],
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
