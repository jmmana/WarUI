import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
  display,
  field,
  peer,
  press,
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

describe('A06 features', () => {
  it('INPL-A06-F01 Display templates', async () => {
    const s = await make({
      displayTemplate: (value: unknown) =>
        typeof value === 'string' && value ? `[${value}]` : '',
      emptyText: 'None',
      truncate: true,
    });
    const shown = s.displayValue;
    s.value = '';
    await s.updateComplete;
    expect(shown).toBe('[Ada Lovelace]');
    expect(display(s).getAttribute('aria-label')).toContain('None');
    expect(s.hasAttribute('truncate')).toBe(true);
  });

  it('INPL-A06-F02 Inline sizing and layout stability', async () => {
    const s = await make({ inherit: true, autoWidth: true, minWidth: 120 });
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'abcdefghij');
    expect(s.hasAttribute('inherit')).toBe(true);
    expect(s.style.getPropertyValue('--war-in-place-editor-min-width')).toBe(
      '120px',
    );
    expect(field(s).getAttribute('size')).toBe('11');
  });

  it('INPL-A06-F03 Table and grid cell editing', async () => {
    const s = await make({
      cellMode: true,
      commitOn: 'enter',
      moveOnSave: 'next',
    });
    const moves: string[] = [];
    s.addEventListener('war-move', (event) =>
      moves.push((event as CustomEvent<{ to: string }>).detail.to),
    );
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await press(s, 'Enter');
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Alan');
    await press(s, 'Tab');
    expect(moves).toEqual(['next', 'next']);
    expect(s.value).toBe('Alan');
  });

  it('INPL-A06-F04 Lists and repeated items', async () => {
    const s = await make({ type: 'list', value: ['a'], maxItems: 3 });
    s.addItem('b');
    s.addItem('c');
    const full = s.addItem('d');
    s.removeItem(0);
    await s.updateComplete;
    expect(full).toBe(false);
    expect(s.value).toEqual(['b', 'c']);
    expect(s.displayValue).toBe('b, c');
  });

  it('INPL-A06-F05 Form integration', async () => {
    const s = await make({ name: 'username', required: true, value: 'ada' });
    const data = new FormData();
    s.appendTo(data);
    const valid = s.checkValidity();
    s.value = '';
    const invalid = s.checkValidity();
    expect(data.get('username')).toBe('ada');
    expect(valid).toBe(true);
    expect(invalid).toBe(false);
  });

  it('INPL-A06-F06 Permissions and roles', async () => {
    const s = await make({ permissions: ['view'] });
    const denied = s.startEdit();
    s.permissions = ['view', 'edit'];
    const allowed = s.startEdit();
    s.cancel();
    s.canEdit = () => false;
    const blocked = s.startEdit();
    expect(denied).toBe(false);
    expect(allowed).toBe(true);
    expect(blocked).toBe(false);
  });

  it('INPL-A06-F07 Audit trail and change history', async () => {
    const s = await make({ historyLimit: 3 });
    for (const next of ['b', 'c', 'd', 'e']) {
      s.startEdit();
      await s.updateComplete;
      await typeInto(s, next);
      await s.save();
    }
    const trail = s.changeHistory.map((entry) => entry.value);
    s.restoreVersion(2);
    expect(trail).toEqual(['e', 'd', 'c']);
    expect(s.value).toBe('c');
  });

  it('INPL-A06-F08 Collaboration indicators', async () => {
    const s = await make({ lockedBy: 'Grace', presence: ['Grace', 'Alan'] });
    await s.updateComplete;
    const locked = s.startEdit();
    const reason = s.blockedReason;
    s.lockedBy = '';
    const free = s.startEdit();
    expect(locked).toBe(false);
    expect(reason).toBe('Being edited by Grace');
    expect(shadowText(s)).toContain('Grace, Alan');
    expect(free).toBe(true);
  });

  it('INPL-A06-F09 Bulk edit and apply to many', async () => {
    const s = await make({});
    const a = await peer(s, { value: 'a' });
    const b = await peer(s, { value: 'b', disabled: true });
    const count = s.bulkEdit([a, b], 'X');
    expect(count).toBe(1);
    expect(a.value).toBe('X');
    expect(b.value).toBe('b');
  });

  it('INPL-A06-F10 Events, hooks and API', async () => {
    const s = await make({});
    const block = (event: Event) => event.preventDefault();
    s.addEventListener('war-beforesave', block);
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    const blocked = await s.save();
    const kept = s.getValue();
    s.removeEventListener('war-beforesave', block);
    const ok = await s.save();
    expect(blocked).toBe(false);
    expect(kept).toBe('Ada Lovelace');
    expect(ok).toBe(true);
    expect(s.getValue()).toBe('Grace');
  });

  it('INPL-A06-F11 Markup and attribute configuration', async () => {
    const s = await make({});
    const holder = document.createElement('div');
    holder.innerHTML =
      '<war-in-place-editor type="email" value="a@b.co" label="Mail" required max-length="30" show-buttons></war-in-place-editor>';
    s.parentElement?.append(holder);
    const parsed = holder.firstElementChild as typeof s;
    await parsed.updateComplete;
    expect(parsed.type).toBe('email');
    expect(parsed.value).toBe('a@b.co');
    expect(parsed.required).toBe(true);
    expect(parsed.maxLength).toBe(30);
    expect(parsed.showButtons).toBe(true);
  });

  it('INPL-A06-F12 Persisted display preferences', async () => {
    const s = await make({ persistKey: 'in-place-editor-prefs' });
    s.density = 'compact';
    s.truncate = true;
    s.savePreferences();
    const other = await peer(s, { persistKey: 'in-place-editor-prefs' });
    s.resetPreferences();
    expect(other.density).toBe('compact');
    expect(other.truncate).toBe(true);
    expect(localStorage.getItem('in-place-editor-prefs')).toBeNull();
  });
});
