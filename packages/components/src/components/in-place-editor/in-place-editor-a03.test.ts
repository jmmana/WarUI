import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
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

describe('A03 features', () => {
  it('INPL-A03-F01 Save and cancel buttons', async () => {
    const s = await make({
      showButtons: true,
      saveLabel: 'Apply',
      cancelLabel: 'Discard',
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    const buttons = [
      ...(s.shadowRoot?.querySelectorAll('[part=buttons] button') ?? []),
    ] as HTMLButtonElement[];
    const label = buttons[0]?.textContent?.trim();
    buttons[0]?.click();
    await settle(s);
    expect(label).toBe('Apply');
    expect(buttons[1]?.textContent?.trim()).toBe('Discard');
    expect(s.value).toBe('Grace');
  });

  it('INPL-A03-F02 Asynchronous save', async () => {
    const s = await make({
      saveHandler: async (value: unknown) => {
        await new Promise((done) => setTimeout(done, 10));
        return value;
      },
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    const pending = s.save();
    await settle(s);
    const during = s.saving;
    await pending;
    const after = s.value;
    s.saveHandler = () => Promise.reject(new Error('Server said no'));
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Other');
    await s.save();
    expect(during).toBe(true);
    expect(after).toBe('Grace');
    expect(s.saving).toBe(false);
    expect(s.errorMessage).toBe('Server said no');
    expect(s.editing).toBe(true);
  });

  it('INPL-A03-F03 Optimistic updates and rollback', async () => {
    const s = await make({
      optimistic: true,
      saveHandler: async () => {
        await new Promise((done) => setTimeout(done, 10));
        throw new Error('nope');
      },
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    const pending = s.save();
    await settle(s);
    const during = s.value;
    await pending;
    await settle(s);
    expect(during).toBe('Grace');
    expect(s.value).toBe('Ada Lovelace');
    expect(s.errorMessage).toBe('nope');
    expect(s.editing).toBe(true);
  });

  it('INPL-A03-F04 Unchanged value handling', async () => {
    const s = await make({ skipUnchanged: true });
    const calls: unknown[] = [];
    s.saveHandler = (value) => {
      calls.push(value);
      return Promise.resolve(value);
    };
    s.startEdit();
    await s.updateComplete;
    await s.save();
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await s.save();
    expect(calls).toEqual(['Grace']);
  });

  it('INPL-A03-F05 Undo and redo', async () => {
    const s = await make({});
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await s.save();
    s.undo();
    await s.updateComplete;
    const afterUndo = s.value;
    const canRedo = s.canRedo;
    s.redo();
    expect(afterUndo).toBe('Ada Lovelace');
    expect(canRedo).toBe(true);
    expect(s.value).toBe('Grace');
    expect(s.canRedo).toBe(false);
  });

  it('INPL-A03-F06 Confirmation before save', async () => {
    const s = await make({ confirm: true });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    const first = await s.save();
    const asked = shadowText(s).includes('Save this change?');
    (
      s.shadowRoot?.querySelector('[part=confirm] button') as HTMLButtonElement
    ).click();
    await settle(s);
    expect(first).toBe(false);
    expect(asked).toBe(true);
    expect(s.value).toBe('Grace');
  });

  it('INPL-A03-F07 Draft preservation', async () => {
    const s = await make({ draftKey: 'in-place-editor-draft' });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Half typed');
    const other = await peer(s, {
      draftKey: 'in-place-editor-draft',
      label: 'Copy',
    });
    other.startEdit();
    await other.updateComplete;
    expect(other.currentDraft).toBe('Half typed');
  });

  it('INPL-A03-F08 Conflict detection', async () => {
    const s = await make({ version: 3, conflictHandler: () => 'take' });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'mine');
    const first = s.reportRemote('theirs', 4);
    const taken = s.value;
    s.conflictHandler = () => 'keep';
    const second = s.reportRemote('other', 5);
    expect(first).toBe('take');
    expect(taken).toBe('theirs');
    expect(second).toBe('keep');
    expect(s.conflict).toBe(true);
  });

  it('INPL-A03-F09 Success and error feedback', async () => {
    const s = await make({ successFeedback: 'text' });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await s.save();
    await settle(s);
    expect(shadowText(s)).toContain('Saved');
  });

  it('INPL-A03-F10 Debounced auto-save', async () => {
    const s = await make({ autoSave: true, autoSaveDelay: 10 });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Auto');
    await new Promise((done) => setTimeout(done, 40));
    await settle(s);
    expect(s.value).toBe('Auto');
  });

  it('INPL-A03-F11 Offline and retry queue', async () => {
    const s = await make({ offlineQueue: true });
    const sent: unknown[] = [];
    s.saveHandler = (value) => {
      sent.push(value);
      return Promise.resolve(value);
    };
    s.online = false;
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Later');
    await s.save();
    const queued = s.pending;
    s.online = true;
    await s.flush();
    expect(queued).toBe(1);
    expect(s.pending).toBe(0);
    expect(sent).toEqual(['Later']);
    expect(s.value).toBe('Later');
  });

  it('INPL-A03-F12 Save result mapping and normalisation', async () => {
    const s = await make({
      saveHandler: () => Promise.resolve({ name: '  Grace  ', id: 7 }),
      mapResponse: (response: unknown) =>
        (response as { name: string }).name.trim(),
    });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await s.save();
    expect(s.value).toBe('Grace');
  });
});
