import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { ComponentState, SignalStatus } from '../design-system';
import { SIGNALS, scenarioById } from './scenarios';
import { buildCascadePlan, CASCADE_TOTAL_MS } from './plan';
import { fetchExperienceModules } from '../services/contentstack';
import type {
  CascadeTarget,
  IntentSnapshot,
  ModuleSnapshot,
  MissionSnapshot,
  QuerySnapshot,
  ScenarioId,
} from './types';

export interface ResolvedSignal {
  id: string;
  icon: ReactNode;
  label: string;
  status: SignalStatus;
  detail: string;
  state: ComponentState;
}

export interface ScenarioEngineResult {
  activeId: ScenarioId;
  signals: ResolvedSignal[];
  mission: MissionSnapshot;
  missionState: ComponentState;
  intent: IntentSnapshot;
  intentConfidence: number;
  intentState: ComponentState;
  query: QuerySnapshot;
  queryState: ComponentState;
  modules: ModuleSnapshot[];
  shelfState: ComponentState;
  reasoningNote: string;
  reasoningPulsing: boolean;
  confidence: number;
  confidenceState: ComponentState;
  activeSpineTarget: CascadeTarget | null;
  toast: { open: boolean; message: string; tone: 'info' | 'warning' };
  dismissToast: () => void;
  transition: (id: ScenarioId) => void;
}

const initial = scenarioById('preparing_journey');

/**
 * Every scenario transition touches exactly seven independently-tracked
 * state slices — Signals, Mission, Intent, Contentstack Query, Experience
 * Shelf, Reasoning, Confidence — each updated and animated at its own
 * beat from `buildCascadePlan()`. Nothing in the returned shape branches
 * on scenario id; it's all driven by `ScenarioDefinition` data.
 */
export function useScenarioEngine(initialId: ScenarioId = 'preparing_journey'): ScenarioEngineResult {
  const [activeId, setActiveId] = useState<ScenarioId>(initialId);

  const [signalOverrides, setSignalOverrides] = useState<Record<string, { status: SignalStatus; detail: string }>>({});
  const [signalPulseIds, setSignalPulseIds] = useState<Set<string>>(new Set());

  const [mission, setMission] = useState<MissionSnapshot>(initial.mission);
  const [missionState, setMissionState] = useState<ComponentState>('animated');

  const [intent, setIntent] = useState<IntentSnapshot>(initial.intent);
  const [intentState, setIntentState] = useState<ComponentState>('animated');

  const [query, setQuery] = useState<QuerySnapshot>(initial.query);
  const [queryState, setQueryState] = useState<ComponentState>('animated');

  const [modules, setModules] = useState<ModuleSnapshot[]>(initial.modules);
  const [shelfState, setShelfState] = useState<ComponentState>('animated');

  const [reasoningNote, setReasoningNote] = useState(initial.reasoning.note);
  const [reasoningPulsing, setReasoningPulsing] = useState(false);

  const [confidence, setConfidence] = useState(initial.confidence);
  const [confidenceState, setConfidenceState] = useState<ComponentState>('animated');

  const [activeSpineTarget, setActiveSpineTarget] = useState<CascadeTarget | null>(null);
  const [toast, setToast] = useState<{ open: boolean; message: string; tone: 'info' | 'warning' }>({
    open: false,
    message: '',
    tone: 'info',
  });

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const requestSeq = useRef(0);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const after = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  };

  // Settle the initial mount reveal.
  useEffect(() => {
    const t = setTimeout(() => {
      setMissionState('success');
      setIntentState('success');
      setQueryState('success');
      setShelfState('success');
      setConfidenceState('success');
    }, 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => () => clearTimers(), []);

  const transition = useCallback((id: ScenarioId) => {
    clearTimers();
    const mySeq = ++requestSeq.current;
    const scenario = scenarioById(id);
    const plan = buildCascadePlan();

    setToast({ open: true, message: scenario.toastMessage, tone: scenario.toastTone });
    setActiveId(id);

    plan.forEach((beat) => {
      after(beat.delayMs, () => {
        setActiveSpineTarget(beat.target);

        switch (beat.target) {
          case 'signals': {
            const patch: Record<string, { status: SignalStatus; detail: string }> = {};
            scenario.signalOverrides.forEach((o) => {
              patch[o.signalId] = { status: o.status, detail: o.detail };
            });
            setSignalOverrides((prev) => ({ ...prev, ...patch }));
            setSignalPulseIds(new Set(scenario.signalOverrides.map((o) => o.signalId)));
            after(beat.durationMs, () => setSignalPulseIds(new Set()));
            break;
          }
          case 'mission': {
            setMission(scenario.mission);
            setMissionState('updated');
            after(beat.durationMs, () => setMissionState('success'));
            break;
          }
          case 'intent': {
            setIntent(scenario.intent);
            setIntentState('updated');
            after(beat.durationMs, () => setIntentState('success'));
            break;
          }
          case 'query': {
            setQuery(scenario.query);
            setQueryState('updated');
            after(beat.durationMs, () => setQueryState('success'));
            break;
          }
          case 'shelf': {
            setShelfState('animated');
            fetchExperienceModules(scenario.query).then((mods) => {
              // A newer transition may have started while this was in
              // flight — ignore a response that's no longer current.
              if (mySeq === requestSeq.current) {
                setModules(mods);
              }
            });
            after(beat.durationMs, () => setShelfState('success'));
            break;
          }
          case 'reasoning': {
            setReasoningNote(scenario.reasoning.note);
            setReasoningPulsing(true);
            after(beat.durationMs, () => setReasoningPulsing(false));
            break;
          }
          case 'confidence': {
            setConfidence(scenario.confidence);
            setConfidenceState('updated');
            after(beat.durationMs, () => setConfidenceState('success'));
            break;
          }
        }
      });
    });

    after(CASCADE_TOTAL_MS, () => setActiveSpineTarget(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signals: ResolvedSignal[] = SIGNALS.map((base) => {
    const override = signalOverrides[base.id];
    return {
      id: base.id,
      icon: base.icon,
      label: base.label,
      status: override?.status ?? base.status,
      detail: override?.detail ?? base.detail,
      state: signalPulseIds.has(base.id) ? 'updated' : 'success',
    };
  });

  return {
    activeId,
    signals,
    mission,
    missionState,
    intent,
    intentConfidence: confidence,
    intentState,
    query,
    queryState,
    modules,
    shelfState,
    reasoningNote,
    reasoningPulsing,
    confidence,
    confidenceState,
    activeSpineTarget,
    toast,
    dismissToast: () => setToast((t) => ({ ...t, open: false })),
    transition,
  };
}
