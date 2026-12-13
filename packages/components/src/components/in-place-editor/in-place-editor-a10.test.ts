import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
  Editor,
  inPlaceEditorInteract,
  inPlaceEditorSetData,
  peer,
  shadowText,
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

describe('A10 features', () => {
  it('INPL-A10-F01 Plain JavaScript usage', async () => {
    const s = await make({});
    const seen: unknown[] = [];
    s.addEventListener('war-change', (event) =>
      seen.push((event as CustomEvent<{ value: unknown }>).detail.value),
    );
    await inPlaceEditorInteract(s, 'Grace');
    expect(seen).toEqual(['Grace']);
    expect(s.value).toBe('Grace');
  });

  it('INPL-A10-F02 React integration', async () => {
    const s = await make({});
    let state = 'Ada';
    const onChange = (event: Event) => {
      state = (event as CustomEvent<{ value: string }>).detail.value;
    };
    s.addEventListener('war-change', onChange);
    s.value = state;
    await inPlaceEditorInteract(s, 'Grace');
    s.value = state;
    expect(state).toBe('Grace');
    expect(s.value).toBe('Grace');
  });

  it('INPL-A10-F03 Angular integration', async () => {
    const s = await make({});
    const model = { name: 'Ada' };
    s.value = model.name;
    s.addEventListener('war-change', (event) => {
      model.name = (event as CustomEvent<{ value: string }>).detail.value;
    });
    await inPlaceEditorInteract(s, 'Grace');
    model.name = 'Alan';
    s.value = model.name;
    await s.updateComplete;
    expect(s.value).toBe('Alan');
    expect(s.displayValue).toBe('Alan');
  });

  it('INPL-A10-F04 Vue integration', async () => {
    const s = await make({});
    const ref = { value: 'Ada' };
    s.addEventListener('war-change', (event) => {
      ref.value = (event as CustomEvent<{ value: string }>).detail.value;
    });
    s.value = ref.value;
    await inPlaceEditorInteract(s, 'Grace');
    expect(ref.value).toBe('Grace');
  });

  it('INPL-A10-F05 Blazor integration', async () => {
    const s = await make({});
    let payload = '';
    s.addEventListener('war-change', (event) => {
      payload = JSON.stringify((event as CustomEvent).detail);
    });
    await inPlaceEditorInteract(s, 'Grace');
    const parsed = JSON.parse(payload) as { value: string; previous: string };
    expect(parsed).toEqual({ value: 'Grace', previous: 'Ada Lovelace' });
  });

  it('INPL-A10-F06 Forms and state integration', async () => {
    const s = await make({});
    const seen: unknown[] = [];
    const other = await peer(s, {
      registerForm: (editor: unknown) => seen.push(editor),
    });
    expect(seen).toEqual([other]);
  });

  it('INPL-A10-F07 Server-side rendering and hydration', async () => {
    const s = await make({});
    const template = document.createElement('template');
    template.innerHTML =
      '<war-in-place-editor type="text" value="Server text" label="Name"></war-in-place-editor>';
    const adopted = document.importNode(template.content, true);
    s.parentElement?.append(adopted);
    const hydrated = s.parentElement?.querySelectorAll(
      'war-in-place-editor',
    )[1] as typeof s;
    await hydrated.updateComplete;
    expect(hydrated.value).toBe('Server text');
    expect(shadowText(hydrated)).toContain('Server text');
  });

  it('INPL-A10-F08 Typed API and events', async () => {
    const s = await make({});
    const details: Array<{ value: unknown; previous: unknown }> = [];
    s.addEventListener('war-change', (event) =>
      details.push(
        (event as CustomEvent<{ value: unknown; previous: unknown }>).detail,
      ),
    );
    await inPlaceEditorInteract(s, 'Grace');
    const keys = Object.keys(s.getSnapshot()).sort();
    expect(details).toEqual([{ value: 'Grace', previous: 'Ada Lovelace' }]);
    expect(keys).toEqual([
      'dirty',
      'draft',
      'editing',
      'errors',
      'saving',
      'value',
      'warnings',
    ]);
  });

  it('INPL-A10-F09 Data adapters', async () => {
    const s = await make({
      name: 'name',
      adapter: (source: { name: string }) => source.name,
    });
    s.fromModel({ name: 'Grace' });
    const model = s.toModel();
    expect(s.value).toBe('Grace');
    expect(model).toEqual({ name: 'Grace' });
  });

  it('INPL-A10-F10 Portals and micro-frontends', async () => {
    const s = await make({});
    const tag = Editor().registerAs('acme');
    const scoped = document.createElement(tag) as typeof s;
    s.parentElement?.append(scoped);
    await scoped.updateComplete;
    expect(tag).toBe('acme-in-place-editor');
    expect(scoped.startEdit()).toBe(true);
  });

  it('INPL-A10-F11 Lazy loading and bundlers', async () => {
    const s = await make({
      loadFeature: () => Promise.resolve(() => 'Spell check ready'),
    });
    const text = await s.useFeature();
    await s.updateComplete;
    expect(text).toBe('Spell check ready');
    expect(shadowText(s)).toContain('Spell check ready');
  });

  it('INPL-A10-F12 Testing utilities per framework', async () => {
    const s = await make({});
    await inPlaceEditorSetData(s, 'Set by test');
    const kept = await inPlaceEditorInteract(s, 'Changed', { save: false });
    const draft = s.currentDraft;
    expect(kept).toBe(false);
    expect(draft).toBe('Changed');
    expect(s.value).toBe('Set by test');
  });
});
