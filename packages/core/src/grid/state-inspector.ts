import { diffState, getStateHash, serializeState, type GridStateSnapshot, type RestoreReport, type StateKit, type StateOptions, type PatchOp } from './grid-state-kit.js';
import { redactState, type PrivacyPolicy } from './state-privacy.js';

export interface StateFile { readonly format: 'warui-grid-state'; readonly checksum: string; readonly envelope: GridStateSnapshot }

/** Export applies the 'export' privacy destination by default when a policy is given. */
export function exportStateFile(kit: StateKit, options: StateOptions & { readonly redact?: PrivacyPolicy | false } = {}): string {
  const state = kit.getState(options);
  const out = options.redact ? redactState(state, options.redact, 'export') : state;
  const file: StateFile = { format: 'warui-grid-state', checksum: getStateHash(out), envelope: out };
  return JSON.stringify(file, null, 2);
}

export interface ImportOutcome {
  readonly report: RestoreReport;
  readonly warnings: readonly string[];
  /** Diff between the current state and the file's state, shown in preview mode. */
  readonly diff: readonly PatchOp[];
  /** Applies the previewed state. Does nothing until called. */
  readonly confirm: () => RestoreReport;
  readonly applied: boolean;
}

/** A checksum mismatch warns but does not block the import. Preview mode changes nothing until confirm(). */
export function importStateFile(kit: StateKit, text: string, options: { readonly preview?: boolean } = {}): ImportOutcome {
  const warnings: string[] = [];
  let envelope: unknown;
  try {
    const parsed = JSON.parse(text) as Partial<StateFile> & Record<string, unknown>;
    if (parsed.format === 'warui-grid-state' && parsed.envelope) {
      envelope = parsed.envelope;
      if (parsed.checksum !== getStateHash(parsed.envelope)) warnings.push('CHECKSUM_MISMATCH');
    } else {
      envelope = parsed;
      warnings.push('NO_FILE_WRAPPER');
    }
  } catch {
    const report: RestoreReport = { applied: false, slices: [], issues: [{ code: 'NOT_OBJECT', path: '', message: 'file is not valid JSON' }], staleIds: 0 };
    return { report, warnings, diff: [], confirm: () => report, applied: false };
  }
  const validation = kit.validateState(envelope);
  const diff = typeof envelope === 'object' && envelope !== null ? diffState(kit.getState(), { ...kit.getState(), ...(envelope as GridStateSnapshot) }) : [];
  if (options.preview) return { report: validation, warnings, diff, confirm: () => kit.setState(envelope), applied: false };
  const report = kit.setState(envelope);
  return { report, warnings, diff, confirm: () => report, applied: report.applied };
}

export interface StateInspectorLabels { readonly title: string; readonly export: string; readonly preview: string; readonly apply: string; readonly text: string }
const defaultLabels: StateInspectorLabels = { title: 'State inspector', export: 'Export state', preview: 'Preview import', apply: 'Apply import', text: 'State JSON' };

/** DOM inspector. Import it explicitly: it is not part of the grid core and stays out of production bundles that do not use it. */
export function mountStateInspector(container: HTMLElement, kit: StateKit, options: { readonly labels?: Partial<StateInspectorLabels>; readonly redact?: PrivacyPolicy } = {}): { destroy(): void } {
  const l = { ...defaultLabels, ...options.labels };
  const doc = container.ownerDocument;
  const root = doc.createElement('section');
  root.setAttribute('aria-label', l.title);
  const area = doc.createElement('textarea');
  area.setAttribute('aria-label', l.text);
  area.rows = 8;
  const status = doc.createElement('output');
  status.setAttribute('aria-label', 'Inspector status');
  let pending: ImportOutcome | undefined;
  const button = (label: string, run: () => void) => { const b = doc.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', run); return b; };
  const apply = button(l.apply, () => { if (!pending) return; const r = pending.confirm(); status.value = r.applied ? 'Applied' : 'Rejected'; pending = undefined; });
  root.append(
    button(l.export, () => { area.value = exportStateFile(kit, { redact: options.redact ?? false }); status.value = 'Exported'; }),
    button(l.preview, () => { pending = importStateFile(kit, area.value, { preview: true }); status.value = `Preview: ${pending.diff.length} changes, ${pending.report.issues.length} issues${pending.warnings.length ? `, ${pending.warnings.join(',')}` : ''}`; }),
    apply, area, status,
  );
  container.append(root);
  void serializeState;
  return { destroy: () => root.remove() };
}
