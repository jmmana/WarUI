import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  assertTextAreaState,
  getTextAreaDebugState,
  simulateTextAreaPaste,
  simulateTextAreaType,
} from './exports.js';
import {
  registerWarTextArea,
  type WarTextArea,
  type WarTextAreaInlineCancelDetail,
  type WarTextAreaInlineSaveDetail,
  type WarTextAreaLanguageChangeDetail,
  type WarTextAreaNoteChangeDetail,
  type WarTextAreaPreviewChangeDetail,
  type WarTextAreaReviewChangeDetail,
  type WarTextAreaSendBlockedDetail,
  type WarTextAreaSendDetail,
  type WarTextAreaSmsChangeDetail,
  type WarTextAreaTranslationsChangeDetail,
} from './war-text-area.js';
// Spanish is an explicit import: the text-area texts in `es`.
import './locales/es.js';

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
});

describe('WarTextArea (TEXTAREA-A06)', () => {
  describe('TEXTA-A06-F01 — Native form participation', () => {
    it('submits under name, associates with form (including shadow DOM & external form), resets defaults, and supports submitAs formats', async () => {
      const setFormValue = vi.fn<
        (value: string | File | FormData | null) => void
      >();
      const setValidity = vi.fn();
      // eslint-disable-next-line @typescript-eslint/unbound-method -- restored below.
      const originalAttach = HTMLElement.prototype.attachInternals;
      const form = document.createElement('form');
      HTMLElement.prototype.attachInternals = () =>
        ({
          form,
          validity: { valid: true },
          validationMessage: '',
          setFormValue,
          setValidity,
        }) as unknown as ElementInternals;

      form.innerHTML =
        '<war-text-area name="note" label="Note" default-value="Initial" required></war-text-area>';
      document.body.append(form);
      const el = form.querySelector('war-text-area') as WarTextArea;
      HTMLElement.prototype.attachInternals = originalAttach;
      await el.updateComplete;

      expect(el.form).toBe(form);
      expect(el.getFormValue()).toBe('Initial');
      expect(setFormValue).toHaveBeenLastCalledWith('Initial');
      expect(el.checkValidity()).toBe(true);

      const ta = getTextarea(el);
      typeIn(ta, '  Updated line 1\nLine 2  ');
      await el.updateComplete;
      expect(setFormValue).toHaveBeenLastCalledWith(
        '  Updated line 1\nLine 2  ',
      );

      // Configurable submitAs: trimmed, json, file, lines
      el.submitAs = 'trimmed';
      await el.updateComplete;
      expect(setFormValue).toHaveBeenLastCalledWith('Updated line 1\nLine 2');

      el.submitAs = 'json';
      await el.updateComplete;
      expect(setFormValue).toHaveBeenLastCalledWith(
        JSON.stringify({ value: '  Updated line 1\nLine 2  ' }),
      );

      el.submitAs = 'file';
      await el.updateComplete;
      const submittedFile = el.getFormValue();
      expect(submittedFile).toBeInstanceOf(File);
      expect((submittedFile as File).name).toBe('note.txt');

      el.submitAs = 'lines';
      await el.updateComplete;
      const linesData = el.getFormValue();
      expect(linesData).toBeInstanceOf(FormData);
      expect((linesData as FormData).getAll('note')).toEqual([
        '  Updated line 1',
        'Line 2  ',
      ]);

      // Reset restores defaultValue
      el.submitAs = 'text';
      el.formResetCallback();
      await el.updateComplete;
      expect(el.value).toBe('Initial');
      expect(setFormValue).toHaveBeenLastCalledWith('Initial');

      // Disabled field (directly or via fieldset) does not submit
      el.formDisabledCallback(true);
      await el.updateComplete;
      expect(setFormValue).toHaveBeenLastCalledWith(null);
      el.formDisabledCallback(false);
      await el.updateComplete;
      expect(setFormValue).toHaveBeenLastCalledWith('Initial');

      // External form attribute + autofill restore
      const form2 = document.createElement('form');
      form2.id = 'external-form';
      const extArea = document.createElement('war-text-area');
      extArea.setAttribute('name', 'ext');
      extArea.setAttribute('form', 'external-form');
      extArea.setAttribute('label', 'External');
      document.body.append(form2, extArea);
      await extArea.updateComplete;
      expect(extArea.form).toBe(form2);

      const fd = new FormData();
      fd.append('ext', 'Autofilled reply');
      extArea.formStateRestoreCallback(fd, 'autocomplete');
      await extArea.updateComplete;
      expect(extArea.value).toBe('Autofilled reply');

      // Shadow DOM host form participation
      const host = document.createElement('div');
      const shadow = host.attachShadow({ mode: 'open' });
      const shadowForm = document.createElement('form');
      shadowForm.innerHTML =
        '<war-text-area name="shadowField" label="Shadow message" value="Inside shadow"></war-text-area>';
      shadow.append(shadowForm);
      document.body.append(host);
      const shadowTa = shadowForm.querySelector('war-text-area') as WarTextArea;
      await shadowTa.updateComplete;
      expect(shadowTa.form).toBe(shadowForm);
      expect(shadowTa.getFormValue()).toBe('Inside shadow');
    });
  });

  describe('TEXTA-A06-F02 — Comment box with preview', () => {
    it('switches write/preview tabs, preserves text & caret, and sanitizes host/markdown rendering', async () => {
      const el = await mount(
        '<war-text-area pattern="comment" label="Comment"></war-text-area>',
      );
      const ta = getTextarea(el);
      const changes: WarTextAreaPreviewChangeDetail[] = [];
      el.addEventListener('war-text-area-preview-change', (e) => {
        changes.push((e as CustomEvent<WarTextAreaPreviewChangeDetail>).detail);
      });

      const sample =
        'Hello **world**! [link](https://example.com) ![pic](https://example.com/a.png) <script>alert(1)</script>';
      typeIn(ta, sample, 5);
      await el.updateComplete;

      const tabs = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
        '[part="pattern-tabs"] [role="tab"]',
      );
      expect(tabs?.length).toBe(2);
      expect(tabs?.[0]?.getAttribute('aria-selected')).toBe('true');

      // Switch to preview tab
      tabs?.[1]?.click();
      await el.updateComplete;

      expect(changes.map((c) => c.mode)).toEqual(['preview']);
      const previewEl = el.shadowRoot?.querySelector('[part="comment-preview"]');
      expect(previewEl?.getAttribute('role')).toBe('tabpanel');
      expect(previewEl?.querySelector('strong')?.textContent).toBe('world');
      expect(previewEl?.querySelector('a')?.getAttribute('href')).toBe(
        'https://example.com',
      );
      expect(previewEl?.querySelector('img')?.getAttribute('src')).toBe(
        'https://example.com/a.png',
      );
      expect(previewEl?.querySelector('script')).toBeNull();

      // Switch back to Write and verify text + caret preserved
      tabs?.[0]?.click();
      await el.updateComplete;
      expect(el.value).toBe(sample);
      expect(ta.selectionStart).toBe(5);

      // Host-supplied custom renderer is sanitized against XSS
      el.preview = (text) =>
        `<p>${text}</p><script>window.__xss=1</script><a href="javascript:alert(1)">bad</a>`;
      el.setPreviewMode('preview');
      await el.updateComplete;
      const customPreview = el.shadowRoot?.querySelector(
        '[part="comment-preview"]',
      );
      expect(customPreview?.querySelector('script')).toBeNull();
      expect(customPreview?.querySelector('a')?.hasAttribute('href')).toBe(
        false,
      );
    });
  });

  describe('TEXTA-A06-F03 — Support ticket description', () => {
    it('renders data prompts, updates checklist dynamically, enables counter/attachments, links aria-describedby, and resets', async () => {
      const el = await mount(
        '<war-text-area pattern="ticket" label="Issue details"></war-text-area>',
      );
      el.prompts = [
        {
          id: 'steps',
          label: 'Steps to reproduce',
          snippet: '## Steps to reproduce\n1. ',
          keywords: ['steps', 'reproduce'],
        },
        {
          id: 'expected',
          label: 'Expected result',
          snippet: '## Expected result\n',
          keywords: ['expected'],
        },
      ];
      await el.updateComplete;

      const ta = getTextarea(el);
      const promptsEl = el.shadowRoot?.querySelector('[part="ticket-prompts"]');
      expect(promptsEl).not.toBeNull();
      expect(ta.getAttribute('aria-describedby')).toContain(promptsEl!.id);
      expect(el.shadowRoot?.querySelector('[part="counter"]')).not.toBeNull();
      expect(
        el.shadowRoot?.querySelector('[part="attach-button"]'),
      ).not.toBeNull();

      const chips = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
        '[part="ticket-prompts"] button',
      );
      expect(chips?.length).toBe(2);
      expect(chips?.[0]?.getAttribute('aria-pressed')).toBe('false');

      chips?.[0]?.click();
      await el.updateComplete;
      expect(el.value).toContain('Steps to reproduce');
      expect(
        el.shadowRoot
          ?.querySelectorAll('[part="ticket-prompts"] button')[0]
          ?.getAttribute('aria-pressed'),
      ).toBe('true');

      el.reset();
      await el.updateComplete;
      expect(
        el.shadowRoot
          ?.querySelectorAll('[part="ticket-prompts"] button')[0]
          ?.getAttribute('aria-pressed'),
      ).toBe('false');
    });
  });

  describe('TEXTA-A06-F04 — SMS and segment counter', () => {
    it('counts GSM-7 vs UCS-2 segments, warns on encoding switch, and accepts custom rules data', async () => {
      const el = await mount(
        '<war-text-area pattern="sms" label="SMS body"></war-text-area>',
      );
      const ta = getTextarea(el);
      const events: WarTextAreaSmsChangeDetail[] = [];
      el.addEventListener('war-text-area-sms-change', (e) => {
        events.push((e as CustomEvent<WarTextAreaSmsChangeDetail>).detail);
      });

      // 170 GSM-7 characters => 2 segments (153 + 17)
      typeIn(ta, 'A'.repeat(170));
      await el.updateComplete;
      const statusEl = () => el.shadowRoot?.querySelector('[part="sms-status"]');
      expect(statusEl()?.textContent).toContain('GSM-7');
      expect(statusEl()?.textContent).toContain('2 segments');
      expect(el.shadowRoot?.querySelector('[part="sms-warning"]')).toBeNull();

      // Adding emoji switches to UCS-2 and renders warning
      typeIn(ta, 'Hello 😀');
      await el.updateComplete;
      expect(statusEl()?.textContent).toContain('UCS-2');
      expect(
        el.shadowRoot?.querySelector('[part="sms-warning"]'),
      ).not.toBeNull();
      expect(events.at(-1)?.analysis.encoding).toBe('ucs2');

      // Custom data rules
      el.smsRules = { gsm7Single: 20, gsm7Concat: 15 };
      typeIn(ta, 'Hello world 1234567890');
      await el.updateComplete;
      expect(statusEl()?.textContent).toContain('2 segments');
    });
  });

  describe('TEXTA-A06-F05 — Email composer body', () => {
    it('inserts signature once, keeps quoted reply, and guards empty sends with announcement', async () => {
      const el = await mount(
        '<war-text-area pattern="email" label="Email" signature="Alex Rivera" quoted-text="On Mon, Sam wrote:\nHello"></war-text-area>',
      );
      const ta = getTextarea(el);

      const sigBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="email-signature-btn"]',
      );
      sigBtn?.click();
      await el.updateComplete;
      expect(el.value).toContain('-- \nAlex Rivera');

      // Guard blocks sending when only signature is present
      const blocked: WarTextAreaSendBlockedDetail[] = [];
      el.addEventListener('war-text-area-send-blocked', (e) => {
        blocked.push((e as CustomEvent<WarTextAreaSendBlockedDetail>).detail);
      });
      expect(el.send('button')).toBe(false);
      await el.updateComplete;
      expect(blocked).toHaveLength(1);
      expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent).toContain(
        'Write a message before sending',
      );

      // Quoted reply is preserved in getEmailBody() and send payload
      expect(
        el.shadowRoot?.querySelector('[part="email-quoted"]')?.textContent,
      ).toContain('> On Mon, Sam wrote:');

      typeIn(ta, `Thanks Sam!\n\n${el.value}`);
      await el.updateComplete;
      const sent: WarTextAreaSendDetail[] = [];
      el.addEventListener('war-text-area-send', (e) => {
        sent.push((e as CustomEvent<WarTextAreaSendDetail>).detail);
      });
      expect(el.send('button')).toBe(true);
      expect(sent[0]?.value).toContain('Thanks Sam!');
      expect(sent[0]?.value).toContain('> On Mon, Sam wrote:');
    });
  });

  describe('TEXTA-A06-F06 — Review and feedback field', () => {
    it('combines rating, tags, and text into one structure with min-length hint and reset', async () => {
      const el = await mount(
        '<war-text-area pattern="review" label="Product review" min-length="15"></war-text-area>',
      );
      el.reviewTags = ['Quality', 'Value', 'Support'];
      await el.updateComplete;

      const changes: WarTextAreaReviewChangeDetail[] = [];
      el.addEventListener('war-text-area-review-change', (e) => {
        changes.push((e as CustomEvent<WarTextAreaReviewChangeDetail>).detail);
      });

      const stars = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
        '[part="review-controls"] [role="radio"]',
      );
      stars?.[3]?.click();
      await el.updateComplete;

      const tagBtns = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
        '[part="review-controls"] .review-tag',
      );
      tagBtns?.[0]?.click();
      await el.updateComplete;

      expect(
        el.shadowRoot?.querySelector('[part="review-controls"]')?.textContent,
      ).toContain('15 more characters');

      const ta = getTextarea(el);
      typeIn(ta, 'Works reliably every day.');
      await el.updateComplete;

      const structured = el.getReviewValue();
      expect(structured).toEqual({
        rating: 4,
        tags: ['Quality'],
        text: 'Works reliably every day.',
        complete: true,
      });
      expect(changes.at(-1)).toEqual(structured);

      el.reset();
      await el.updateComplete;
      expect(el.getReviewValue()).toEqual({
        rating: 0,
        tags: [],
        text: '',
        complete: false,
      });
    });
  });

  describe('TEXTA-A06-F07 — Notes with auto-title', () => {
    it('derives title and summary from note content with configurable rules and empty-first-line handling', async () => {
      const el = await mount(
        '<war-text-area pattern="note" label="Note"></war-text-area>',
      );
      const ta = getTextarea(el);
      const notes: WarTextAreaNoteChangeDetail[] = [];
      el.addEventListener('war-text-area-note-change', (e) => {
        notes.push((e as CustomEvent<WarTextAreaNoteChangeDetail>).detail);
      });

      typeIn(ta, '\n# **Sprint Retro**\nShipped A06 patterns\nFixed edge cases');
      await el.updateComplete;

      expect(el.getNoteParts()).toEqual({
        title: 'Sprint Retro',
        summary: 'Shipped A06 patterns Fixed edge cases',
        body: '\n# **Sprint Retro**\nShipped A06 patterns\nFixed edge cases',
      });
      expect(
        el.shadowRoot?.querySelector('[part="note-title"]')?.textContent,
      ).toBe('Sprint Retro');
      expect(notes.at(-1)?.title).toBe('Sprint Retro');

      el.deriveTitle = { maxTitleLength: 8, fallbackTitle: 'Empty note' };
      typeIn(ta, 'Very long heading line');
      await el.updateComplete;
      expect(el.getNoteParts().title).toBe('Very lo…');
    });
  });

  describe('TEXTA-A06-F08 — Multi-language text fields', () => {
    it('switches language tabs, handles RTL direction, tracks completeness, and returns one object', async () => {
      const el = await mount('<war-text-area label="Product title"></war-text-area>');
      el.languages = [
        { code: 'en', label: 'English' },
        { code: 'es', label: 'Español' },
        { code: 'ar', label: 'العربية' },
      ];
      await el.updateComplete;

      const langChanges: WarTextAreaLanguageChangeDetail[] = [];
      const mapChanges: WarTextAreaTranslationsChangeDetail[] = [];
      el.addEventListener('war-text-area-language-change', (e) => {
        langChanges.push(
          (e as CustomEvent<WarTextAreaLanguageChangeDetail>).detail,
        );
      });
      el.addEventListener('war-text-area-translations-change', (e) => {
        mapChanges.push(
          (e as CustomEvent<WarTextAreaTranslationsChangeDetail>).detail,
        );
      });

      const ta = getTextarea(el);
      typeIn(ta, 'Wireless keyboard');
      await el.updateComplete;

      const tabs = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
        '[part="language-tabs"] [role="tab"]',
      );
      expect(tabs?.length).toBe(3);

      // Switch to Spanish
      tabs?.[1]?.click();
      await el.updateComplete;
      expect(el.value).toBe('');
      typeIn(ta, 'Teclado inalámbrico');
      await el.updateComplete;

      // Switch to Arabic (RTL)
      tabs?.[2]?.click();
      await el.updateComplete;
      expect(ta.getAttribute('dir')).toBe('rtl');
      expect(langChanges.map((c) => c.language)).toEqual(['es', 'ar']);

      expect(el.getTranslations()).toEqual({
        en: 'Wireless keyboard',
        es: 'Teclado inalámbrico',
        ar: '',
      });
      expect(mapChanges.at(-1)?.completedCount).toBe(2);
      expect(mapChanges.at(-1)?.totalCount).toBe(3);
    });
  });

  describe('TEXTA-A06-F09 — Code and log snippet box', () => {
    it('enables monospace, line numbers, wrap=off, autocorrect=off, copy button, and language label while keeping plain text', async () => {
      const el = await mount(
        '<war-text-area pattern="code" code-language="typescript" label="Stack trace" value="const x = 1;\n\treturn x;"></war-text-area>',
      );
      const ta = getTextarea(el);

      expect(ta.getAttribute('wrap')).toBe('off');
      expect(ta.getAttribute('spellcheck')).toBe('false');
      expect(ta.getAttribute('autocorrect')).toBe('off');
      expect(ta.getAttribute('autocapitalize')).toBe('off');
      expect(el.shadowRoot?.querySelector('[part="gutter"]')).not.toBeNull();
      expect(
        el.shadowRoot?.querySelector('[part="copy-button"]'),
      ).not.toBeNull();
      expect(
        el.shadowRoot?.querySelector('[part="code-language"]')?.textContent,
      ).toBe('typescript');
    });
  });

  describe('TEXTA-A06-F10 — Bio and profile text', () => {
    it('updates live preview, detects safe links/mentions/hashtags, and applies configurable limits', async () => {
      const el = await mount(
        '<war-text-area pattern="bio" label="Bio"></war-text-area>',
      );
      const ta = getTextarea(el);
      typeIn(ta, 'Builder at @warlockcode #webcomponents https://warlockcode.com');
      await el.updateComplete;

      const preview = el.shadowRoot?.querySelector('[part="bio-preview"]');
      expect(preview?.getAttribute('role')).toBe('region');
      expect(preview?.querySelector('a')?.getAttribute('href')).toBe(
        'https://warlockcode.com',
      );
      expect(el.getDetectedLinks()).toEqual(['https://warlockcode.com']);
      expect(el.shadowRoot?.querySelector('[part="counter"]')?.textContent).toContain(
        '/ 160',
      );

      el.reset();
      await el.updateComplete;
      expect(el.getDetectedLinks()).toEqual([]);
    });
  });

  describe('TEXTA-A06-F11 — Inline edit text', () => {
    it('opens editor on click, validates before save, restores on cancel/Escape, and announces mode changes', async () => {
      const el = await mount(
        '<war-text-area pattern="inline" label="Project title" value="Alpha release" required></war-text-area>',
      );
      const display = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="inline-display"]',
      );
      expect(display?.textContent?.trim()).toBe('Alpha release');
      expect(el.editing).toBe(false);

      const saved: WarTextAreaInlineSaveDetail[] = [];
      const canceled: WarTextAreaInlineCancelDetail[] = [];
      el.addEventListener('war-text-area-inline-save', (e) => {
        saved.push((e as CustomEvent<WarTextAreaInlineSaveDetail>).detail);
      });
      el.addEventListener('war-text-area-inline-cancel', (e) => {
        canceled.push((e as CustomEvent<WarTextAreaInlineCancelDetail>).detail);
      });

      display?.click();
      await el.updateComplete;
      expect(el.editing).toBe(true);

      const ta = getTextarea(el);
      // Validation prevents saving empty required value
      typeIn(ta, '');
      await el.updateComplete;
      el.shadowRoot
        ?.querySelector<HTMLButtonElement>('[part="inline-save"]')
        ?.click();
      await el.updateComplete;
      expect(el.editing).toBe(true);

      // Escape cancels and restores original value
      ta.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await el.updateComplete;
      expect(el.editing).toBe(false);
      expect(el.value).toBe('Alpha release');
      expect(canceled).toHaveLength(1);

      // Edit again and save valid value
      el.enterInlineEdit();
      await el.updateComplete;
      typeIn(ta, 'Beta release');
      await el.updateComplete;
      el.shadowRoot
        ?.querySelector<HTMLButtonElement>('[part="inline-save"]')
        ?.click();
      await el.updateComplete;
      expect(el.editing).toBe(false);
      expect(el.value).toBe('Beta release');
      expect(saved[0]).toEqual({
        value: 'Beta release',
        previousValue: 'Alpha release',
      });
    });
  });

  describe('TEXTA-A06-F12 — Testing and debugging helpers', () => {
    it('simulates type and paste, exposes getState(), asserts state, and renders optional debug panel', async () => {
      const el = await mount(
        '<war-text-area label="Tested field"></war-text-area>',
      );
      expect(el.shadowRoot?.querySelector('[part="debug-panel"]')).toBeNull();

      await simulateTextAreaType(el, 'Hello ');
      const afterPaste = await simulateTextAreaPaste(el, 'world!');
      expect(afterPaste.value).toBe('Hello world!');
      expect(afterPaste.wordCount).toBe(2);
      expect(afterPaste.charCount).toBe(12);

      const state = getTextAreaDebugState(el);
      expect(state.dirty).toBe(true);
      expect(assertTextAreaState(el, { value: 'Hello world!', wordCount: 2 })).toEqual(
        state,
      );

      el.testing = true;
      await el.updateComplete;
      const debugPanel = el.shadowRoot?.querySelector('[part="debug-panel"]');
      expect(debugPanel).not.toBeNull();
      expect(debugPanel?.textContent).toContain('len:12');
    });

    it('supports Spanish translations across Area 06 patterns', async () => {
      const el = await mount(
        '<war-text-area pattern="comment" locale="es" label="Comentario"></war-text-area>',
      );
      await vi.waitFor(() => {
        expect(
          el.shadowRoot?.querySelector('[part="pattern-tabs"]')?.textContent,
        ).toContain('Vista previa');
      });
    });
  });
});
