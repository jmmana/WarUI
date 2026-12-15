import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  registerWarTextArea,
  type WarTextArea,
  type WarTextAreaClearDetail,
  type WarTextAreaCopyDetail,
  type WarTextAreaFullscreenDetail,
  type WarTextAreaSendDetail,
  type WarTextAreaToolbarActionDetail,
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
  vi.useRealTimers();
});

describe('WarTextArea (TEXTAREA-A04)', () => {
  describe('TEXTA-A04-F01 — Sizes and densities', () => {
    it('supports sm, md, lg sizes and comfortable/compact densities with token-driven padding and target sizing', async () => {
      const el = await mount(
        '<war-text-area size="sm" density="compact" label="Compact note"></war-text-area>',
      );
      const base = el.shadowRoot?.querySelector('[part="base"]');
      const ta = getTextarea(el);

      expect(base?.classList.contains('size-sm')).toBe(true);
      expect(base?.classList.contains('density-compact')).toBe(true);
      expect(ta.getAttribute('style')).toContain('var(--war-font-size-sm');

      el.size = 'lg';
      el.density = 'comfortable';
      await el.updateComplete;
      expect(base?.classList.contains('size-lg')).toBe(true);
      expect(base?.classList.contains('density-comfortable')).toBe(true);
      expect(ta.getAttribute('style')).toContain('var(--war-font-size-lg');

      const cssText = (
        el.constructor as typeof WarTextArea
      ).styles
        .map((s) => ('cssText' in s ? s.cssText : ''))
        .join('\n');
      expect(cssText).toContain('--war-textarea-control-min-size');
      expect(cssText).toContain('--war-textarea-touch-min-size');
    });
  });

  describe('TEXTA-A04-F02 — Variants: outlined, filled and underline', () => {
    it('switches between outlined, filled, underline, and borderless live without altering value or behavior', async () => {
      const el = await mount(
        '<war-text-area variant="filled" value="Draft content" required></war-text-area>',
      );
      const container = el.shadowRoot?.querySelector('[part="container"]');
      expect(container?.classList.contains('variant-filled')).toBe(true);

      for (const variant of [
        'underline',
        'borderless',
        'outlined',
      ] as const) {
        el.variant = variant;
        await el.updateComplete;
        expect(container?.classList.contains(`variant-${variant}`)).toBe(true);
        expect(el.value).toBe('Draft content');
        expect(el.checkValidity()).toBe(true);
      }

      el.setAttribute('variant', 'underlined');
      await el.updateComplete;
      expect(container?.classList.contains('variant-underline')).toBe(true);
    });
  });

  describe('TEXTA-A04-F03 — Prefix and suffix content', () => {
    it('renders optional prefix, suffix, and actions slots and hides empty wrappers', async () => {
      const el = await mount(`
        <war-text-area label="Reply">
          <span slot="prefix" id="pfx">To:</span>
          <button slot="suffix" type="button" id="sfx">Send</button>
          <button slot="actions" type="button" id="act">Pin</button>
        </war-text-area>
      `);
      await el.updateComplete;

      const prefixWrap = el.shadowRoot?.querySelector('.adornment-prefix');
      const suffixWrap = el.shadowRoot?.querySelector('.adornment-suffix');
      const actionsWrap = el.shadowRoot?.querySelector('[part="actions"]');
      expect(prefixWrap?.hasAttribute('hidden')).toBe(false);
      expect(suffixWrap?.hasAttribute('hidden')).toBe(false);
      expect(actionsWrap).not.toBeNull();

      const prefixSlot = prefixWrap?.querySelector('slot') as HTMLSlotElement;
      const suffixSlot = suffixWrap?.querySelector('slot') as HTMLSlotElement;
      expect(prefixSlot.assignedElements().map((n) => n.id)).toEqual(['pfx']);
      expect(suffixSlot.assignedElements().map((n) => n.id)).toEqual(['sfx']);

      const plain = await mount('<war-text-area></war-text-area>');
      expect(
        plain.shadowRoot
          ?.querySelector('.adornment-prefix')
          ?.hasAttribute('hidden'),
      ).toBe(true);
      expect(
        plain.shadowRoot
          ?.querySelector('.adornment-suffix')
          ?.hasAttribute('hidden'),
      ).toBe(true);
    });
  });

  describe('TEXTA-A04-F04 — Header and footer toolbars', () => {
    it('renders data-driven tools in header and/or footer toolbars, runs actions, and emits events', async () => {
      const onCustom = vi.fn();
      const events: WarTextAreaToolbarActionDetail[] = [];
      const el = await mount(
        '<war-text-area value="hello" toolbar-position="both"></war-text-area>',
      );
      el.addEventListener('war-text-area-toolbar-action', (e) => {
        events.push(
          (e as CustomEvent<WarTextAreaToolbarActionDetail>).detail,
        );
      });
      el.toolbar = {
        position: 'both',
        items: [
          { id: 'bold', label: 'Bold', action: 'bold', shortcut: 'Ctrl+B' },
          { id: 'div', label: '', kind: 'divider' },
          { id: 'pin', label: 'Pin', kind: 'toggle', pressed: true, onClick: onCustom },
        ],
        footerItems: [
          { id: 'clear-footer', label: 'Clear all', action: 'clear' },
        ],
      };
      await el.updateComplete;

      const headerBar = el.shadowRoot?.querySelector('[part="toolbar"]');
      const footerBar = el.shadowRoot?.querySelector('[part="footer-toolbar"]');
      expect(headerBar?.getAttribute('role')).toBe('toolbar');
      expect(footerBar?.getAttribute('role')).toBe('toolbar');

      const headerBtns = headerBar?.querySelectorAll('[part="toolbar-item"]');
      expect(headerBtns?.length).toBe(2);
      expect(headerBtns?.[1]?.getAttribute('aria-pressed')).toBe('true');

      const ta = getTextarea(el);
      ta.setSelectionRange(0, 5);
      (headerBtns?.[0] as HTMLButtonElement).click();
      await el.updateComplete;
      expect(el.value).toBe('**hello**');
      expect(events.at(-1)).toMatchObject({ id: 'bold', position: 'header' });

      (headerBtns?.[1] as HTMLButtonElement).click();
      expect(onCustom).toHaveBeenCalledTimes(1);

      const footerBtn = footerBar?.querySelector(
        '[part="toolbar-item"]',
      ) as HTMLButtonElement;
      footerBtn.click();
      await el.updateComplete;
      expect(el.value).toBe('');
      expect(events.at(-1)).toMatchObject({
        id: 'clear-footer',
        position: 'footer',
      });
    });
  });

  describe('TEXTA-A04-F05 — Floating and inline labels', () => {
    it('places floating label inside textarea-wrapper to avoid toolbar/prefix overlap and supports inside placement', async () => {
      const el = await mount(`
        <war-text-area label="Very long descriptive field label" floating-label history-controls>
          <span slot="prefix">@</span>
        </war-text-area>
      `);
      const container = el.shadowRoot?.querySelector('[part="container"]');
      const wrapper = el.shadowRoot?.querySelector('[part="textarea-wrapper"]');
      const label = wrapper?.querySelector('label');
      const ta = getTextarea(el);

      expect(container?.classList.contains('placement-floating')).toBe(true);
      expect(container?.classList.contains('floated')).toBe(false);
      expect(label?.getAttribute('for')).toBe(ta.id);

      ta.dispatchEvent(new FocusEvent('focus'));
      await el.updateComplete;
      expect(container?.classList.contains('floated')).toBe(true);

      el.floatingLabel = false;
      el.labelPlacement = 'inside';
      await el.updateComplete;
      expect(container?.classList.contains('placement-inside')).toBe(true);
      expect(container?.querySelector('label')).toBeTruthy();
    });
  });

  describe('TEXTA-A04-F06 — Border, focus and state styling', () => {
    it('exposes --war-textarea-* tokens, non-color state cues, forced-colors, and print rules', async () => {
      const el = await mount(
        '<war-text-area error="Required field" validate-on="always"></war-text-area>',
      );
      const container = el.shadowRoot?.querySelector('[part="container"]');
      const ta = getTextarea(el);

      expect(container?.classList.contains('state-error')).toBe(true);
      expect(ta.getAttribute('aria-invalid')).toBe('true');
      expect(el.shadowRoot?.querySelector('[part="error"] svg')).toBeTruthy();

      ta.dispatchEvent(new FocusEvent('focus'));
      await el.updateComplete;
      expect(container?.classList.contains('focused')).toBe(true);

      el.error = '';
      el.disabled = true;
      await el.updateComplete;
      expect(container?.classList.contains('disabled')).toBe(true);

      const cssText = (
        el.constructor as typeof WarTextArea
      ).styles
        .map((s) => ('cssText' in s ? s.cssText : ''))
        .join('\n');
      expect(cssText).toContain('--war-textarea-border-color');
      expect(cssText).toContain('--war-textarea-focus-ring-color');
      expect(cssText).toContain('@media (forced-colors: active)');
      expect(cssText).toContain('@media print');
    });
  });

  describe('TEXTA-A04-F07 — Clear and copy buttons', () => {
    it('shows clear/copy only when useful, clears with undo support, copies with feedback, and handles permissions errors', async () => {
      vi.useFakeTimers();
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText },
      });

      const el = await mount(
        '<war-text-area clearable copy-button></war-text-area>',
      );
      expect(el.shadowRoot?.querySelector('[part="clear-button"]')).toBeNull();
      expect(el.shadowRoot?.querySelector('[part="copy-button"]')).toBeNull();

      el.value = 'Copyable message';
      await el.updateComplete;

      const copyBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="copy-button"]',
      );
      const clearBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="clear-button"]',
      );
      expect(copyBtn).not.toBeNull();
      expect(clearBtn).not.toBeNull();

      const copyEvents: WarTextAreaCopyDetail[] = [];
      el.addEventListener('war-text-area-copy', (e) =>
        copyEvents.push((e as CustomEvent<WarTextAreaCopyDetail>).detail),
      );

      copyBtn!.click();
      await vi.waitFor(() => {
        expect(writeText).toHaveBeenCalledWith('Copyable message');
        expect(copyBtn?.classList.contains('is-copied')).toBe(true);
      });
      expect(copyEvents.at(-1)?.success).toBe(true);

      vi.advanceTimersByTime(2100);
      await el.updateComplete;
      expect(copyBtn?.classList.contains('is-copied')).toBe(false);

      // Read-only hides clear but keeps copy usable
      el.readOnly = true;
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="clear-button"]')).toBeNull();
      expect(
        el.shadowRoot?.querySelector('[part="copy-button"]'),
      ).not.toBeNull();

      // Permission denied fallback
      writeText.mockRejectedValueOnce(new Error('Permission denied'));
      await el.copy();
      expect(copyEvents.at(-1)).toMatchObject({
        success: false,
        error: 'Permission denied',
      });

      el.readOnly = false;
      await el.updateComplete;
      const clearEvents: WarTextAreaClearDetail[] = [];
      el.addEventListener('war-text-area-clear', (e) =>
        clearEvents.push((e as CustomEvent<WarTextAreaClearDetail>).detail),
      );

      el.shadowRoot
        ?.querySelector<HTMLButtonElement>('[part="clear-button"]')
        ?.click();
      await el.updateComplete;
      expect(el.value).toBe('');
      expect(clearEvents.at(-1)?.previousValue).toBe('Copyable message');
      expect(el.undo()).toBe(true);
      expect(el.value).toBe('Copyable message');
    });
  });

  describe('TEXTA-A04-F08 — Scrollbars and overflow styling', () => {
    it('toggles overflow scroll fade cues on scroll and respects native/hidden scrollbar modes', async () => {
      const el = await mount(
        '<war-text-area scrollbar="styled" value="Line 1\nLine 2\nLine 3\nLine 4"></war-text-area>',
      );
      const ta = getTextarea(el);
      const wrapper = el.shadowRoot?.querySelector('[part="textarea-wrapper"]');

      Object.defineProperty(ta, 'scrollHeight', { configurable: true, value: 300 });
      Object.defineProperty(ta, 'clientHeight', { configurable: true, value: 100 });
      Object.defineProperty(ta, 'scrollTop', {
        configurable: true,
        writable: true,
        value: 0,
      });

      ta.dispatchEvent(new Event('scroll'));
      expect(wrapper?.classList.contains('can-scroll-top')).toBe(false);
      expect(wrapper?.classList.contains('can-scroll-bottom')).toBe(true);

      ta.scrollTop = 50;
      ta.dispatchEvent(new Event('scroll'));
      expect(wrapper?.classList.contains('can-scroll-top')).toBe(true);
      expect(wrapper?.classList.contains('can-scroll-bottom')).toBe(true);

      ta.scrollTop = 200;
      ta.dispatchEvent(new Event('scroll'));
      expect(wrapper?.classList.contains('can-scroll-top')).toBe(true);
      expect(wrapper?.classList.contains('can-scroll-bottom')).toBe(false);

      el.scrollbar = 'native';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="scroll-fade-top"]')).toBeNull();
      expect(ta.classList.contains('scrollbar-styled')).toBe(false);
    });
  });

  describe('TEXTA-A04-F09 — Expand to fullscreen editor', () => {
    it('opens dialog mode with shared state, closes on Escape/button, and restores focus', async () => {
      const el = await mount(
        '<war-text-area label="Article body" fullscreen value="Paragraph one"></war-text-area>',
      );
      const events: WarTextAreaFullscreenDetail[] = [];
      el.addEventListener('war-text-area-fullscreen', (e) =>
        events.push((e as CustomEvent<WarTextAreaFullscreenDetail>).detail),
      );

      const enterBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="fullscreen-button"]',
      );
      expect(enterBtn).not.toBeNull();
      enterBtn!.focus();
      enterBtn!.click();
      await el.updateComplete;

      const base = el.shadowRoot?.querySelector('[part="base"]');
      expect(el.fullscreenOpen).toBe(true);
      expect(base?.classList.contains('is-fullscreen')).toBe(true);
      expect(base?.getAttribute('role')).toBe('dialog');
      expect(base?.getAttribute('aria-modal')).toBe('true');
      expect(events.at(-1)?.open).toBe(true);

      const ta = getTextarea(el);
      typeIn(ta, 'Paragraph one edited in fullscreen');
      await el.updateComplete;
      expect(el.value).toBe('Paragraph one edited in fullscreen');

      base?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await el.updateComplete;

      expect(el.fullscreenOpen).toBe(false);
      expect(base?.getAttribute('role')).toBeNull();
      expect(el.value).toBe('Paragraph one edited in fullscreen');
      expect(events.at(-1)?.open).toBe(false);
      expect(el.shadowRoot?.activeElement).toBe(enterBtn);
    });
  });

  describe('TEXTA-A04-F10 — Line numbers and gutters', () => {
    it('renders decorative line numbers with optional markers and synchronizes gutter scroll', async () => {
      const el = await mount(
        '<war-text-area line-numbers value="one\ntwo\nthree"></war-text-area>',
      );
      el.gutterMarkers = {
        2: { tone: 'error', symbol: '!', label: 'Syntax issue' },
      };
      await el.updateComplete;

      const gutter = el.shadowRoot?.querySelector<HTMLElement>('[part="gutter"]');
      expect(gutter?.getAttribute('aria-hidden')).toBe('true');
      const lines = gutter?.querySelectorAll('[part="gutter-line"]');
      expect(lines?.length).toBe(3);
      expect(gutter?.querySelector('.gutter-marker.tone-error')?.textContent).toBe('!');

      const ta = getTextarea(el);
      Object.defineProperty(ta, 'scrollTop', { configurable: true, value: 42 });
      ta.dispatchEvent(new Event('scroll'));
      expect(gutter?.scrollTop).toBe(42);
    });
  });

  describe('TEXTA-A04-F11 — Syntax highlighting overlay', () => {
    it('highlights keywords and custom rules in aligned backdrop overlay with non-color cues', async () => {
      const el = await mount(
        '<war-text-area highlight="query" value="SELECT name FROM users WHERE active = 1"></war-text-area>',
      );
      const ta = getTextarea(el);
      const backdrop = el.shadowRoot?.querySelector('[part="backdrop"]');
      expect(ta.classList.contains('has-syntax-highlight')).toBe(true);
      expect(backdrop?.classList.contains('is-syntax')).toBe(true);

      const keywordMarks = backdrop?.querySelectorAll('mark.hl-syntax-keyword');
      expect(keywordMarks?.length).toBe(3);
      expect(keywordMarks?.[0]?.classList.contains('hl-deco-underline')).toBe(
        true,
      );

      // Custom data rules
      el.highlight = [
        { pattern: /@[a-z]+/g, token: 'mention', decoration: 'pill' },
      ];
      el.value = 'Ping @alex now';
      await el.updateComplete;
      const mentionMark = el.shadowRoot?.querySelector(
        '[part="backdrop"] mark.hl-syntax-mention',
      );
      expect(mentionMark?.textContent).toBe('@alex');
      expect(mentionMark?.classList.contains('hl-deco-pill')).toBe(true);
    });
  });

  describe('TEXTA-A04-F12 — Chat input pattern', () => {
    it('auto-grows, sends on Enter (ignoring IME), inserts newline on Shift+Enter, supports mod-enter & attachments', async () => {
      const el = await mount(
        '<war-text-area pattern="chat" placeholder="Type a message"></war-text-area>',
      );
      const ta = getTextarea(el);
      expect(ta.getAttribute('enterkeyhint')).toBe('send');
      expect(el.checkValidity()).toBe(true);
      expect(el.shadowRoot?.querySelector('[part="chat-hint"]')?.textContent).toContain(
        'Enter to send',
      );

      const sent: WarTextAreaSendDetail[] = [];
      el.addEventListener('war-text-area-send', (e) =>
        sent.push((e as CustomEvent<WarTextAreaSendDetail>).detail),
      );

      typeIn(ta, 'Hello team');
      el.addAttachments([{ id: 'f1', name: 'notes.txt', size: 512 }]);
      await el.updateComplete;

      expect(
        el.shadowRoot?.querySelector('[part="attachment-chip"]')?.textContent,
      ).toContain('notes.txt');

      // IME composition must not send on Enter
      ta.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          isComposing: true,
          bubbles: true,
        }),
      );
      expect(sent.length).toBe(0);

      // Shift+Enter does not send
      ta.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          shiftKey: true,
          bubbles: true,
        }),
      );
      expect(sent.length).toBe(0);

      // Plain Enter sends and clears draft + attachments
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      await el.updateComplete;
      expect(sent.length).toBe(1);
      expect(sent[0]).toMatchObject({
        value: 'Hello team',
        trigger: 'enter',
      });
      expect(sent[0]?.attachments.length).toBe(1);
      expect(el.value).toBe('');
      expect(el.attachments.length).toBe(0);

      // Configurable sendOnEnter="mod-enter"
      el.sendOnEnter = 'mod-enter';
      typeIn(ta, 'Second message');
      await el.updateComplete;

      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      expect(sent.length).toBe(1);

      ta.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          ctrlKey: true,
          bubbles: true,
        }),
      );
      await el.updateComplete;
      expect(sent.length).toBe(2);
      expect(sent[1]?.trigger).toBe('shortcut');
      expect((await el.getShortcutReference()).some((doc) => doc.action === 'Send')).toBe(
        true,
      );
    });
  });
});
