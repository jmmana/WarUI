import { afterEach, describe, expect, it } from 'vitest';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
  display,
  field,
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

describe('A07 features', () => {
  it('INPL-A07-F01 Role and accessible name', async () => {
    const s = await make({ label: 'Full name', hint: 'Press Enter to rename' });
    await s.updateComplete;
    const name = display(s).getAttribute('aria-label');
    const described = display(s).getAttribute('aria-describedby');
    const hintText = s.shadowRoot?.querySelector('#hint')?.textContent;
    s.startEdit();
    await s.updateComplete;
    expect(name).toContain('Full name');
    expect(described).toBe('hint');
    expect(hintText).toBe('Press Enter to rename');
    expect(field(s).getAttribute('aria-label')).toBe('Full name');
  });

  it('INPL-A07-F02 Keyboard map', async () => {
    const s = await make({ showKeymap: true, keymap: { F2: 'Rename' } });
    await s.updateComplete;
    const keys = s.keys;
    expect(keys.F2).toBe('Rename');
    expect(Object.keys(keys).join(' ')).toContain('Enter');
    expect(s.shadowRoot?.querySelector('[part=keymap]')?.textContent).toContain(
      'Rename',
    );
  });

  it('INPL-A07-F03 Focus management', async () => {
    const s = await make({});
    s.startEdit();
    await settle(s);
    const inField = s.shadowRoot?.activeElement === field(s);
    s.cancel();
    await settle(s);
    const back = s.shadowRoot?.activeElement === display(s);
    expect(inField).toBe(true);
    expect(back).toBe(true);
  });

  it('INPL-A07-F04 Screen-reader announcements', async () => {
    const s = await make({ announceLevel: 'verbose' });
    const messages: string[] = [];
    s.addEventListener('war-announce', (event) =>
      messages.push((event as CustomEvent<{ message: string }>).detail.message),
    );
    s.startEdit();
    await s.updateComplete;
    await typeInto(s, 'Grace');
    await s.save();
    const count = messages.length;
    s.announceLevel = 'off';
    s.startEdit();
    await s.updateComplete;
    s.cancel();
    expect(messages).toContain('Editing Name');
    expect(messages).toContain('Saved');
    expect(messages).toHaveLength(count);
  });

  it('INPL-A07-F05 Data as text alternative', async () => {
    const s = await make({ textAlternative: 'sr-only' });
    await s.updateComplete;
    const text = s.shadowRoot
      ?.querySelector('[part=text-alternative]')
      ?.textContent?.trim();
    const spoken = s.describe();
    s.textAlternative = 'hidden';
    await s.updateComplete;
    expect(text).toBe('Name: Ada Lovelace');
    expect(spoken).toBe('Name: Ada Lovelace');
    expect(s.shadowRoot?.querySelector('[part=text-alternative]')).toBeNull();
  });

  it('INPL-A07-F06 Item-level semantics', async () => {
    const s = await make({ ariaPosinset: 2, ariaSetsize: 5 });
    await s.updateComplete;
    expect(display(s).getAttribute('aria-posinset')).toBe('2');
    expect(display(s).getAttribute('aria-setsize')).toBe('5');
  });

  it('INPL-A07-F07 Pointer-free alternatives', async () => {
    const s = await make({});
    let starts = 0;
    s.addEventListener('war-editstart', () => starts++);
    for (const key of ['Enter', ' ', 'F2']) {
      display(s).dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      await s.updateComplete;
      s.cancel();
      await s.updateComplete;
    }
    expect(starts).toBe(3);
  });

  it('INPL-A07-F08 Tooltips and hover content', async () => {
    const s = await make({
      tooltip: 'Rename this',
      showOnFocus: true,
      disabled: true,
      disabledReason: 'No access',
    });
    await s.updateComplete;
    expect(display(s).getAttribute('title')).toBe('Rename this');
    expect(shadowText(s)).toContain('No access');
  });

  it('INPL-A07-F09 High contrast and forced colours', async () => {
    const s = await make({ forcedColors: 'active' });
    await s.updateComplete;
    expect(
      s.shadowRoot?.querySelector('.kit')?.getAttribute('data-forced'),
    ).toBe('active');
  });

  it('INPL-A07-F10 Reduced motion', async () => {
    const s = await make({ motion: 'reduce' });
    await s.updateComplete;
    expect(
      s.shadowRoot?.querySelector('.kit')?.getAttribute('data-motion'),
    ).toBe('reduce');
  });

  it('INPL-A07-F11 Touch and magnification', async () => {
    const s = await make({ touchTargets: 'large', size: 'lg' });
    await s.updateComplete;
    expect(
      s.shadowRoot?.querySelector('.kit')?.getAttribute('data-touch'),
    ).toBe('large');
    expect(s.getAttribute('size')).toBe('lg');
  });

  it('INPL-A07-F12 Descriptions of change over time', async () => {
    const s = await make({});
    s.startEdit();
    await s.updateComplete;
    s.cancel();
    await s.updateComplete;
    const summary = s.describeChanges();
    expect(summary).toContain('editing');
    expect(summary).toContain('display');
  });
});
