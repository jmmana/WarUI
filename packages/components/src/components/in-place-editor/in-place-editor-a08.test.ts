import { afterEach, describe, expect, it } from 'vitest';
import '../../features/runtime-theme.js';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import {
  Editor,
  display,
  field,
  settle,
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

describe('A08 features', () => {
  it('INPL-A08-F01 Design tokens', async () => {
    const s = await make({});
    s.style.setProperty('--war-in-place-editor-padding', '1rem');
    const override = s.style.getPropertyValue('--war-in-place-editor-padding');
    const css = s.exportTokens();
    expect(override).toBe('1rem');
    expect(css).toContain(':root');
  });

  it('INPL-A08-F02 Light, dark and auto themes', async () => {
    const s = await make({ theme: 'dark' });
    await s.updateComplete;
    const dark = s.resolvedTheme;
    s.theme = 'light';
    await s.updateComplete;
    expect(dark).toBe('dark');
    expect(s.resolvedTheme).toBe('light');
    expect(
      s.shadowRoot?.querySelector('.kit')?.getAttribute('data-theme'),
    ).toBe('light');
  });

  it('INPL-A08-F03 High-contrast theme', async () => {
    const s = await make({ theme: 'high-contrast' });
    await s.updateComplete;
    expect(s.resolvedTheme).toBe('high-contrast');
    expect(
      s.shadowRoot?.querySelector('.kit')?.getAttribute('data-theme'),
    ).toBe('high-contrast');
  });

  it('INPL-A08-F04 Density and size scales', async () => {
    const s = await make({ density: 'compact', size: 'sm' });
    await s.updateComplete;
    expect(s.getAttribute('density')).toBe('compact');
    expect(s.getAttribute('size')).toBe('sm');
  });

  it('INPL-A08-F05 Exposed parts', async () => {
    const s = await make({ showButtons: true });
    const parts = [display(s).getAttribute('part')];
    s.startEdit();
    await s.updateComplete;
    parts.push(field(s).getAttribute('part'));
    for (const name of ['buttons', 'save', 'cancel'])
      parts.push(
        s.shadowRoot?.querySelector(`[part=${name}]`)?.getAttribute('part') ??
          null,
      );
    expect(parts).toEqual(['display', 'editor', 'buttons', 'save', 'cancel']);
  });

  it('INPL-A08-F06 State attributes for styling', async () => {
    const s = await make({
      saveHandler: (value: unknown) =>
        new Promise((done) => setTimeout(() => done(value), 20)),
    });
    const states = [s.getAttribute('data-state')];
    s.startEdit();
    await s.updateComplete;
    states.push(s.getAttribute('data-state'));
    await typeInto(s, 'Grace');
    const pending = s.save();
    await settle(s);
    states.push(s.getAttribute('data-state'));
    await pending;
    await settle(s);
    states.push(s.getAttribute('data-state'));
    expect(states).toEqual(['display', 'editing', 'saving', 'display']);
  });

  it('INPL-A08-F07 Brand theming kit', async () => {
    const s = await make({ brand: `#${(0x3366cc).toString(16)}` });
    await s.updateComplete;
    const theme = Editor().createTheme({
      color: `#${(0x3366cc).toString(16)}`,
    });
    expect(
      s.shadowRoot?.querySelector('.kit')?.getAttribute('style'),
    ).toContain('--');
    expect(Object.keys(theme.tokens).length).toBeGreaterThan(0);
  });

  it('INPL-A08-F08 Colour scales and categorical palettes', async () => {
    const s = await make({ palette: 'okabe-ito' });
    const colours = s.swatches(4);
    expect(colours).toHaveLength(4);
    expect(new Set(colours).size).toBe(4);
  });

  it('INPL-A08-F09 Typography and number styling', async () => {
    const s = await make({ fontScale: 1.25, lineHeight: 1.8 });
    await s.updateComplete;
    const style =
      s.shadowRoot?.querySelector('.kit')?.getAttribute('style') ?? '';
    expect(style).toContain('--_font-scale:1.25');
    expect(style).toContain('line-height:1.8');
  });

  it('INPL-A08-F10 Custom templates and slots', async () => {
    const s = await make({ value: '' });
    const hole = document.createElement('span');
    hole.slot = 'empty';
    hole.textContent = 'Nothing yet';
    s.append(hole);
    await s.updateComplete;
    const slot = s.shadowRoot?.querySelector(
      'slot[name=empty]',
    ) as HTMLSlotElement;
    expect(slot).toBeTruthy();
    expect(slot.assignedNodes()).toContain(hole);
  });

  it('INPL-A08-F11 Scoped theming and inheritance', async () => {
    const s = await make({ theme: 'auto' });
    s.parentElement?.setAttribute('data-war-theme', 'dark');
    s.requestUpdate();
    await s.updateComplete;
    const scoped = s.resolvedTheme;
    s.parentElement?.setAttribute('data-war-theme', 'light');
    expect(scoped).toBe('dark');
    expect(s.resolvedTheme).toBe('light');
  });

  it('INPL-A08-F12 Token export and strict style policies', async () => {
    const s = await make({ nonce: 'abc123' });
    await s.updateComplete;
    const css = s.exportTokens(':host');
    const inline = s.shadowRoot?.querySelectorAll('[style]').length;
    expect(css).toContain(':host');
    expect(inline).toBe(0);
    expect(s.nonce).toBe('abc123');
  });
});
