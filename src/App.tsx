import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AppShell,
  MissionCard,
  IntentCard,
  SignalChip,
  ReasoningTimeline,
  ConfidenceRing,
  ExperienceModule,
  ExperienceShelf,
  ScenarioSwitcher,
  TrustBadge,
  AnimatedConnector,
  ContentstackQueryPanel,
  SideDrawer,
  ToastNotification,
  LoadingSequence,
  tierStyles,
} from './design-system';
import { useScenarioEngine } from './engine/useScenarioEngine';
import { SCENARIOS, STAGE_ORDER, scenarioById } from './engine/scenarios';
import type { CascadeTarget, ScenarioId } from './engine/types';
import { TRUST_BADGES, TRUST_DETAIL, SUGGESTIONS } from './staticData';
import { ShieldIcon, SparkleIcon, LayersIcon, CompassIcon, CheckIcon } from './icons';
import { OrchestrationOverlay } from './components/OrchestrationOverlay';

const CATALOG_TOTAL = 8;

export default function App() {
  const [booted, setBooted] = useState(false);
  const engine = useScenarioEngine('preparing_journey');

  const [modulesDrawerOpen, setModulesDrawerOpen] = useState(false);
  const [complianceDrawerOpen, setComplianceDrawerOpen] = useState(false);
  const [timelineDrawerOpen, setTimelineDrawerOpen] = useState(false);
  const [suggestionsDrawerOpen, setSuggestionsDrawerOpen] = useState(false);

  const activeIndex = STAGE_ORDER.indexOf(engine.activeId);
  const nextScenario = scenarioById(STAGE_ORDER[(activeIndex + 1) % STAGE_ORDER.length]);
  const activeScenario = scenarioById(engine.activeId);

  const reasoningPreview = [
    { id: 'now', label: activeScenario.label, sublabel: 'Now', status: 'current' as const },
    { id: 'next', label: nextScenario.label, sublabel: 'Next', status: 'upcoming' as const },
  ];

  const reasoningFull = STAGE_ORDER.map((sid, i) => {
    const s = scenarioById(sid);
    return {
      id: sid,
      label: s.label,
      sublabel: i < activeIndex ? 'Done' : i === activeIndex ? 'Now' : 'Upcoming',
      status: (i < activeIndex ? 'done' : i === activeIndex ? 'current' : 'upcoming') as
        | 'done'
        | 'current'
        | 'upcoming',
    };
  });

  const fullCatalog = [
    ...engine.modules,
    ...SCENARIOS.filter((s) => s.id !== engine.activeId)
      .flatMap((s) => s.modules)
      .filter((m) => !engine.modules.some((am) => am.id === m.id))
      .slice(0, CATALOG_TOTAL - engine.modules.length),
  ];

  /* ---------------------------------------------------------------------- */
  /* Boot screen                                                            */
  /* ---------------------------------------------------------------------- */
  if (!booted) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="w-[420px]">
          <div className="mb-6 flex items-center gap-2 text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <SparkleIcon size={16} />
            </span>
            <span className="text-lg font-semibold">Borderless AI</span>
          </div>
          <LoadingSequence
            state="animated"
            stepDurationMs={460}
            steps={[
              { id: 'signals', label: 'Reading Calendar, Gmail, GPS & Amadeus signals' },
              { id: 'mission', label: 'Evaluating long-term Mission from booking context' },
              { id: 'intent', label: 'Inferring current short-term Intent' },
              { id: 'query', label: 'Composing Contentstack Delivery API query' },
              { id: 'modules', label: 'Assembling trusted Experience Modules' },
              { id: 'confidence', label: 'Scoring end-to-end confidence' },
            ]}
            onComplete={() => setTimeout(() => setBooted(true), 550)}
          >
            {(_i, step) => <p className="text-sm text-slate-500">{step.label}</p>}
          </LoadingSequence>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Header / subheader                                                    */
  /* ---------------------------------------------------------------------- */
  const header = (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
          <SparkleIcon size={16} />
        </span>
        <div>
          <div className="text-sm font-semibold leading-tight text-slate-900">Borderless AI</div>
          <div className="text-[11px] leading-tight text-slate-400">Enterprise Experience Orchestrator</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <TrustBadge label="Encrypted Session" tone="positive" />
        <TrustBadge label="Compliance Verified" tone="positive" />
        <div className="ml-2 flex items-center gap-2 border-l border-slate-200 pl-3">
          <div className="text-right">
            <div className="text-xs font-medium text-slate-700">Gowtham R.</div>
            <div className="text-[10px] text-slate-400">Enterprise · IN</div>
          </div>
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-xs font-semibold text-white">
            G
          </div>
        </div>
      </div>
    </div>
  );

  const spineNode = (label: string, tier: 'signal' | 'mission' | 'intent' | 'contentstack', target: CascadeTarget) => (
    <span
      className={`whitespace-nowrap text-[10px] font-semibold uppercase tracking-wide transition-colors ${
        engine.activeSpineTarget === target ? tierStyles[tier].textStrong : tierStyles[tier].text
      }`}
    >
      {label}
    </span>
  );

  const spineConnector = (tier: 'mission' | 'intent' | 'contentstack', target: CascadeTarget) => (
    <AnimatedConnector
      tier={tier}
      length={26}
      state={engine.activeSpineTarget === target ? 'updated' : 'success'}
    />
  );

  const subheader = (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-1.5 overflow-hidden">
        {spineNode('Signals', 'signal', 'signals')}
        {spineConnector('mission', 'mission')}
        {spineNode('Mission', 'mission', 'mission')}
        {spineConnector('intent', 'intent')}
        {spineNode('Intent', 'intent', 'intent')}
        {spineConnector('contentstack', 'query')}
        {spineNode('Query', 'contentstack', 'query')}
        {spineConnector('contentstack', 'shelf')}
        {spineNode('Modules', 'contentstack', 'shelf')}
        {spineConnector('intent', 'reasoning')}
        {spineNode('Reasoning', 'intent', 'reasoning')}
        {spineConnector('intent', 'confidence')}
        {spineNode('Confidence', 'intent', 'confidence')}
      </div>
      <ScenarioSwitcher
        scenarios={SCENARIOS.map((s) => ({ id: s.id, label: s.label, icon: s.icon }))}
        activeId={engine.activeId}
        onChange={(id) => engine.transition(id as ScenarioId)}
        className="shrink-0"
      />
    </div>
  );

  /* ---------------------------------------------------------------------- */
  /* Left rail — Signals                                                    */
  /* ---------------------------------------------------------------------- */
  const leftRail = (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Signals</span>
        <span className="text-[10px] text-slate-400">{engine.signals.length} connected</span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 overflow-hidden">
        {engine.signals.map((s) => (
          <SignalChip key={s.id} icon={s.icon} label={s.label} status={s.status} detail={s.detail} state={s.state} />
        ))}
      </div>
    </div>
  );

  /* ---------------------------------------------------------------------- */
  /* Center — Mission -> Intent -> Experience                               */
  /* ---------------------------------------------------------------------- */
  const center = (
    <div className="flex h-full flex-col gap-3 overflow-hidden">
      <MissionCard
        label={engine.mission.label}
        rationale={engine.mission.rationale}
        stableSince={`${engine.mission.confidencePct}% re-confirmed · stable since trip start`}
        icon={<CompassIcon size={13} />}
        state={engine.missionState}
      />

      <IntentCard
        label={engine.intent.label}
        confidence={engine.intentConfidence}
        supportingTags={engine.intent.tags}
        icon={<SparkleIcon size={13} />}
        state={engine.confidenceState === 'updated' ? 'updated' : engine.intentState}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">
            Experience · via Contentstack
          </span>
        </div>
        <ContentstackQueryPanel
          contentType={engine.query.contentType}
          locale={engine.query.locale}
          filters={engine.query.filters}
          state={engine.queryState}
          className="mb-2 shrink-0"
        />
        <div className="min-h-0 flex-1 overflow-hidden">
          <ExperienceShelf
            modules={engine.modules}
            totalCount={CATALOG_TOTAL}
            visibleCount={4}
            state={engine.shelfState}
            onOpenModule={() => setModulesDrawerOpen(true)}
            onViewAll={() => setModulesDrawerOpen(true)}
          />
        </div>
      </div>
    </div>
  );

  /* ---------------------------------------------------------------------- */
  /* Right rail — Reasoning -> Trust -> Suggestions                         */
  /* ---------------------------------------------------------------------- */
  const rightRail = (
    <div className="flex h-full flex-col gap-3 overflow-hidden">
      <motion.div
        animate={{ backgroundColor: engine.reasoningPulsing ? '#f5f3ff' : '#ffffff' }}
        transition={{ duration: 0.35 }}
        className="-mx-1 rounded-lg px-1 py-0.5"
      >
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-violet-600">Reasoning</span>
          <div className="flex items-center gap-2">
            <ConfidenceRing value={engine.confidence} tier="intent" size="sm" state={engine.confidenceState} />
            <button
              type="button"
              onClick={() => setTimelineDrawerOpen(true)}
              className="text-[10px] font-medium text-slate-400 hover:text-violet-600"
            >
              Full journey →
            </button>
          </div>
        </div>
        <ReasoningTimeline stages={reasoningPreview} state="success" />
        <p className="mt-1.5 text-[11px] italic leading-snug text-slate-400">{engine.reasoningNote}</p>
      </motion.div>

      <div className="border-t border-slate-200 pt-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Trust</span>
          <button
            type="button"
            onClick={() => setComplianceDrawerOpen(true)}
            className="text-[10px] font-medium text-slate-400 hover:text-slate-700"
          >
            Details →
          </button>
        </div>
        <div className="flex flex-wrap gap-1">
          {TRUST_BADGES.map((b) => (
            <TrustBadge key={b.label} label={b.label} tone={b.tone} />
          ))}
        </div>
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-600">
          <CheckIcon size={11} />
          All controls verified 2 min ago
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden border-t border-slate-200 pt-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Suggestions</span>
          <button
            type="button"
            onClick={() => setSuggestionsDrawerOpen(true)}
            className="text-[10px] font-medium text-slate-400 hover:text-slate-700"
          >
            {SUGGESTIONS.length} pending →
          </button>
        </div>
        <div className="flex flex-col gap-1.5">
          {SUGGESTIONS.slice(0, 2).map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
            >
              <span className="flex items-center gap-1.5 text-[11px] text-slate-600">
                <SparkleIcon size={11} />
                {s.text}
              </span>
              <button
                type="button"
                className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-slate-700"
              >
                Accept
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const footer = (
    <div className="flex items-center justify-between">
      <span>Session sealed · Region APAC · Model routing EU</span>
      <span>Contentstack Delivery API · mock data for demo</span>
    </div>
  );

  return (
    <>
      <AppShell
        header={header}
        subheader={subheader}
        leftRail={leftRail}
        center={center}
        rightRail={rightRail}
        footer={footer}
        leftWidth="clamp(196px, 15vw, 240px)"
        rightWidth="clamp(280px, 20vw, 340px)"
        state="success"
      />

      <OrchestrationOverlay
        open={engine.activeSpineTarget !== null}
        activeTarget={engine.activeSpineTarget}
        scenarioLabel={activeScenario.label}
        query={engine.query}
        queryState={engine.queryState}
        modules={engine.modules}
      />

      <ToastNotification
        open={engine.toast.open}
        message={engine.toast.message}
        tone={engine.toast.tone}
        icon={<SparkleIcon size={14} />}
        onDismiss={engine.dismissToast}
      />

      <SideDrawer
        open={modulesDrawerOpen}
        onClose={() => setModulesDrawerOpen(false)}
        title="All experience modules"
        subtitle={`Assembled by Contentstack for "${engine.intent.label}" and the wider catalog`}
      >
        <div className="grid grid-cols-2 gap-2">
          {fullCatalog.map((m) => (
            <ExperienceModule key={m.id} {...m} state="success" />
          ))}
        </div>
      </SideDrawer>

      <SideDrawer
        open={complianceDrawerOpen}
        onClose={() => setComplianceDrawerOpen(false)}
        title="Compliance center"
        subtitle="Consent, encryption and identity — always accessible"
      >
        <div className="mb-4 flex flex-wrap gap-1.5">
          {TRUST_BADGES.map((b) => (
            <TrustBadge key={b.label} label={b.label} tone={b.tone} />
          ))}
        </div>
        <div className="space-y-2">
          {TRUST_DETAIL.map((d) => (
            <div key={d.label} className="flex items-center justify-between border-b border-slate-100 py-2 text-sm">
              <span className="flex items-center gap-1.5 text-slate-500">
                <ShieldIcon size={13} />
                {d.label}
              </span>
              <span className="font-medium text-slate-800">{d.value}</span>
            </div>
          ))}
        </div>
      </SideDrawer>

      <SideDrawer
        open={timelineDrawerOpen}
        onClose={() => setTimelineDrawerOpen(false)}
        title="Journey reasoning"
        subtitle="How Intent evolves across the trip — Mission stays constant throughout"
      >
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
          <LayersIcon size={13} />
          Mission: {engine.mission.label} — unaffected by any scenario below
        </div>
        <div className="mb-4 overflow-x-auto pb-2">
          <ReasoningTimeline stages={reasoningFull} state="success" />
        </div>
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Reasoning log</span>
          {STAGE_ORDER.map((sid) => {
            const s = scenarioById(sid);
            const isActive = sid === engine.activeId;
            return (
              <div
                key={sid}
                className={`rounded-lg border px-3 py-2 text-xs ${
                  isActive ? 'border-violet-200 bg-violet-50' : 'border-slate-100 bg-white'
                }`}
              >
                <div className={`mb-0.5 font-semibold ${isActive ? 'text-violet-700' : 'text-slate-600'}`}>
                  {s.label}
                </div>
                <div className="text-slate-500">{s.reasoning.note}</div>
              </div>
            );
          })}
        </div>
      </SideDrawer>

      <SideDrawer
        open={suggestionsDrawerOpen}
        onClose={() => setSuggestionsDrawerOpen(false)}
        title="Next best actions"
        subtitle="Approve or dismiss — nothing runs without your consent"
      >
        <div className="flex flex-col gap-2">
          {SUGGESTIONS.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5"
            >
              <span className="flex items-center gap-2 text-sm text-slate-700">
                <SparkleIcon size={13} />
                {s.text}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-400 hover:text-slate-600"
                >
                  Dismiss
                </button>
                <button
                  type="button"
                  className="rounded-full bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700"
                >
                  Accept
                </button>
              </div>
            </div>
          ))}
        </div>
      </SideDrawer>
    </>
  );
}
