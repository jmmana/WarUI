import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  registerWarTextArea,
  type WarTextArea,
  type WarTextAreaDictationDetail,
  type WarTextAreaDropDetail,
  type WarTextAreaHistoryDetail,
  type WarTextAreaMentionSelectDetail,
  type WarTextAreaPasteDetail,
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
  delete (window as unknown as Record<string, unknown>).SpeechRecognition;
  delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  delete (window as unknown as Record<string, unknown>).speechSynthesis;
  delete (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance;
});

describe('WarTextArea (TEXTAREA-A03)', () => {
  describe('TEXTA-A03-F01 — Undo, redo and history', () => {
    it('groups typing sensibly, supports undo/redo keys and buttons, enforces historyLimit, and follows programmatic rules', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area history-controls history-limit="3"></war-text-area>',
      );
      const ta = getTextarea(el);
      const historyEvents: WarTextAreaHistoryDetail[] = [];
      el.addEventListener('war-text-area-history', (e) =>
        historyEvents.push((e as CustomEvent<WarTextAreaHistoryDetail>).detail),
      );

      // Rapid single-char typing coalesces into one undo step
      typeIn(ta, 'H');
      vi.advanceTimersByTime(100);
      typeIn(ta, 'He');
      vi.advanceTimersByTime(100);
      typeIn(ta, 'Hel');
      // Space boundary creates a new group
      vi.advanceTimersByTime(100);
      typeIn(ta, 'Hel ');
      typeIn(ta, 'Hel w');
      typeIn(ta, 'Hel wo');
      await el.updateComplete;

      const undoBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="undo-button"]',
      );
      const redoBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="redo-button"]',
      );
      expect(undoBtn?.disabled).toBe(false);
      expect(redoBtn?.disabled).toBe(true);

      // Undo via button reverts word group
      undoBtn!.click();
      await el.updateComplete;
      expect(el.value).toBe('Hel ');
      expect(historyEvents.at(-1)?.action).toBe('undo');
      vi.advanceTimersByTime(200);
      expect(
        document.body.querySelector('[data-war-live-region]')?.textContent,
      ).toBe('Change undone');

      // Redo via Ctrl+Y restores
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'y', ctrlKey: true, bubbles: true }),
      );
      await el.updateComplete;
      expect(el.value).toBe('Hel wo');
      expect(historyEvents.at(-1)?.action).toBe('redo');

      // Exceed historyLimit=3 with discrete steps
      vi.advanceTimersByTime(700);
      typeIn(ta, 'Step 1');
      vi.advanceTimersByTime(700);
      typeIn(ta, 'Step 2');
      vi.advanceTimersByTime(700);
      typeIn(ta, 'Step 3');
      vi.advanceTimersByTime(700);
      typeIn(ta, 'Step 4');
      await el.updateComplete;

      let undoCount = 0;
      while (el.undo()) undoCount += 1;
      expect(undoCount).toBe(3);

      // Programmatic change rule: 'record' allows undoing programmatic setValue
      el.setValue('Scripted value');
      expect(el.value).toBe('Scripted value');
      expect(el.undo()).toBe(true);
      expect(el.value).toBe('Step 1');

      // Programmatic change rule: 'reset' clears history
      el.historyProgrammatic = 'reset';
      await el.updateComplete;
      el.setValue('Reset baseline');
      expect(el.canUndo).toBe(false);
    });
  });

  describe('TEXTA-A03-F02 — Mentions and tags', () => {
    it('opens combobox listbox after trigger, filters suggestions, navigates via keyboard, and returns token data', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area triggers="@,#"></war-text-area>');
      el.mentions = [
        {
          id: 'u-1',
          label: 'Ada Lovelace',
          value: 'ada',
          description: 'Engineering',
          trigger: '@',
          data: { role: 'lead' },
        },
        {
          id: 'u-2',
          label: 'Alan Turing',
          value: 'alan',
          description: 'Research',
          trigger: '@',
        },
        { id: 't-1', label: 'release', trigger: '#' },
      ];
      await el.updateComplete;

      const ta = getTextarea(el);
      expect(ta.getAttribute('role')).toBe('combobox');
      expect(ta.getAttribute('aria-expanded')).toBe('false');

      const selected: WarTextAreaMentionSelectDetail[] = [];
      el.addEventListener('war-text-area-mention-select', (e) =>
        selected.push((e as CustomEvent<WarTextAreaMentionSelectDetail>).detail),
      );

      // IME composition must not trigger list prematurely
      ta.dispatchEvent(new CompositionEvent('compositionstart'));
      typeIn(ta, 'Hi @a');
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('[part="mention-list"]')).toBeNull();
      ta.dispatchEvent(new CompositionEvent('compositionend'));
      await el.updateComplete;

      const list = el.shadowRoot?.querySelector('[part="mention-list"]');
      expect(list).toBeTruthy();
      expect(ta.getAttribute('aria-expanded')).toBe('true');
      const options = el.shadowRoot?.querySelectorAll('[part="mention-option"]');
      expect(options?.length).toBe(2);

      // Move to second option and select with Enter
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
      await el.updateComplete;
      expect(ta.getAttribute('aria-activedescendant')).toContain('-opt-1');

      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      await el.updateComplete;

      expect(el.value).toBe('Hi @alan ');
      expect(selected).toHaveLength(1);
      expect(selected[0]?.item.id).toBe('u-2');
      expect(el.getMentionTokens()).toHaveLength(1);

      // Deleting part of token reconciles tracked tokens
      typeIn(ta, 'Hi @al');
      await el.updateComplete;
      expect(el.getMentionTokens()).toHaveLength(0);
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A03-F03 — Emoji and symbol picker', () => {
    it('supports local picker, skin tones, recent emojis, and inline :shortcode: conversion', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area emoji-picker></war-text-area>');
      const ta = getTextarea(el);

      // Shortcode conversion
      typeIn(ta, 'Great work :rocket:');
      await el.updateComplete;
      expect(el.value).toBe('Great work 🚀');
      expect(el.getRecentEmojis()).toContain('🚀');

      // Open picker, choose skin tone, search and insert gesture emoji
      const toggle = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="emoji-button"]',
      );
      toggle!.click();
      await el.updateComplete;

      const picker = el.shadowRoot?.querySelector('[part="emoji-picker"]');
      expect(picker).toBeTruthy();
      expect(el.shadowRoot?.querySelector('[part="emoji-recents"]')).toBeTruthy();

      const toneButtons = picker!.querySelectorAll<HTMLButtonElement>(
        '.emoji-tones button',
      );
      toneButtons[2]!.click(); // Fitzpatrick tone 2
      await el.updateComplete;

      const searchInput = picker!.querySelector<HTMLInputElement>(
        '[part="emoji-search"]',
      )!;
      searchInput.value = 'thumbsup';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      await el.updateComplete;

      const emojiBtn = picker!.querySelector<HTMLButtonElement>(
        '[part="emoji-option"]',
      )!;
      expect(emojiBtn.getAttribute('aria-label')).toContain('Thumbs up');
      emojiBtn.click();
      await el.updateComplete;

      expect(el.value).toBe('Great work 🚀👍🏼');
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A03-F04 — Templates and snippets', () => {
    it('inserts snippets via menu and inline shortcut with Tab placeholder navigation', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area></war-text-area>');
      el.snippets = [
        {
          id: 'reply',
          label: 'Support reply',
          shortcut: '/reply',
          body: 'Hello {{name:Customer}}, ticket {{id}} is updated.',
        },
      ];
      await el.updateComplete;

      const ta = getTextarea(el);
      // Open menu and insert
      const menuBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="snippets-button"]',
      );
      menuBtn!.click();
      await el.updateComplete;
      const option = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="snippet-option"]',
      );
      option!.click();
      await el.updateComplete;

      expect(el.value).toBe('Hello Customer, ticket id is updated.');
      expect(ta.selectionStart).toBe(6);
      expect(ta.selectionEnd).toBe(14); // 'Customer' selected

      // Tab jumps to next placeholder 'id'
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
      );
      await el.updateComplete;
      expect(ta.selectionStart).toBe(23);
      expect(ta.selectionEnd).toBe(25);

      // Inline shortcut /reply + Space
      typeIn(ta, '/reply', 6);
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
      );
      await el.updateComplete;
      expect(el.value).toBe('Hello Customer, ticket id is updated.');
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A03-F05 — Find and replace', () => {
    it('highlights matches, navigates next/previous, supports case & wholeWord, and replaces all', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area find-enabled value="Sam met sam and Samantha."></war-text-area>',
      );

      const res = el.find('sam', { caseSensitive: false, wholeWord: true });
      await el.updateComplete;
      expect(res.count).toBe(2);
      expect(
        el.shadowRoot?.querySelectorAll('[part="backdrop"] mark').length,
      ).toBe(2);
      expect(
        el.shadowRoot?.querySelector('[part="find-count"]')?.textContent?.trim(),
      ).toBe('1 of 2');

      const nextRes = el.findNext();
      await el.updateComplete;
      expect(nextRes.currentIndex).toBe(1);
      expect(
        el.shadowRoot?.querySelector('[part="find-count"]')?.textContent?.trim(),
      ).toBe('2 of 2');

      const replaced = el.replaceAll('sam', 'Alex', {
        caseSensitive: false,
        wholeWord: true,
      });
      await el.updateComplete;
      expect(replaced).toBe(2);
      expect(el.value).toBe('Alex met Alex and Samantha.');
      expect(el.undo()).toBe(true);
      expect(el.value).toBe('Sam met sam and Samantha.');
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A03-F06 — Quick formatting shortcuts', () => {
    it('wraps/unwraps selection, indents lines, and continues/exits lists optionally', async () => {
      const el = await mount(
        '<war-text-area shortcuts continue-lists value="bold"></war-text-area>',
      );
      const ta = getTextarea(el);
      el.setSelectionRange(0, 4);

      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'b', ctrlKey: true, bubbles: true }),
      );
      await el.updateComplete;
      expect(el.value).toBe('**bold**');

      // Toggle off
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'b', ctrlKey: true, bubbles: true }),
      );
      await el.updateComplete;
      expect(el.value).toBe('bold');

      // List continuation on Enter
      typeIn(ta, '1. First item');
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      await el.updateComplete;
      expect(el.value).toBe('1. First item\n2. ');

      // Enter on empty list item exits list
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      await el.updateComplete;
      expect(el.value).toBe('1. First item\n');

      // Optional: disabled by default on plain field
      const plain = await mount('<war-text-area value="text"></war-text-area>');
      const plainTa = getTextarea(plain);
      plain.setSelectionRange(0, 4);
      plainTa.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'b', ctrlKey: true, bubbles: true }),
      );
      await plain.updateComplete;
      expect(plain.value).toBe('text');
    });
  });

  describe('TEXTA-A03-F07 — Tab key behaviour', () => {
    it('defaults to focus movement, inserts tab in indent mode, shows hint, and releases on Escape', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area value="code"></war-text-area>');
      const ta = getTextarea(el);

      // Default 'focus' does not preventDefault on Tab
      const focusTab = new KeyboardEvent('keydown', {
        key: 'Tab',
        cancelable: true,
        bubbles: true,
      });
      ta.dispatchEvent(focusTab);
      expect(focusTab.defaultPrevented).toBe(false);
      expect(el.shadowRoot?.querySelector('[part="tab-hint"]')).toBeNull();

      // Switch to indent mode
      el.tabBehavior = 'indent';
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector('[part="tab-hint"]')?.textContent,
      ).toContain('Tab inserts tab');

      el.setSelectionRange(0, 0);
      const indentTab = new KeyboardEvent('keydown', {
        key: 'Tab',
        cancelable: true,
        bubbles: true,
      });
      ta.dispatchEvent(indentTab);
      expect(indentTab.defaultPrevented).toBe(true);
      expect(el.value).toBe('\tcode');

      // Escape allows Tab to move focus out
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector('[part="tab-hint"]')?.textContent,
      ).toContain('Tab moves focus');

      const leaveTab = new KeyboardEvent('keydown', {
        key: 'Tab',
        cancelable: true,
        bubbles: true,
      });
      ta.dispatchEvent(leaveTab);
      expect(leaveTab.defaultPrevented).toBe(false);
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A03-F08 — Spellcheck and autocorrect control', () => {
    it('applies explicit attributes and uses off defaults in codeMode', async () => {
      const prose = await mount('<war-text-area></war-text-area>');
      const proseTa = getTextarea(prose);
      expect(proseTa.getAttribute('spellcheck')).toBe('true');
      expect(proseTa.getAttribute('autocorrect')).toBe('on');
      expect(proseTa.getAttribute('autocapitalize')).toBe('sentences');

      const code = await mount('<war-text-area code-mode></war-text-area>');
      const codeTa = getTextarea(code);
      expect(codeTa.getAttribute('spellcheck')).toBe('false');
      expect(codeTa.getAttribute('autocorrect')).toBe('off');
      expect(codeTa.getAttribute('autocapitalize')).toBe('off');
      expect(codeTa.getAttribute('autocomplete')).toBe('off');

      // Explicit override wins even in codeMode
      code.spellcheck = true;
      code.autocapitalize = 'words';
      await code.updateComplete;
      expect(codeTa.getAttribute('spellcheck')).toBe('true');
      expect(codeTa.getAttribute('autocapitalize')).toBe('words');
    });
  });

  describe('TEXTA-A03-F09 — Paste handling and cleaning', () => {
    it('cleans pasted text, enforces paste maxLength, shows notice, and emits paste detail', async () => {
      vi.useFakeTimers();
      const el = await mount('<war-text-area></war-text-area>');
      el.pasteRules = {
        trim: true,
        normalizeLineEndings: 'lf',
        stripControlChars: true,
        maxLength: 20,
      };
      await el.updateComplete;

      const pasteEvents: WarTextAreaPasteDetail[] = [];
      el.addEventListener('war-text-area-paste', (e) =>
        pasteEvents.push((e as CustomEvent<WarTextAreaPasteDetail>).detail),
      );

      const ta = getTextarea(el);
      const pasteEvt = new Event('paste', {
        bubbles: true,
        cancelable: true,
      }) as ClipboardEvent;
      Object.defineProperty(pasteEvt, 'clipboardData', {
        value: {
          getData: (type: string) =>
            type === 'text/plain'
              ? '  Line\u200B 1\r\nLine 2 extra long  '
              : '',
        },
      });
      ta.dispatchEvent(pasteEvt);
      await el.updateComplete;

      expect(pasteEvt.defaultPrevented).toBe(true);
      expect(el.value).toBe('Line 1\nLine 2 extra ');
      expect(pasteEvents[0]).toEqual({
        rawLength: 30,
        cleanedLength: 20,
        changed: true,
        truncated: true,
      });
      expect(
        el.shadowRoot?.querySelector('[part="warning"]')?.textContent,
      ).toContain('trimmed');
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A03-F10 — Drag and drop text and files', () => {
    it('accepts dropped text and filtered text files, rejects wrong types/oversized files, and offers accessible file button', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area drop-text accept-files=".txt,.md" max-drop-file-size="20"></war-text-area>',
      );
      const container = el.shadowRoot?.querySelector('[part="container"]');
      if (!container) throw new Error('Expected container');
      const drops: WarTextAreaDropDetail[] = [];
      el.addEventListener('war-text-area-drop', (e) =>
        drops.push((e as CustomEvent<WarTextAreaDropDetail>).detail),
      );

      // Accessible file picker alternative exists
      expect(el.shadowRoot?.querySelector('[part="file-button"]')).toBeTruthy();

      // Drag enter activates highlight
      container.dispatchEvent(
        new Event('dragenter', { bubbles: true, cancelable: true }),
      );
      await el.updateComplete;
      expect(container.classList.contains('drag-over')).toBe(true);

      // Valid small .md file drop
      const validFile = new File(['Hello notes'], 'notes.md', {
        type: 'text/markdown',
      });
      const dropGood = new Event('drop', {
        bubbles: true,
        cancelable: true,
      }) as DragEvent;
      Object.defineProperty(dropGood, 'dataTransfer', {
        value: { files: [validFile], getData: () => '' },
      });
      container.dispatchEvent(dropGood);
      await vi.waitFor(() => {
        expect(el.value).toBe('Hello notes');
      });
      expect(drops[0]?.fileName).toBe('notes.md');

      // Disallowed file type
      const badType = new File(['abc'], 'image.png', { type: 'image/png' });
      const dropBadType = new Event('drop', {
        bubbles: true,
        cancelable: true,
      }) as DragEvent;
      Object.defineProperty(dropBadType, 'dataTransfer', {
        value: { files: [badType], getData: () => '' },
      });
      container.dispatchEvent(dropBadType);
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector('[part="warning"]')?.textContent,
      ).toContain('Unsupported file type');

      // Oversized file
      const hugeFile = new File(['X'.repeat(50)], 'big.txt', {
        type: 'text/plain',
      });
      const dropHuge = new Event('drop', {
        bubbles: true,
        cancelable: true,
      }) as DragEvent;
      Object.defineProperty(dropHuge, 'dataTransfer', {
        value: { files: [hugeFile], getData: () => '' },
      });
      container.dispatchEvent(dropHuge);
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector('[part="warning"]')?.textContent,
      ).toContain('size limit');
      vi.advanceTimersByTime(200);
    });
  });

  describe('TEXTA-A03-F11 — Smart quotes and typographic replacements', () => {
    it('converts straight quotes, dashes, and ellipsis with locale rules and reverts on first Backspace', async () => {
      const el = await mount('<war-text-area typography></war-text-area>');
      const ta = getTextarea(el);

      typeIn(ta, '"');
      await el.updateComplete;
      expect(el.value).toBe('“');

      // First-key Backspace reverts curly quote back to straight quote
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }),
      );
      await el.updateComplete;
      expect(el.value).toBe('"');

      // Em-dash and ellipsis as user types
      typeIn(ta, 'Wait');
      typeIn(ta, 'Wait-');
      typeIn(ta, 'Wait--');
      await el.updateComplete;
      expect(el.value).toBe('Wait—');

      typeIn(ta, 'Wait—.');
      typeIn(ta, 'Wait—..');
      typeIn(ta, 'Wait—...');
      await el.updateComplete;
      expect(el.value).toBe('Wait—…');

      // Spanish locale uses angular quotes
      el.locale = 'es';
      await el.updateComplete;
      typeIn(ta, '');
      typeIn(ta, '"');
      await el.updateComplete;
      expect(el.value).toBe('«');
    });
  });

  describe('TEXTA-A03-F12 — Read aloud and dictation', () => {
    it('hides speech buttons when unsupported, and handles dictation/read-aloud states and errors when supported', async () => {
      vi.useFakeTimers();
      // Unsupported: buttons remain hidden
      const unsupported = await mount(
        '<war-text-area dictation read-aloud></war-text-area>',
      );
      expect(
        unsupported.shadowRoot?.querySelector('[part="dictation-button"]'),
      ).toBeNull();
      expect(
        unsupported.shadowRoot?.querySelector('[part="speak-button"]'),
      ).toBeNull();

      // Mock browser speech APIs
      const recognitions: MockSpeechRecognition[] = [];

      class MockSpeechRecognition {
        lang = 'en';
        interimResults = false;
        continuous = false;
        onstart: (() => void) | null = null;
        onresult: ((e: unknown) => void) | null = null;
        onerror: ((e: unknown) => void) | null = null;
        onend: (() => void) | null = null;
        constructor() {
          recognitions.push(this);
        }
        start() {
          this.onstart?.();
        }
        stop() {
          this.onend?.();
        }
        abort() {}
      }

      const spokenTexts: string[] = [];
      class MockUtterance {
        text: string;
        lang = 'en';
        onstart: (() => void) | null = null;
        onend: (() => void) | null = null;
        onerror: (() => void) | null = null;
        constructor(text: string) {
          this.text = text;
        }
      }

      (window as unknown as Record<string, unknown>).SpeechRecognition =
        MockSpeechRecognition;
      (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance =
        MockUtterance;
      (window as unknown as Record<string, unknown>).speechSynthesis = {
        speak: (u: MockUtterance) => {
          spokenTexts.push(u.text);
          u.onstart?.();
        },
        cancel: () => {},
      };

      const el = await mount(
        '<war-text-area dictation read-aloud></war-text-area>',
      );
      const dictBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="dictation-button"]',
      );
      const speakBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="speak-button"]',
      );
      expect(dictBtn).toBeTruthy();
      expect(speakBtn).toBeTruthy();

      const dictEvents: WarTextAreaDictationDetail[] = [];
      el.addEventListener('war-text-area-dictation', (e) =>
        dictEvents.push((e as CustomEvent<WarTextAreaDictationDetail>).detail),
      );

      dictBtn!.click();
      await el.updateComplete;
      expect(el.getDictationState()).toBe('listening');

      recognitions.at(-1)?.onresult?.({
        results: [[{ transcript: 'Dictated note' }]],
      });
      await el.updateComplete;
      expect(el.value).toBe('Dictated note');

      // Read aloud
      speakBtn!.click();
      await el.updateComplete;
      expect(el.getSpeakingState()).toBe('speaking');
      expect(spokenTexts).toEqual(['Dictated note']);

      // Permission denied error is reported clearly
      recognitions.at(-1)?.onerror?.({ error: 'not-allowed' });
      await el.updateComplete;
      expect(el.getDictationState()).toBe('error');
      expect(dictEvents.at(-1)?.error).toBe('not-allowed');
      expect(
        el.shadowRoot?.querySelector('.speech-status.is-error')?.textContent,
      ).toContain('Microphone permission denied');
      vi.advanceTimersByTime(200);
    });
  });
});
