import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
  Editor,
  display,
  field,
  leave,
  peer,
  press,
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

describe('A01 features', () => {
  it('INPL-A01-F01 Click to edit', async () => {
    const s = await make({});
    let started = 0;
    s.addEventListener('war-editstart', () => started++);
    display(s).click();
    await s.updateComplete;
    expect(s.editing).toBe(true);
    expect(started).toBe(1);
    expect(field(s)).toBeTruthy();
  });

  it('INPL-A01-F02 Alternative triggers', async () => {
    const s = await make({ trigger: 'dblclick' });
    display(s).click();
    await s.updateComplete;
    const single = s.editing;
    display(s).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await s.updateComplete;
    expect(single).toBe(false);
    expect(s.editing).toBe(true);
  });

  it('INPL-A01-F03 Controlled editing state', async () => {
    const s = await make({});
    s.editing = true;
    await s.updateComplete;
    const open = Boolean(field(s));
    s.editing = false;
    await s.updateComplete;
    expect(open).toBe(true);
    expect(display(s)).toBeTruthy();
    expect(s.editing).toBe(false);
  });

  it('INPL-A01-F04 Edit-mode enter and exit animation', async () => {
    const s = await make({ animation: 'fade', duration: 200 });
    s.startEdit();
    await s.updateComplete;
    expect(s.getAttribute('data-animation')).toBe('fade');
    expect(s.style.getPropertyValue('--war-in-place-editor-duration')).toBe(
      '200ms',
    );
  });

  it('INPL-A01-F05 Blur and outside-click behaviour', async () => {
    const s = await make({});
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await leave(s);
    expect(s.value).toBe('Grace');
    expect(s.editing).toBe(false);
  });

  it('INPL-A01-F06 Keyboard save and cancel', async () => {
    const s = await make({});
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await press(s, 'Enter');
    const saved = s.value;
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Other');
    await press(s, 'Escape');
    expect(saved).toBe('Grace');
    expect(s.value).toBe('Grace');
    expect(s.editing).toBe(false);
  });

  it('INPL-A01-F07 Focus and selection on start', async () => {
    const s = await make({ selectOnStart: 'end', value: 'hello' });
    s.startEdit();
    await settle(s);
    expect(field(s).value).toBe('hello');
    expect(field(s).selectionStart).toBe(5);
    expect(field(s).selectionEnd).toBe(5);
  });

  it('INPL-A01-F08 Only one editor at a time', async () => {
    const s = await make({});
    s.group = 'team';
    const other = await peer(s, { group: 'team', value: 'Grace' });
    s.startEdit();
    await s.updateComplete;
    other.startEdit();
    await s.updateComplete;
    expect(s.editing).toBe(false);
    expect(other.editing).toBe(true);
  });

  it('INPL-A01-F09 Read-only, disabled and permission states', async () => {
    const s = await make({ readOnly: true });
    display(s).click();
    await s.updateComplete;
    const wasReadOnly = s.editing;
    s.readOnly = false;
    s.disabled = true;
    s.disabledReason = 'Locked by an admin';
    await s.updateComplete;
    expect(wasReadOnly).toBe(false);
    expect(s.startEdit()).toBe(false);
    expect(s.blockedReason).toBe('Locked by an admin');
    expect(display(s).getAttribute('aria-disabled')).toBe('true');
  });

  it('INPL-A01-F10 Edit hints and affordance', async () => {
    const s = await make({
      hint: 'Click to edit the name',
      showIcon: true,
      value: '',
      emptyText: 'Add a name',
    });
    await s.updateComplete;
    expect(shadowText(s)).toContain('Click to edit the name');
    expect(s.shadowRoot?.querySelector('.icon')).toBeTruthy();
    expect(display(s).getAttribute('aria-label')).toContain('Add a name');
  });

  it('INPL-A01-F11 Edit-all and view-all modes', async () => {
    const s = await make({});
    const other = await peer(s, { value: 'Grace' });
    Editor().editAll([s, other]);
    await s.updateComplete;
    const both = s.editing && other.editing;
    Editor().cancelAll([s, other]);
    await s.updateComplete;
    expect(both).toBe(true);
    expect(s.editing || other.editing).toBe(false);
  });

  it('INPL-A01-F12 Programmatic API for lifecycle', async () => {
    const s = await make({});
    const reasons: string[] = [];
    s.addEventListener('war-editend', (event) =>
      reasons.push((event as CustomEvent<{ reason: string }>).detail.reason),
    );
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await s.save();
    s.startEdit();
    await s.updateComplete;
    s.cancel();
    expect(reasons).toEqual(['save', 'cancel']);
    expect(s.value).toBe('Grace');
  });
});
