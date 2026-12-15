import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  registerWarTextArea,
  type WarTextArea,
  type WarTextAreaChangeDetail,
  type WarTextAreaInputDetail,
  type WarTextAreaResizeDetail,
  type WarTextAreaSelectDetail,
} from './war-text-area.js';
// Spanish is an explicit import: the text-area texts in `es`.
import './locales/es.js';

registerWarTextArea();

async function mount(htmlStr = '<war-text-area></war-text-area>'): Promise<WarTextArea> {
  const container = document.createElement('div');
  container.innerHTML = htmlStr;
  document.body.append(container);
  const el = container.querySelector('war-text-area') as WarTextArea;
  await el.updateComplete;
  return el;
}

function getTextarea(el: WarTextArea): HTMLTextAreaElement {
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) throw new Error('Expected inner textarea');
  return ta;
}

function typeIn(ta: HTMLTextAreaElement, nextValue: string, caret?: number): void {
  ta.value = nextValue;
  const pos = caret ?? nextValue.length;
  ta.setSelectionRange(pos, pos);
  ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('WarTextArea (TEXTAREA-A01)', () => {
  describe('TEXTA-A01-F01 — Value and input events', () => {
    it('holds typed text, emits input on every edit and change on commit', async () => {
      const el = await mount('<war-text-area label="Feedback"></war-text-area>');
      const ta = getTextarea(el);
      const inputs: WarTextAreaInputDetail[] = [];
      const changes: WarTextAreaChangeDetail[] = [];

      el.addEventListener('war-text-area-input', (e) =>
        inputs.push((e as CustomEvent<WarTextAreaInputDetail>).detail),
      );
      el.addEventListener('war-text-area-change', (e) =>
        changes.push((e as CustomEvent<WarTextAreaChangeDetail>).detail),
      );

      typeIn(ta, 'Hello');
      typeIn(ta, 'Hello world');
      expect(el.value).toBe('Hello world');
      expect(inputs).toHaveLength(2);
      expect(inputs[0]).toEqual({
        value: 'Hello',
        previousValue: '',
        programmatic: false,
        source: 'user',
      });
      expect(inputs[1]).toEqual({
        value: 'Hello world',
        previousValue: 'Hello',
        programmatic: false,
        source: 'user',
      });
      expect(changes).toHaveLength(0);

      ta.dispatchEvent(new Event('change', { bubbles: true }));
      expect(changes).toHaveLength(1);
      expect(changes[0]).toEqual({
        value: 'Hello world',
        previousValue: '',
        programmatic: false,
        source: 'user',
      });
    });

    it('handles empty, very long, and pasted values and marks programmatic changes', async () => {
      const el = await mount();
      const ta = getTextarea(el);
      const inputs: WarTextAreaInputDetail[] = [];
      el.addEventListener('war-text-area-input', (e) =>
        inputs.push((e as CustomEvent<WarTextAreaInputDetail>).detail),
      );

      const longText = 'A'.repeat(20_000);
      typeIn(ta, longText);
      expect(el.value.length).toBe(20_000);

      typeIn(ta, '');
      expect(el.value).toBe('');

      el.setValue('From script');
      expect(el.value).toBe('From script');
      expect(inputs.at(-1)?.programmatic).toBe(true);
      expect(inputs.at(-1)?.source).toBe('programmatic');
    });

    it('always provides an accessible name', async () => {
      const unnamed = await mount();
      expect(getTextarea(unnamed).getAttribute('aria-label')).toBe('Text area');

      const labelled = await mount('<war-text-area label="Notes"></war-text-area>');
      const labelEl = labelled.shadowRoot?.querySelector('label');
      expect(labelEl?.textContent?.trim()).toBe('Notes');
      expect(labelEl?.getAttribute('for')).toBe(getTextarea(labelled).id);
    });
  });

  describe('TEXTA-A01-F02 — Rows and minimum height', () => {
    it('sets visible rows, respects minRows, clamps zero/huge values, and updates live', async () => {
      const el = await mount('<war-text-area rows="4" min-rows="2"></war-text-area>');
      const ta = getTextarea(el);
      expect(ta.getAttribute('rows')).toBe('4');
      expect(ta.getAttribute('aria-multiline')).toBe('true');

      el.rows = 1;
      el.minRows = 5;
      await el.updateComplete;
      expect(ta.getAttribute('rows')).toBe('5');

      el.rows = 0;
      el.minRows = undefined;
      await el.updateComplete;
      expect(ta.getAttribute('rows')).toBe('1');

      el.rows = 99999;
      await el.updateComplete;
      expect(ta.getAttribute('rows')).toBe('200');
    });
  });

  describe('TEXTA-A01-F03 — Auto-grow with a limit', () => {
    it('grows with content up to maxRows, scrolls when exceeded, and shrinks back', async () => {
      const el = await mount(
        '<war-text-area auto-grow rows="2" max-rows="4"></war-text-area>',
      );
      const ta = getTextarea(el);

      let mockScrollHeight = 80;
      Object.defineProperty(ta, 'scrollHeight', {
        configurable: true,
        get: () => mockScrollHeight,
      });

      typeIn(ta, 'Line 1\nLine 2\nLine 3');
      await el.updateComplete;
      expect(ta.style.height).toBe('80px');
      expect(ta.style.overflowY).toBe('hidden');

      mockScrollHeight = 300;
      typeIn(ta, 'Line 1\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6');
      await el.updateComplete;
      // 4 rows * 24px fallback + 16px padding = 112px
      expect(Number.parseInt(ta.style.height, 10)).toBeLessThan(300);
      expect(ta.style.overflowY).toBe('auto');

      mockScrollHeight = 40;
      typeIn(ta, 'Short');
      await el.updateComplete;
      expect(Number.parseInt(ta.style.height, 10)).toBeLessThanOrEqual(80);
      expect(ta.style.overflowY).toBe('hidden');

      // Growth must not announce to live regions
      const liveRegion = document.body.querySelector('[data-war-live-region]');
      expect(liveRegion?.textContent ?? '').toBe('');
    });
  });

  describe('TEXTA-A01-F04 — Resize handle and direction', () => {
    it('supports configurable direction, pointer drag with limits, RTL, and keyboard alternative', async () => {
      const el = await mount(
        '<war-text-area resize="both" min-height="80px" max-height="200px" min-width="120px" max-width="360px"></war-text-area>',
      );
      const handle = el.shadowRoot?.querySelector<HTMLButtonElement>('[part="resize-handle"]');
      expect(handle).toBeTruthy();

      const resizes: WarTextAreaResizeDetail[] = [];
      el.addEventListener('war-text-area-resize', (e) =>
        resizes.push((e as CustomEvent<WarTextAreaResizeDetail>).detail),
      );

      // Pointer drag (works for mouse and touch)
      handle!.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          clientX: 100,
          clientY: 100,
          bubbles: true,
        }),
      );
      handle!.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 1,
          clientX: 150,
          clientY: 260,
          bubbles: true,
        }),
      );
      handle!.dispatchEvent(
        new PointerEvent('pointerup', { pointerId: 1, bubbles: true }),
      );
      await el.updateComplete;

      expect(resizes.length).toBeGreaterThan(0);
      expect(resizes.at(-1)?.height).toBe(200); // clamped to maxHeight

      // Keyboard alternative
      handle!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }),
      );
      await el.updateComplete;
      expect(resizes.at(-1)?.height).toBe(184);

      handle!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
      );
      await el.updateComplete;
      expect(resizes.at(-1)).toEqual({ width: 0, height: 0 });

      // resize="none" hides handle
      el.resize = 'none';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="resize-handle"]')).toBeNull();
    });
  });

  describe('TEXTA-A01-F05 — Fixed and fluid width', () => {
    it('supports fluid width, fixed cols, and wrap modes live', async () => {
      const el = await mount('<war-text-area></war-text-area>');
      const ta = getTextarea(el);
      expect(ta.hasAttribute('cols')).toBe(false);
      expect(ta.getAttribute('wrap')).toBe('soft');
      expect(ta.classList.contains('wrap-on')).toBe(true);

      el.cols = 40;
      el.wrap = 'off';
      await el.updateComplete;
      expect(ta.getAttribute('cols')).toBe('40');
      expect(ta.classList.contains('fixed-cols')).toBe(true);
      expect(ta.getAttribute('wrap')).toBe('off');
      expect(ta.classList.contains('wrap-off')).toBe(true);
    });
  });

  describe('TEXTA-A01-F06 — Initial value and reset', () => {
    it('applies defaultValue, restores on reset with one change event, and announces reset', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area default-value="Template text"></war-text-area>',
      );
      expect(el.value).toBe('Template text');
      expect(el.dirty).toBe(false);

      const ta = getTextarea(el);
      typeIn(ta, 'Edited text');
      expect(el.dirty).toBe(true);

      const changes: WarTextAreaChangeDetail[] = [];
      let resets = 0;
      el.addEventListener('war-text-area-change', (e) =>
        changes.push((e as CustomEvent<WarTextAreaChangeDetail>).detail),
      );
      el.addEventListener('war-text-area-reset', () => {
        resets += 1;
      });

      el.reset();
      expect(el.value).toBe('Template text');
      expect(el.dirty).toBe(false);
      expect(resets).toBe(1);
      expect(changes).toHaveLength(1);
      expect(changes[0]).toEqual({
        value: 'Template text',
        previousValue: 'Edited text',
        programmatic: true,
        source: 'reset',
      });

      vi.advanceTimersByTime(200);
      const liveRegion = document.body.querySelector('[data-war-live-region]');
      expect(liveRegion?.textContent).toBe('Text reset to default');
    });
  });

  describe('TEXTA-A01-F07 — Placeholder and label', () => {
    it('renders linked label, placeholder, floating label state, and localized strings', async () => {
      const el = await mount(
        '<war-text-area label="Message" placeholder="Write here" floating-label></war-text-area>',
      );
      const container = el.shadowRoot?.querySelector('[part="container"]');
      const label = el.shadowRoot?.querySelector('label');
      const ta = getTextarea(el);

      expect(label?.getAttribute('for')).toBe(ta.id);
      expect(ta.getAttribute('placeholder')).toBe('Write here');
      expect(container?.classList.contains('placement-floating')).toBe(true);
      // Placeholder is non-empty so label floats to avoid collision
      expect(container?.classList.contains('floated')).toBe(true);

      el.placeholder = '';
      await el.updateComplete;
      expect(container?.classList.contains('floated')).toBe(false);

      ta.dispatchEvent(new FocusEvent('focus'));
      await el.updateComplete;
      expect(container?.classList.contains('floated')).toBe(true);

      // Spanish locale (loads async via catalog)
      const esEl = await mount('<war-text-area locale="es"></war-text-area>');
      await vi.waitFor(() => {
        expect(getTextarea(esEl).getAttribute('aria-label')).toBe('Área de texto');
      });
    });
  });

  describe('TEXTA-A01-F08 — Disabled and read-only', () => {
    it('distinguishes disabled and readOnly states and exposes reasons via aria-describedby', async () => {
      const el = await mount(
        '<war-text-area value="Submitted" readonly readonly-reason="Locked after submission"></war-text-area>',
      );
      const ta = getTextarea(el);
      const reason = el.shadowRoot?.querySelector('[part="reason"]');

      expect(ta.readOnly).toBe(true);
      expect(ta.disabled).toBe(false);
      expect(ta.getAttribute('aria-readonly')).toBe('true');
      expect(reason?.textContent?.trim()).toBe('Locked after submission');
      expect(ta.getAttribute('aria-describedby')).toBe(reason?.id);

      el.disabled = true;
      el.disabledReason = 'Form is closed';
      await el.updateComplete;
      expect(ta.disabled).toBe(true);
      expect(el.shadowRoot?.querySelector('[part="reason"]')?.textContent?.trim()).toBe(
        'Form is closed',
      );
    });
  });

  describe('TEXTA-A01-F09 — Line height and font control', () => {
    it('applies font family, size, and line height tokens', async () => {
      const el = await mount(
        '<war-text-area font-family="mono" font-size="lg" line-height="relaxed"></war-text-area>',
      );
      const ta = getTextarea(el);
      const style = ta.getAttribute('style') ?? '';
      expect(style).toContain('--war-font-family-mono');
      expect(style).toContain('--war-font-size-lg');
      expect(style).toContain('--war-line-height-relaxed');
    });
  });

  describe('TEXTA-A01-F10 — Programmatic control', () => {
    it('supports typed methods, ignores invalid input safely, and handles disconnected state', async () => {
      vi.useFakeTimers();
      const detached = document.createElement('war-text-area');
      // Before mount: safe no-ops
      expect(() => detached.focus()).not.toThrow();
      expect(() => detached.select()).not.toThrow();
      expect(() => detached.scrollToPosition(50)).not.toThrow();
      expect(() => detached.setValue(null as unknown as string)).not.toThrow();

      const el = await mount('<war-text-area label="Scripted"></war-text-area>');
      const ta = getTextarea(el);

      el.setValue('Template body');
      expect(el.value).toBe('Template body');
      el.setValue(123 as unknown as string);
      expect(el.value).toBe('Template body');

      el.focus();
      expect(el.shadowRoot?.activeElement).toBe(ta);
      vi.advanceTimersByTime(200);
      expect(document.body.querySelector('[data-war-live-region]')?.textContent).toBe(
        'Scripted focused',
      );

      el.select();
      expect(el.selectionStart).toBe(0);
      expect(el.selectionEnd).toBe('Template body'.length);

      el.scrollToPosition(40, 10);
      expect(ta.scrollTop).toBeGreaterThanOrEqual(0);

      // After removal: safe no-op
      el.remove();
      expect(() => el.focus()).not.toThrow();
      expect(() => el.select()).not.toThrow();
    });
  });

  describe('TEXTA-A01-F11 — Controlled mode', () => {
    it('lets host accept or refuse edits while preserving caret and avoiding loops', async () => {
      const el = await mount(
        '<war-text-area controlled value="abc"></war-text-area>',
      );
      const ta = getTextarea(el);
      let eventCount = 0;

      // Reject edits containing digits
      el.addEventListener('war-text-area-input', (e) => {
        eventCount += 1;
        const { value } = (e as CustomEvent<WarTextAreaInputDetail>).detail;
        if (!/\d/.test(value)) {
          el.value = value;
        }
      });

      typeIn(ta, 'ab1c', 3);
      await el.updateComplete;
      expect(el.value).toBe('abc');
      expect(ta.value).toBe('abc');
      expect(eventCount).toBe(1);

      typeIn(ta, 'abXc', 3);
      await el.updateComplete;
      expect(el.value).toBe('abXc');
      expect(ta.value).toBe('abXc');
      expect(ta.selectionStart).toBe(3);
      expect(eventCount).toBe(2);
    });

    it('waits for IME compositionend before reconciling controlled value', async () => {
      const el = await mount('<war-text-area controlled value=""></war-text-area>');
      const ta = getTextarea(el);
      const events: string[] = [];
      el.addEventListener('war-text-area-input', (e) => {
        const detail = (e as CustomEvent<WarTextAreaInputDetail>).detail;
        events.push(detail.value);
        el.value = detail.value;
      });

      ta.dispatchEvent(new CompositionEvent('compositionstart'));
      typeIn(ta, 'ni');
      expect(events).toHaveLength(0);

      ta.value = '你';
      ta.dispatchEvent(new CompositionEvent('compositionend'));
      expect(events).toEqual(['你']);
      expect(el.value).toBe('你');
    });
  });

  describe('TEXTA-A01-F12 — Focus and selection control', () => {
    it('supports autofocus, selectOnFocus, selection reporting, and survival across updates', async () => {
      const el = await mount(
        '<war-text-area autofocus select-on-focus value="Hello world"></war-text-area>',
      );
      const ta = getTextarea(el);
      expect(el.shadowRoot?.activeElement).toBe(ta);

      const selections: WarTextAreaSelectDetail[] = [];
      el.addEventListener('war-text-area-select', (e) =>
        selections.push((e as CustomEvent<WarTextAreaSelectDetail>).detail),
      );

      el.setSelectionRange(0, 5);
      expect(el.selectionStart).toBe(0);
      expect(el.selectionEnd).toBe(5);
      expect(selections.at(-1)).toEqual({
        selectionStart: 0,
        selectionEnd: 5,
        selectedText: 'Hello',
      });

      // Selection survives reactive property updates
      el.rows = 5;
      await el.updateComplete;
      expect(ta.selectionStart).toBe(0);
      expect(ta.selectionEnd).toBe(5);
    });
  });
});
