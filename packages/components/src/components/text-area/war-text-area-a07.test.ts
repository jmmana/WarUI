import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode, WarUITestMode } from '../../base/dev-warn.js';
import {
  registerWarTextArea,
  type WarTextArea,
  type WarTextAreaAnnounceDetail,
  type WarTextAreaChangeSummaryDetail,
  type WarTextAreaKeydownDetail,
} from './war-text-area.js';

registerWarTextArea();

async function mount(
  htmlStr = '<war-text-area></war-text-area>',
): Promise<WarTextArea> {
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

function typeIn(
  ta: HTMLTextAreaElement,
  nextValue: string,
  caret?: number,
): void {
  ta.value = nextValue;
  const pos = caret ?? nextValue.length;
  ta.setSelectionRange(pos, pos);
  ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
  vi.useRealTimers();
  setDevMode(false);
  WarUITestMode.silentWarnings = false;
  WarUITestMode.instantTransitions = false;
});

describe('WarTextArea (TEXTAREA-A07)', () => {
  describe('TEXTA-A07-F01 — Role and accessible name', () => {
    it('computes accessibleName and accessibleDescription from label, aria-label, aria-labelledby, aria-describedby, and title', async () => {
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <span id="ext-lbl">Project summary</span>
        <span id="ext-desc">Keep under two paragraphs</span>
        <war-text-area
          aria-labelledby="ext-lbl"
          aria-describedby="ext-desc"
          value="Draft notes"
          max-length="200"
          required
        ></war-text-area>
      `;
      document.body.append(wrap);
      const el = wrap.querySelector('war-text-area') as WarTextArea;
      await el.updateComplete;
      const ta = getTextarea(el);

      expect(ta.getAttribute('aria-multiline')).toBe('true');
      expect(el.accessibleName).toBe('Project summary');
      expect(ta.getAttribute('aria-labelledby')).toBeTruthy();
      expect(ta.getAttribute('aria-describedby')).toBeTruthy();
      expect(el.accessibleDescription).toContain('Project summary');
      expect(el.accessibleDescription).toContain('11 characters');
      expect(el.accessibleDescription).toContain('max 200 characters');
      expect(el.accessibleDescription).toContain('Keep under two paragraphs');

      // Edge cases: hidden label, long label, changing label
      el.ariaLabelledby = null;
      el.label = 'A'.repeat(120);
      el.hideLabel = true;
      await el.updateComplete;
      const labelEl = el.shadowRoot?.querySelector('label');
      expect(labelEl?.classList.contains('sr-only')).toBe(true);
      expect(el.accessibleName).toBe('A'.repeat(120));

      el.label = 'Updated label';
      await el.updateComplete;
      expect(el.accessibleName).toBe('Updated label');

      // Title fallback
      const titled = await mount('<war-text-area title="Quick memo"></war-text-area>');
      expect(titled.accessibleName).toBe('Quick memo');
      expect(getTextarea(titled).getAttribute('aria-label')).toBe('Quick memo');
    });

    it('reports a missing label in development mode once', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      setDevMode(true);

      const unnamed = await mount('<war-text-area></war-text-area>');
      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy.mock.calls[0]?.[0]).toContain('[war-text-area]');

      unnamed.label = 'Now labelled';
      await unnamed.updateComplete;
      expect(warnSpy).toHaveBeenCalledTimes(1);

      warnSpy.mockRestore();
    });
  });

  describe('TEXTA-A07-F02 — Keyboard map', () => {
    it('publishes active keymap, avoids hijacking browser find when disabled, and handles IME and held keys', async () => {
      const el = await mount(
        '<war-text-area label="Editor" shortcuts tab-behavior="indent" tooltip="Help text"></war-text-area>',
      );
      const ta = getTextarea(el);
      const events: WarTextAreaKeydownDetail[] = [];
      el.addEventListener('war-text-area-keydown', (e) => {
        events.push((e as CustomEvent<WarTextAreaKeydownDetail>).detail);
      });

      const ids = el.keymap.map((entry) => entry.id);
      expect(ids).toContain('type');
      expect(ids).toContain('select');
      expect(ids).toContain('indent');
      expect(ids).toContain('escape-tab');
      expect(ids).toContain('undo');
      expect(ids).toContain('bold');
      expect(ids).toContain('tooltip');
      expect(ids).not.toContain('find');
      expect(el.keyHelp).toContain('Ctrl/Cmd+B');

      // Browser Ctrl+F is not prevented when findEnabled is false
      const ctrlF = new KeyboardEvent('keydown', {
        key: 'f',
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      });
      ta.dispatchEvent(ctrlF);
      expect(ctrlF.defaultPrevented).toBe(false);

      // Enable findEnabled -> Ctrl+F appears in keymap and opens find bar
      el.findEnabled = true;
      await el.updateComplete;
      expect(el.keymap.some((entry) => entry.id === 'find')).toBe(true);

      const ctrlF2 = new KeyboardEvent('keydown', {
        key: 'f',
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      });
      ta.dispatchEvent(ctrlF2);
      expect(ctrlF2.defaultPrevented).toBe(true);
      expect(events.at(-1)?.action).toBe('find');

      // IME composition input is never intercepted
      const imeKey = new KeyboardEvent('keydown', {
        key: 'z',
        ctrlKey: true,
        isComposing: true,
        bubbles: true,
        cancelable: true,
      });
      ta.dispatchEvent(imeKey);
      expect(imeKey.defaultPrevented).toBe(false);
      expect(events.at(-1)?.isComposing).toBe(true);

      // Held key (repeat: true) does not toggle tooltip repeatedly
      const repeatF1 = new KeyboardEvent('keydown', {
        key: 'F1',
        repeat: true,
        bubbles: true,
        cancelable: true,
      });
      ta.dispatchEvent(repeatF1);
      expect(repeatF1.defaultPrevented).toBe(false);
    });
  });

  describe('TEXTA-A07-F03 — Focus management', () => {
    it('focuses inner textarea with focus-visible, restores focus when popups close/remove, avoids traps and double announcements', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area label="Comment" tab-behavior="indent" emoji-picker></war-text-area>',
      );
      const ta = getTextarea(el);
      const container = el.shadowRoot?.querySelector('[part="container"]');

      el.focus();
      await el.updateComplete;
      expect(el.shadowRoot?.activeElement).toBe(ta);
      expect(container?.classList.contains('focus-visible')).toBe(true);

      // Calling focus() again while already focused must not announce twice
      const announced: string[] = [];
      el.addEventListener('war-text-area-announce', (e) => {
        announced.push((e as CustomEvent<WarTextAreaAnnounceDetail>).detail.message);
      });
      el.focus();
      vi.advanceTimersByTime(200);
      expect(announced).toHaveLength(1);
      expect(announced[0]).toBe('Comment focused');

      // Escape releases Tab trap without trapping keyboard
      const escTab = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      ta.dispatchEvent(escTab);
      expect(escTab.defaultPrevented).toBe(true);
      const nextTab = new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true,
      });
      ta.dispatchEvent(nextTab);
      expect(nextTab.defaultPrevented).toBe(false);

      // Popup removal restores focus to textarea without crashing or dropping focus
      const emojiBtn = el.shadowRoot?.querySelector(
        '[part="emoji-button"]',
      ) as HTMLButtonElement | null;
      emojiBtn?.click();
      await el.updateComplete;
      const emojiSearch = el.shadowRoot?.querySelector(
        '[part="emoji-search"]',
      ) as HTMLInputElement | null;
      emojiSearch?.focus();
      expect(el.shadowRoot?.activeElement).toBe(emojiSearch);

      el.emojiPicker = false;
      await el.updateComplete;
      expect(el.shadowRoot?.activeElement).toBe(ta);

      // Disabled element safely ignores focus()
      el.disabled = true;
      await el.updateComplete;
      expect(() => el.focus()).not.toThrow();
    });
  });

  describe('TEXTA-A07-F04 — Screen-reader announcements', () => {
    it('groups bursts into a single polite live region message and supports off, brief, and verbose levels', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area label="Notes"></war-text-area>');
      const events: WarTextAreaAnnounceDetail[] = [];
      el.addEventListener('war-text-area-announce', (e) => {
        events.push((e as CustomEvent<WarTextAreaAnnounceDetail>).detail);
      });

      el.announce('Line 2 added');
      el.announce('2 of 10 remaining');
      el.announce('Line 2 added');
      el.announce('   ');
      vi.advanceTimersByTime(150);

      const region = document.body.querySelectorAll('[data-war-live-region]');
      expect(region).toHaveLength(1);
      expect(region[0]?.getAttribute('aria-live')).toBe('polite');
      expect(region[0]?.textContent).toBe('Line 2 added. 2 of 10 remaining');
      expect(events.at(-1)?.message).toBe('Line 2 added. 2 of 10 remaining');

      // Muted mode ('off') suppresses announcements
      el.announceLevel = 'off';
      await el.updateComplete;
      el.announce('Should stay silent');
      vi.advanceTimersByTime(200);
      expect(region[0]?.textContent).toBe('Line 2 added. 2 of 10 remaining');

      // Verbose mode announces line changes automatically
      el.announceLevel = 'verbose';
      await el.updateComplete;
      typeIn(getTextarea(el), 'First line\nSecond line');
      await el.updateComplete;
      vi.advanceTimersByTime(200);
      expect(region[0]?.textContent).toContain('2 lines');
    });
  });

  describe('TEXTA-A07-F05 — Data as text alternative', () => {
    it('exposes describe() and textAlternative in hidden, assistive, and visible modes linked via aria-describedby', async () => {
      const el = await mount(
        '<war-text-area label="Release notes" max-length="500" value="Initial item"></war-text-area>',
      );
      const ta = getTextarea(el);

      expect(el.textAlternative).toBe('hidden');
      expect(el.shadowRoot?.querySelector('[part="text-alternative"]')).toBeNull();
      expect(el.describe()).toContain('Release notes');
      expect(el.describe()).toContain('12 characters, 1 line');
      expect(el.describe()).toContain('max 500 characters');

      el.textAlternative = 'assistive';
      await el.updateComplete;
      const assistiveEl = el.shadowRoot?.querySelector('[part="text-alternative"]');
      expect(assistiveEl).not.toBeNull();
      expect(assistiveEl?.classList.contains('sr-only')).toBe(true);
      expect(ta.getAttribute('aria-describedby')).toContain(assistiveEl?.id);

      el.textAlternative = 'visible';
      await el.updateComplete;
      const visibleEl = el.shadowRoot?.querySelector('[part="text-alternative"]');
      expect(visibleEl?.classList.contains('sr-only')).toBe(false);
      expect(visibleEl?.textContent?.trim()).toBe(el.describe());

      // Edge cases: empty and very large data
      el.value = '';
      await el.updateComplete;
      expect(el.describe()).toContain('Empty');

      el.value = 'Z'.repeat(1000);
      await el.updateComplete;
      expect(el.describe()).toContain('1000 total characters');
    });
  });

  describe('TEXTA-A07-F06 — Item-level semantics', () => {
    it('exposes line items with name, value, aria-posinset, aria-setsize, level, and state, and windows large lists', async () => {
      const el = await mount(
        '<war-text-area label="Script" max-line-length="10"></war-text-area>',
      );
      el.value = '# Title\n  Indented\nToo long line here';
      await el.updateComplete;

      const items = el.getLineItems();
      expect(items).toHaveLength(3);
      expect(items[0]?.name).toBe('Line 1');
      expect(items[0]?.position).toBe(1);
      expect(items[0]?.setSize).toBe(3);
      expect(items[0]?.level).toBe(1);
      expect(items[0]?.group).toBe('Heading 1');
      expect(items[2]?.invalid).toBe(true);
      expect(items[2]?.state).toBe('error');

      const domItems = el.shadowRoot?.querySelectorAll(
        '[part="line-items"] [role="listitem"]',
      );
      expect(domItems).toHaveLength(3);
      expect(domItems?.[1]?.getAttribute('aria-posinset')).toBe('2');
      expect(domItems?.[1]?.getAttribute('aria-setsize')).toBe('3');
      expect(domItems?.[2]?.getAttribute('aria-invalid')).toBe('true');

      // selectLine moves caret and updates active item
      expect(el.selectLine(2)).toBe(true);
      await el.updateComplete;
      expect((await el.getItemState()).activeLine).toBe(2);

      // Very many items: DOM windowed while preserving true aria-setsize
      el.value = Array.from({ length: 160 }, (_, i) => `Row ${i + 1}`).join('\n');
      await el.updateComplete;
      const manyDom = el.shadowRoot?.querySelectorAll(
        '[part="line-items"] [role="listitem"]',
      );
      expect(manyDom?.length).toBeLessThanOrEqual(100);
      expect(manyDom?.[0]?.getAttribute('aria-setsize')).toBe('160');
    });
  });

  describe('TEXTA-A07-F07 — Pointer-free alternatives', () => {
    it('documents keyboard/button alternatives with steps and keeps actions working when pointerDisabled is true', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area label="Notes" resize="both" drop-text tooltip="Tip" clearable pointer-disabled></war-text-area>',
      );
      const alts = (await el.getKeyboardAlternatives());
      expect(alts.some((a) => a.id === 'resize-drag' && a.steps.length >= 2)).toBe(
        true,
      );
      expect(alts.some((a) => a.id === 'file-drop' && a.buttonLabel)).toBe(true);
      expect(alts.some((a) => a.id === 'hover-tooltip')).toBe(true);

      // Pointer drag on resize handle is blocked when pointerDisabled is true
      const handle = el.shadowRoot?.querySelector(
        '[part="resize-handle"]',
      ) as HTMLButtonElement;
      const resizeEvents: number[] = [];
      el.addEventListener('war-text-area-resize', () => resizeEvents.push(1));

      handle.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          clientX: 100,
          clientY: 100,
          bubbles: true,
        }),
      );
      handle.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 1,
          clientX: 140,
          clientY: 160,
          bubbles: true,
        }),
      );
      expect(resizeEvents).toHaveLength(0);

      // Keyboard resize still works and announces new dimensions
      handle.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      expect(resizeEvents).toHaveLength(1);
      vi.advanceTimersByTime(160);
      expect(
        document.body.querySelector('[data-war-live-region]')?.textContent,
      ).toContain('pixels');

      // Escape cancels resize step politely
      handle.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      vi.advanceTimersByTime(160);
      expect(
        document.body.querySelector('[data-war-live-region]')?.textContent,
      ).toContain('cancelled');
    });
  });

  describe('TEXTA-A07-F08 — Tooltips and hover content', () => {
    it('shows tooltip on focus and hover, persists while hovered, dismisses on Escape, and closes overlapping tooltips', async () => {
      vi.useFakeTimers();
      const first = await mount(
        '<war-text-area label="First" tooltip="Use Markdown formatting" tooltip-delay="50"></war-text-area>',
      );
      const second = await mount(
        '<war-text-area label="Second" tooltip="Second field help"></war-text-area>',
      );
      const ta1 = getTextarea(first);
      const tip1 = first.shadowRoot?.querySelector(
        '[part="tooltip"]',
      ) as HTMLElement;
      const container1 = first.shadowRoot?.querySelector(
        '[part="container"]',
      ) as HTMLElement;

      expect(tip1.getAttribute('role')).toBe('tooltip');
      expect(ta1.getAttribute('aria-describedby')).toContain(tip1.id);
      expect(tip1.hidden).toBe(true);

      // Appears on focus when showOnFocus is true
      ta1.dispatchEvent(new FocusEvent('focus'));
      await first.updateComplete;
      expect(tip1.hidden).toBe(false);

      // Dismissible via Escape without blurring textarea
      ta1.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        }),
      );
      await first.updateComplete;
      expect(tip1.hidden).toBe(true);

      // Re-open via F1 key
      ta1.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'F1',
          bubbles: true,
          cancelable: true,
        }),
      );
      await first.updateComplete;
      expect(tip1.hidden).toBe(false);

      // Opening second tooltip closes first (no overlapping tooltips)
      getTextarea(second).dispatchEvent(new FocusEvent('focus'));
      await first.updateComplete;
      await second.updateComplete;
      expect(tip1.hidden).toBe(true);

      // Hover opens and persists while tooltip itself is hovered
      first.showOnFocus = false;
      ta1.dispatchEvent(new FocusEvent('blur'));
      container1.dispatchEvent(new PointerEvent('pointerenter'));
      vi.advanceTimersByTime(60);
      await first.updateComplete;
      expect(tip1.hidden).toBe(false);

      tip1.dispatchEvent(new PointerEvent('pointerenter'));
      container1.dispatchEvent(new PointerEvent('pointerleave'));
      vi.advanceTimersByTime(150);
      await first.updateComplete;
      expect(tip1.hidden).toBe(false);
    });
  });

  describe('TEXTA-A07-F09 — High contrast and forced colours', () => {
    it('supports forced-colors preview and uses system color rules and non-color category cues', async () => {
      const el = await mount(
        '<war-text-area label="Status" forced-colors error="Required field"></war-text-area>',
      );
      expect(el.hasAttribute('forced-colors')).toBe(true);
      expect(el.shadowRoot?.querySelector('[part="error"] svg')).toBeTruthy();

      const cssText = (el.constructor as typeof WarTextArea).styles
        .map((s) => (typeof s === 'object' && s && 'cssText' in s ? String(s.cssText) : ''))
        .join('\n');
      expect(cssText).toContain('@media (forced-colors: active)');
      expect(cssText).toContain(':host([forced-colors])');
      expect(cssText).toContain('CanvasText');
      expect(cssText).toContain('Highlight');
      expect(cssText).toContain('::selection');
    });
  });

  describe('TEXTA-A07-F10 — Reduced motion', () => {
    it('honors system prefers-reduced-motion and supports manual auto/reduce/full overrides', async () => {
      const matchMediaMock = vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      });
      vi.stubGlobal('matchMedia', matchMediaMock);

      const el = await mount('<war-text-area label="Motion"></war-text-area>');
      const base = el.shadowRoot?.querySelector('[part="base"]');
      expect(el.motion).toBe('auto');
      expect(el.isMotionReduced).toBe(true);
      expect(base?.classList.contains('motion-reduced')).toBe(true);

      // Manual override: full
      el.motion = 'full';
      await el.updateComplete;
      expect(el.isMotionReduced).toBe(false);
      expect(base?.classList.contains('motion-full')).toBe(true);

      // Manual override: reduce
      el.motion = 'reduce';
      await el.updateComplete;
      expect(el.isMotionReduced).toBe(true);
      expect(base?.classList.contains('motion-reduced')).toBe(true);

      vi.unstubAllGlobals();
    });
  });

  describe('TEXTA-A07-F11 — Touch and magnification', () => {
    it('enlarges interactive targets with touch-targets and wraps layout cleanly across sizes', async () => {
      const el = await mount(
        '<war-text-area label="Zoomable" touch-targets size="lg" clearable copy-button></war-text-area>',
      );
      const base = el.shadowRoot?.querySelector('[part="base"]');
      expect(el.touchTargets).toBe(true);
      expect(el.hasAttribute('touch-targets')).toBe(true);
      expect(base?.classList.contains('touch-targets')).toBe(true);
      expect(base?.classList.contains('size-lg')).toBe(true);

      const cssText = (el.constructor as typeof WarTextArea).styles
        .map((s) => (typeof s === 'object' && s && 'cssText' in s ? String(s.cssText) : ''))
        .join('\n');
      expect(cssText).toContain(':host([touch-targets])');
      expect(cssText).toContain('--_control-min: 44px');
    });
  });

  describe('TEXTA-A07-F12 — Descriptions of change over time', () => {
    it('summarises line-level and state changes on demand, collapses rapid updates, and announces politely', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area label="Changelog" value="Line A"></war-text-area>',
      );
      const summaries: WarTextAreaChangeSummaryDetail[] = [];
      el.addEventListener('war-text-area-change-summary', (e) => {
        summaries.push(
          (e as CustomEvent<WarTextAreaChangeSummaryDetail>).detail,
        );
      });

      // No change since initial render
      expect((await el.describeChanges({ announce: false }))).toBe('No changes.');
      expect(el.changeSummary).toBe('No changes.');

      // Rapid updates collapse into one net summary
      el.value = 'Line A edited';
      await el.updateComplete;
      el.value = 'Line A edited\nLine B added';
      await el.updateComplete;

      const summary = (await el.describeChanges());
      expect(summary).toContain('Changelog:');
      expect(summary).toContain('line 1 changed');
      expect(summary).toContain('added 1 line');
      expect(el.changeSummary).toBe(summary);
      expect(summaries.at(-1)?.changed).toBe(true);

      vi.advanceTimersByTime(160);
      expect(
        document.body.querySelector('[data-war-live-region]')?.textContent,
      ).toContain('line 1 changed');

      // Calling again with no further edits returns No changes.
      expect((await el.describeChanges({ announce: false }))).toBe('No changes.');
    });
  });
});
