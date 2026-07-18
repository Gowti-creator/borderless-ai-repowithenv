# Borderless AI — Application Shell + Scenario Engine

Assembled from the 15 design-system primitives, driven by a dedicated
**Scenario Engine**. No API calls — everything in `src/engine/scenarios.tsx`
is static. Verified with `tsc --noEmit` and a production `vite build`
(both clean).

## Run it

```bash
npm install
npm run dev
```

## The AI Orchestration overlay — the primary demo moment

`src/components/OrchestrationOverlay.tsx` is a floating panel (no full-screen
backdrop, so the real dashboard stays visible and updates in sync behind
it) that appears automatically on every `engine.transition()` and narrates
exactly six steps, animated, in ~3 seconds:

1. New signal received
2. Mission verified
3. Intent updated
4. Generating Contentstack query — **types out live**, char by char
5. Fetching trusted modules — **slides in only after the query finishes typing**
6. Experience updated

It isn't a separate fake animation — it reads directly from the same
`useScenarioEngine()` state as the rest of the dashboard (`activeSpineTarget`,
`query`, `queryState`, `modules`), so the narration and the real UI are
provably showing the same thing at the same time. The cascade plan in
`engine/plan.ts` was retimed for this: `shelf` (step 5) now starts at
1950ms, exactly when `query` (step 4, 1150ms + 800ms) ends — verified
against actual rendered query-string lengths (up to 195 chars) at the
typewriter's 4ms/char speed, so no scenario's query gets cut off mid-type.

Total sequence: ~3050ms, then the overlay fades out on its own.

## The Scenario Engine (`src/engine/`)

Three files, separated by responsibility:

- **`types.ts`** — the contract. Every scenario must define all seven
  dimensions: `signalOverrides`, `mission`, `intent`, `confidence`,
  `query`, `modules`, `reasoning`.
- **`plan.ts`** — `buildCascadePlan()`. A pure function, no React, no
  timers — just the deterministic beat schedule (delay + duration per
  dimension) in the exact order: **Signals → Mission → Intent →
  Contentstack Query → Experience Shelf → Reasoning → Confidence**.
- **`useScenarioEngine.ts`** — the only place a real `setTimeout` runs.
  Reads the plan, applies each beat as its own independently-tracked React
  state slice, and returns a flat result object the UI reads with zero
  branching on scenario id.
- **`scenarios.tsx`** — the six scenario definitions (the entire "backend"
  for this demo): **Preparing Journey, Flight Delayed, Landing, Reach
  Hotel, Find Food, Emergency**.

## Every scenario really does change all seven dimensions

| Dimension | What changes | Where it's visible |
|---|---|---|
| Signals | `signalOverrides` patch specific chips' status/detail — cumulatively, not just a flash (a delayed flight *stays* delayed) | Left rail |
| Mission | Re-evaluated every time; `confidencePct` moves | Mission card's "N% re-confirmed" line |
| Intent | Label, tags | Intent card, crossfades |
| Contentstack Query | `filters` object | Query panel retypes |
| Experience Shelf | 4-module set (unique ids per scenario, so each swap is a real remount + fade, not a re-skin) | Module shelf |
| Reasoning | One-sentence rationale | Right rail, under the mini timeline |
| Confidence | Top-level number, independent of Intent's own | Dedicated `ConfidenceRing` next to "Reasoning" |

**One deliberate design call:** `mission.label` is `"Business Trip"` in
all six scenarios, including Flight Delayed and Emergency. The engine
still re-evaluates Mission on every transition (that's the "changes" part
— confidence and rationale are live-recomputed), it just resolves to the
same answer every time. This is intentional, not an oversight: it's the
same Mission/Intent stability principle from the earlier architecture
turn, now proven under the two most stressful scenarios in the set. If
you actually want Mission's label to shift in some scenario, it's a
one-line data change in `scenarios.tsx` — the engine doesn't hard-code
the assumption anywhere.

## Animation, no refresh

Every transition is a single call to `engine.transition(id)`. No page
reload, no remount of `App` — React state updates in place, and Framer
Motion animates each of the seven beats as it lands (crossfades,
retyping, count-ups, a one-frame Mission "re-confirmed" tick, fresh
module fade-ins). The subheader spine highlights each beat's node in sync
so the causal order is visible without narration.

## Not implemented (by design, this phase)

- Real Contentstack Delivery API calls
- Real Calendar/Gmail/GPS/Amadeus integrations
- Persistence of engine state across reloads
# borderless-ai-repowithenv
