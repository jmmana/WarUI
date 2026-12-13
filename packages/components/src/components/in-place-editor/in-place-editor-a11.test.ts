import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
  Editor,
  display,
  inPlaceEditorInteract,
  peer,
  settle,
  shadowText,
  typeInto,
} from './in-place-editor-testkit.js';

async function make(props: Record<string, unknown>): Promise<WarInPlaceEditor> {
  const s = document.createElement('war-in-place-editor');
  s.label = 'Name';
  s.value = 'Ada Lovelace';
  Object.assign(s, props);
  document.body.append(s);
  await s.updateComplete;
  return s;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('A11 features', () => {
  it('INPL-A11-F01 Rendering cost and frame budget', async () => {
    const s = await make({ renderBudget: 1000 });
    await s.updateComplete;
    const report = s.getDiagnostics();
    expect(report.renders).toBeGreaterThan(0);
    expect(report.withinBudget).toBe(true);
  });

  it('INPL-A11-F02 Large data sets', async () => {
    const s = await make({
      type: 'tags',
      value: Array.from({ length: 500 }, (_, index) => `tag${index}`),
      maxTags: 500,
      renderBudget: 2000,
    });
    s.startEdit();
    await s.updateComplete;
    const full = s.addTag('one more');
    const report = s.getDiagnostics();
    expect(full).toBe(false);
    expect(s.shadowRoot?.querySelectorAll('.tag')).toHaveLength(500);
    expect(report.withinBudget).toBe(true);
  });

  it('INPL-A11-F03 Incremental updates and animation', async () => {
    const s = await make({});
    await s.updateComplete;
    const before = s.getDiagnostics().renders;
    for (let index = 0; index < 50; index++) s.value = `Name ${index}`;
    await s.updateComplete;
    const used = s.getDiagnostics().renders - before;
    expect(used).toBe(1);
    expect(s.displayValue).toBe('Name 49');
  });

  it('INPL-A11-F04 Memory and cleanup', async () => {
    const s = await make({ autoSave: true, autoSaveDelay: 1000 });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    const scheduled = s.pendingTimers;
    s.destroy();
    const after = s.pendingTimers;
    expect(scheduled).toBeGreaterThan(0);
    expect(after).toBe(0);
  });

  it('INPL-A11-F05 Many instances on one page', async () => {
    const s = await make({});
    for (let index = 0; index < 100; index++)
      await peer(s, { value: `Item ${index}` });
    const stats = Editor().getSharedObserverStats();
    expect(document.querySelectorAll('war-in-place-editor')).toHaveLength(101);
    expect(stats.observers).toBeLessThanOrEqual(1);
  });

  it('INPL-A11-F06 Lazy loading of features', async () => {
    const s = await make({
      loadFeature: () => Promise.reject(new Error('chunk missing')),
    });
    await s.useFeature();
    await settle(s);
    expect(s.shadowRoot?.querySelector('[part=feature]')).toBeTruthy();
    expect(s.getEventLog().map((entry) => entry.type)).toContain('war-error');
  });

  it('INPL-A11-F07 Error boundaries and recovery', async () => {
    const s = await make({
      displayTemplate: () => {
        throw new Error('bad template');
      },
    });
    await settle(s);
    await settle(s);
    const shown = shadowText(s);
    const types = s.getEventLog().map((entry) => entry.type);
    s.displayTemplate = null;
    s.retry();
    await settle(s);
    expect(types).toContain('war-error');
    expect(shown).toContain('bad template');
    expect(s.displayValue).toBe('Ada Lovelace');
    expect(shadowText(s)).not.toContain('bad template');
  });

  it('INPL-A11-F08 Empty, loading and invalid data states', async () => {
    const s = await make({ loading: true });
    await s.updateComplete;
    const loading = s.shadowRoot?.querySelector('[part=loading]') !== null;
    s.loading = false;
    s.value = '';
    s.emptyContent = 'No data';
    await s.updateComplete;
    const empty = display(s).getAttribute('aria-label');
    s.type = 'number';
    s.value = 'abc';
    await s.updateComplete;
    expect(loading).toBe(true);
    expect(empty).toContain('No data');
    expect(s.displayValue).toBe('Invalid value');
  });

  it('INPL-A11-F09 Resize and container responsiveness', async () => {
    const s = await make({ resizeMode: 'fit', minWidth: 80 });
    await s.updateComplete;
    expect(s.getAttribute('data-resize')).toBe('fit');
    expect(s.style.getPropertyValue('--war-in-place-editor-min-width')).toBe(
      '80px',
    );
  });

  it('INPL-A11-F10 Test hooks and stable selectors', async () => {
    const s = await make({ testid: 'name-editor' });
    s.startEdit();
    await s.updateComplete;
    const state = s.getState();
    const types = s.getEventLog().map((entry) => entry.type);
    expect(s.getAttribute('data-testid')).toBe('name-editor');
    expect(state).toBe('editing');
    expect(types).toContain('war-editstart');
  });

  it('INPL-A11-F11 Deterministic output and fake time', async () => {
    const s = await make({ clock: () => 1000 });
    await inPlaceEditorInteract(s, 'Grace');
    const stamps = s.getEventLog().map((entry) => entry.at);
    expect(stamps.every((at) => at === 1000)).toBe(true);
    expect(s.changeHistory[0]?.at).toBe(1000);
  });

  it('INPL-A11-F12 Visual regression and diagnostics', async () => {
    const s = await make({});
    const seen: string[] = [];
    for (const name of Editor().referenceStates) {
      s.applyReferenceState(name);
      await s.updateComplete;
      seen.push(s.getAttribute('data-state') ?? '');
    }
    const report = Object.keys(s.getDiagnostics()).sort();
    expect(seen).toEqual([
      'display',
      'editing',
      'saving',
      'editing',
      'display',
    ]);
    expect(report).toContain('renders');
    expect(report).toContain('withinBudget');
  });
});
