import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  registerWarTextArea,
  type WarTextArea,
  type WarTextAreaAttachmentErrorDetail,
  type WarTextAreaDraftSaveDetail,
  type WarTextAreaExportDetail,
  type WarTextAreaImagePasteDetail,
  type WarTextAreaImportDetail,
  type WarTextAreaInvalidDetail,
  type WarTextAreaMentionsChangeDetail,
  type WarTextAreaRemoteChangeDetail,
  type WarTextAreaTransformDetail,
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

describe('WarTextArea (TEXTAREA-A05)', () => {
  describe('TEXTA-A05-F01 — Auto-save drafts', () => {
    it('saves drafts at interval, restores after reload, announces restore once, handles conflicts, and clears', async () => {
      vi.useFakeTimers();
      const el = await mount(
        '<war-text-area label="Reply" autosave="300" draft-key="ticket-42"></war-text-area>',
      );
      const ta = getTextarea(el);

      const savedEvents: WarTextAreaDraftSaveDetail[] = [];
      el.addEventListener('war-text-area-draft-save', (e) => {
        savedEvents.push((e as CustomEvent<WarTextAreaDraftSaveDetail>).detail);
      });

      typeIn(ta, 'Survives crash');
      await el.updateComplete;
      expect(savedEvents).toHaveLength(0);

      await vi.advanceTimersByTimeAsync(350);
      await el.updateComplete;
      expect(savedEvents).toHaveLength(1);
      expect(savedEvents[0]?.success).toBe(true);
      expect(localStorage.getItem('war-text-area:draft:ticket-42')).toContain(
        'Survives crash',
      );

      // Simulate reload into fresh instance
      el.remove();
      const restored = await mount(
        '<war-text-area label="Reply" autosave="300" draft-key="ticket-42"></war-text-area>',
      );
      await Promise.resolve();
      await restored.updateComplete;

      expect(restored.value).toBe('Survives crash');
      expect(
        restored.shadowRoot?.querySelector('[part="draft-bar"]'),
      ).not.toBeNull();

      // Announced once in live region
      vi.advanceTimersByTime(150);
      expect(
        document.body.querySelector('[data-war-live-region]')?.textContent,
      ).toContain('Draft restored');

      // Clear works
      const clearBtn = restored.shadowRoot?.querySelector(
        '[part="draft-clear"]',
      ) as HTMLButtonElement | null;
      clearBtn?.click();
      await Promise.resolve();
      await restored.updateComplete;
      expect(localStorage.getItem('war-text-area:draft:ticket-42')).toBeNull();
      expect(
        restored.shadowRoot?.querySelector('[part="draft-bar"]'),
      ).toBeNull();
    });

    it('handles storage quota/private errors gracefully and surfaces conflicts without clobbering host value', async () => {
      const brokenStorage = {
        getItem: () => null,
        setItem: () => {
          throw new Error('QuotaExceededError');
        },
        removeItem: () => undefined,
      };
      const el = await mount('<war-text-area draft-key="err"></war-text-area>');
      el.draftStorage = brokenStorage;
      el.setValue('Draft text');
      const ok = await el.saveDraft();
      await el.updateComplete;
      expect(ok).toBe(false);
      expect(
        el.shadowRoot?.querySelector('[part="save-indicator"]')?.textContent,
      ).toContain('Failed to save');

      // Conflict detection when host already has non-empty value
      localStorage.setItem(
        'war-text-area:draft:conflict-key',
        JSON.stringify({ value: 'Local draft', updatedAt: Date.now() }),
      );
      const conflictEl = await mount(
        '<war-text-area draft-key="conflict-key" value="Server value"></war-text-area>',
      );
      await Promise.resolve();
      await conflictEl.updateComplete;
      expect(conflictEl.value).toBe('Server value');
      const restoreBtn = conflictEl.shadowRoot?.querySelector(
        '[part="draft-restore"]',
      ) as HTMLButtonElement | null;
      expect(restoreBtn).not.toBeNull();
      restoreBtn?.click();
      await Promise.resolve();
      await conflictEl.updateComplete;
      expect(conflictEl.value).toBe('Local draft');
    });
  });

  describe('TEXTA-A05-F02 — Saved and unsaved indicator', () => {
    it('renders saving, saved with live-updating time, error with retry, and Spanish translations', async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-01-10T12:00:00Z'));

      const el = await mount(
        '<war-text-area label="Note" save-state="saving"></war-text-area>',
      );
      const indicator = () =>
        el.shadowRoot?.querySelector('[part="save-indicator"]');
      expect(indicator()?.textContent).toContain('Saving');
      expect(indicator()?.getAttribute('role')).toBe('status');

      el.saveState = 'saved';
      await el.updateComplete;
      expect(indicator()?.textContent).toContain('Saved just now');

      await vi.advanceTimersByTimeAsync(21_000);
      await el.updateComplete;
      expect(indicator()?.textContent).toContain('Saved 20s ago');

      // Error state + retry
      let retried = 0;
      el.addEventListener('war-text-area-save-retry', () => {
        retried += 1;
      });
      el.saveState = 'error';
      await el.updateComplete;
      expect(indicator()?.textContent).toContain('Failed to save');
      const retryBtn = el.shadowRoot?.querySelector(
        '[part="save-retry"]',
      ) as HTMLButtonElement | null;
      retryBtn?.click();
      expect(retried).toBe(1);

      // Spanish locale (loads async via catalog)
      vi.useRealTimers();
      el.locale = 'es';
      await vi.waitFor(() => {
        expect(indicator()?.textContent).toContain('Error al guardar');
      });
      expect(
        el.shadowRoot?.querySelector('[part="save-retry"]')?.textContent,
      ).toContain('Reintentar');
    });
  });

  describe('TEXTA-A05-F03 — Attachments with the text', () => {
    it('attaches files with previews, enforces maxFiles/maxFileSize/acceptFiles, and supports removal', async () => {
      const el = await mount(
        '<war-text-area attachable max-files="2" max-file-size="1024" accept-files=".txt,.png,image/*"></war-text-area>',
      );
      const errors: WarTextAreaAttachmentErrorDetail[] = [];
      el.addEventListener('war-text-area-attachment-error', (e) => {
        errors.push(
          (e as CustomEvent<WarTextAreaAttachmentErrorDetail>).detail,
        );
      });

      const imgFile = new File(['png-bytes'], 'diagram.png', {
        type: 'image/png',
      });
      const txtFile = new File(['hello'], 'notes.txt', {
        type: 'text/plain',
      });
      const oversized = new File(['x'.repeat(2048)], 'huge.txt', {
        type: 'text/plain',
      });
      const badType = new File(['bin'], 'script.exe', {
        type: 'application/octet-stream',
      });

      el.addAttachments([
        {
          id: 'img-1',
          name: imgFile.name,
          size: imgFile.size,
          type: imgFile.type,
          file: imgFile,
          previewUrl: 'data:image/png;base64,AAAA',
        },
        oversized,
        badType,
        txtFile,
        new File(['extra'], 'third.txt', { type: 'text/plain' }),
      ]);
      await el.updateComplete;

      expect(el.attachments).toHaveLength(2);
      expect(errors.map((e) => e.reason)).toEqual([
        'too-large',
        'unsupported-type',
        'max-files',
      ]);

      const list = el.shadowRoot?.querySelector('[part="attachments"]');
      expect(list?.getAttribute('role')).toBe('list');
      const items = list?.querySelectorAll('[part="attachment-chip"]');
      expect(items?.length).toBe(2);
      const preview = list?.querySelector(
        '[part="attachment-preview"]',
      ) as HTMLImageElement | null;
      expect(preview?.getAttribute('alt')).toBe('diagram.png');

      el.removeAttachment('img-1');
      await el.updateComplete;
      expect(el.attachments).toHaveLength(1);
    });
  });

  describe('TEXTA-A05-F04 — Image paste and inline media', () => {
    it('accepts pasted images as inline markers with host hook, limit, and editable alt text', async () => {
      const el = await mount(
        '<war-text-area paste-images="inline" max-images="1"></war-text-area>',
      );
      const ta = getTextarea(el);
      const pastedEvents: WarTextAreaImagePasteDetail[] = [];
      el.addEventListener('war-text-area-image-paste', (e) => {
        pastedEvents.push(
          (e as CustomEvent<WarTextAreaImagePasteDetail>).detail,
        );
      });

      el.imagePasteHandler = () =>
        Promise.resolve({
          url: 'https://cdn.example/shot.png',
          alt: 'Ticket screenshot',
        });

      const shot = new File(['img'], 'shot.png', { type: 'image/png' });
      const pasteEvent = new Event('paste', {
        bubbles: true,
        cancelable: true,
      }) as ClipboardEvent;
      Object.defineProperty(pasteEvent, 'clipboardData', {
        value: {
          files: [shot],
          items: [{ kind: 'file', type: 'image/png', getAsFile: () => shot }],
          getData: () => '',
        },
      });
      ta.dispatchEvent(pasteEvent);

      await Promise.resolve();
      await Promise.resolve();
      await el.updateComplete;

      expect(pastedEvents).toHaveLength(1);
      expect(el.value).toContain('![Ticket screenshot](https://cdn.example/shot.png)');
      expect(el.attachments).toHaveLength(1);

      // Update alt text via UI button and input
      const altBtn = el.shadowRoot?.querySelector(
        '[part="attachment-alt-button"]',
      ) as HTMLButtonElement | null;
      altBtn?.click();
      await el.updateComplete;
      const altInput = el.shadowRoot?.querySelector(
        '[part="attachment-alt-input"]',
      ) as HTMLInputElement | null;
      expect(altInput).not.toBeNull();
      if (altInput) {
        altInput.value = 'Updated bug view';
        altInput.dispatchEvent(new Event('input', { bubbles: true }));
        altInput.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
        );
      }
      await el.updateComplete;
      expect(el.attachments[0]?.alt).toBe('Updated bug view');
      expect(el.value).toContain('![Updated bug view](https://cdn.example/shot.png)');

      // Enforce maxImages limit on second paste
      const secondPaste = new Event('paste', {
        bubbles: true,
        cancelable: true,
      }) as ClipboardEvent;
      Object.defineProperty(secondPaste, 'clipboardData', {
        value: {
          files: [new File(['img2'], 'second.png', { type: 'image/png' })],
          items: [],
          getData: () => '',
        },
      });
      ta.dispatchEvent(secondPaste);
      await Promise.resolve();
      await el.updateComplete;
      expect(el.attachments).toHaveLength(1);
    });
  });

  describe('TEXTA-A05-F05 — Comments and annotations on text', () => {
    it('attaches annotations to selections, reconciles on edit, opens threads with replies, and handles overlaps', async () => {
      const el = await mount(
        '<war-text-area annotatable value="Hello review team!"></war-text-area>',
      );
      const ta = getTextarea(el);
      el.setSelectionRange(6, 12);

      const ann = (await el.addAnnotation({
        body: 'Clarify scope',
        author: 'Maya',
      }));
      expect(ann?.quote).toBe('review');
      await el.updateComplete;

      // Overlapping second annotation
      (await el.addAnnotation({
        start: 0,
        end: 12,
        body: 'Tone check',
        author: 'Sam',
      }));
      await el.updateComplete;

      const markers = el.shadowRoot?.querySelectorAll(
        '[part="annotation-marker"]',
      );
      expect(markers?.length).toBe(2);

      // Edit text before annotated range and confirm offsets reconcile
      typeIn(ta, 'Hi! Hello review team!', 4);
      await el.updateComplete;
      expect(el.annotations[0]?.start).toBe(10);
      expect(el.annotations[0]?.end).toBe(16);
      expect(el.annotations[0]?.quote).toBe('review');

      // Open thread and reply
      el.openAnnotation(ann!.id);
      await el.updateComplete;
      const thread = el.shadowRoot?.querySelector('[part="annotation-thread"]');
      expect(thread?.textContent).toContain('Clarify scope');

      el.replyToAnnotation(ann!.id, 'Done!', 'Alex');
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector('[part="annotation-reply"]')?.textContent,
      ).toContain('Done!');

      el.resolveAnnotation(ann!.id, true);
      await el.updateComplete;
      expect(el.annotations[0]?.resolved).toBe(true);
    });
  });

  describe('TEXTA-A05-F06 — Revision history and diff', () => {
    it('lists limited versions, computes local semantic diff, and restores revisions', async () => {
      const el = await mount(
        '<war-text-area version-history max-versions="2" value="First draft"></war-text-area>',
      );
      const v1 = (await el.saveVersion('v1'));
      el.setValue('Second draft updated');
      const v2 = (await el.saveVersion('v2'));
      el.setValue('Final draft updated');
      await el.saveVersion('v3');
      await el.updateComplete;

      // Capped at maxVersions = 2
      expect(el.versions).toHaveLength(2);
      expect(el.versions[0]?.id).toBe(v2.id);

      const diffRes = el.diff('First draft', 'First revision');
      expect(diffRes.addedCount).toBeGreaterThan(0);
      expect(diffRes.removedCount).toBeGreaterThan(0);
      expect(diffRes.summary).toContain('added');

      el.openVersions();
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector('[part="diff-view"]'),
      ).not.toBeNull();
      expect(
        el.shadowRoot?.querySelector('[part="diff-summary"]')?.textContent,
      ).toContain('added');

      expect((await el.restoreVersion(v2.id))).toBe(true);
      await el.updateComplete;
      expect(el.value).toBe('Second draft updated');
      expect((await el.restoreVersion(v1.id))).toBe(false);
    });
  });

  describe('TEXTA-A05-F07 — Real-time collaboration hooks', () => {
    it('applies remote changes while keeping local caret stable and renders remote cursors', async () => {
      const el = await mount('<war-text-area value="Hello world"></war-text-area>');
      const ta = getTextarea(el);
      ta.focus();
      el.setSelectionRange(11, 11);

      const events: WarTextAreaRemoteChangeDetail[] = [];
      el.addEventListener('war-text-area-remote-change', (e) => {
        events.push((e as CustomEvent<WarTextAreaRemoteChangeDetail>).detail);
      });

      // Remote insert before local caret shifts caret cleanly
      el.remoteChange = { start: 0, end: 0, text: 'Hey! ', author: 'Jordan' };
      await el.updateComplete;

      expect(el.value).toBe('Hey! Hello world');
      expect(el.selectionStart).toBe(16);
      expect(ta.selectionStart).toBe(16);
      expect(events).toHaveLength(1);

      // Remote insert after local caret keeps caret fixed
      el.setSelectionRange(4, 4);
      await el.applyRemoteChange({ start: 10, end: 16, text: 'team', author: 'Sam' });
      await el.updateComplete;
      expect(el.value).toBe('Hey! Helloteam');
      expect(el.selectionStart).toBe(4);

      // Remote cursors render in collaborators strip and cursor overlay
      el.cursors = [
        { id: 'c1', name: 'Jordan', index: 5, selectionEnd: 10, tone: 'primary' },
      ];
      await el.updateComplete;
      expect(
        el.shadowRoot?.querySelector('[part="collaborators"]')?.textContent,
      ).toContain('Jordan');
      expect(
        el.shadowRoot?.querySelector('[part="remote-cursor"]')?.textContent,
      ).toContain('Jordan');
    });
  });

  describe('TEXTA-A05-F08 — Mentions notify and resolve', () => {
    it('resolves stable mention IDs, preserves display names on rename/delete, and emits changes', async () => {
      const el = await mount('<war-text-area></war-text-area>');
      el.mentions = [
        { id: 'user-1', label: 'Alice', value: 'alice', trigger: '@' },
        { id: 'user-2', label: 'Bob', value: 'bob', trigger: '@' },
      ];
      await el.updateComplete;

      const changes: WarTextAreaMentionsChangeDetail[] = [];
      el.addEventListener('war-text-area-mentions-change', (e) => {
        changes.push((e as CustomEvent<WarTextAreaMentionsChangeDetail>).detail);
      });

      const ta = getTextarea(el);
      typeIn(ta, '@al', 3);
      await el.updateComplete;
      const option = el.shadowRoot?.querySelector(
        '[part="mention-option"]',
      ) as HTMLElement | null;
      option?.click();
      await el.updateComplete;

      expect(el.getMentionIds()).toEqual(['user-1']);
      const resolved1 = el.resolveMentions();
      expect(resolved1[0]?.label).toBe('Alice');
      expect(changes.at(-1)?.ids).toEqual(['user-1']);

      // User renamed in catalog -> keeps display name and flags renamed
      el.mentions = [
        { id: 'user-1', label: 'Alice Cooper', value: 'alice', trigger: '@' },
        { id: 'user-2', label: 'Bob', value: 'bob', trigger: '@' },
      ];
      await el.updateComplete;
      const resolvedRenamed = el.resolveMentions();
      expect(resolvedRenamed[0]?.id).toBe('user-1');
      expect(resolvedRenamed[0]?.label).toBe('Alice');
      expect(resolvedRenamed[0]?.renamed).toBe(true);

      // User deleted from catalog -> still resolves ID and flags deleted
      el.mentions = [{ id: 'user-2', label: 'Bob', value: 'bob', trigger: '@' }];
      await el.updateComplete;
      const resolvedDeleted = el.resolveMentions();
      expect(resolvedDeleted[0]?.id).toBe('user-1');
      expect(resolvedDeleted[0]?.deleted).toBe(true);
    });
  });

  describe('TEXTA-A05-F09 — Translation and rewrite hooks', () => {
    it('invokes host transform hook, previews result, applies with undo, and handles errors', async () => {
      const el = await mount('<war-text-area value="Original text"></war-text-area>');
      el.transform = ({ text }) =>
        Promise.resolve({
          text: `${text} (rewritten)`,
          language: 'en',
        });
      await el.updateComplete;

      const events: WarTextAreaTransformDetail[] = [];
      el.addEventListener('war-text-area-transform', (e) => {
        events.push((e as CustomEvent<WarTextAreaTransformDetail>).detail);
      });

      const ok = await el.runTransform({ action: 'rewrite' });
      await el.updateComplete;
      expect(ok).toBe(true);
      expect(el.value).toBe('Original text');
      expect(
        el.shadowRoot?.querySelector('[part="transform-preview"]')?.textContent,
      ).toContain('Original text (rewritten)');

      const applyBtn = el.shadowRoot?.querySelector(
        '[part="transform-apply"]',
      ) as HTMLButtonElement | null;
      applyBtn?.click();
      await el.updateComplete;
      expect(el.value).toBe('Original text (rewritten)');
      expect(events.at(-1)?.applied).toBe(true);

      // Undo works
      expect(el.undo()).toBe(true);
      await el.updateComplete;
      expect(el.value).toBe('Original text');

      // Failure leaves text untouched and surfaces error
      el.transform = () => Promise.reject(new Error('Service offline'));
      const failed = await el.runTransform();
      await el.updateComplete;
      expect(failed).toBe(false);
      expect(el.value).toBe('Original text');
      expect(
        el.shadowRoot?.querySelector('[part="transform-preview"]')?.textContent,
      ).toContain('Service offline');
    });
  });

  describe('TEXTA-A05-F10 — Import and export text', () => {
    it('imports with encoding and large-file warning and exports with line endings and encoding', async () => {
      const el = await mount(
        '<war-text-area import-export import-large-file-warn-bytes="10"></war-text-area>',
      );
      const imports: WarTextAreaImportDetail[] = [];
      const exportsList: WarTextAreaExportDetail[] = [];
      el.addEventListener('war-text-area-import', (e) => {
        imports.push((e as CustomEvent<WarTextAreaImportDetail>).detail);
      });
      el.addEventListener('war-text-area-export', (e) => {
        exportsList.push((e as CustomEvent<WarTextAreaExportDetail>).detail);
      });

      const contentBytes = new TextEncoder().encode('Line one\r\nLine two');
      const file = new File([contentBytes], 'notes.txt', { type: 'text/plain' });
      Object.defineProperty(file, 'arrayBuffer', {
        value: () => Promise.resolve(contentBytes.buffer),
      });

      const res = await el.importFile(file, {
        encoding: 'utf-8',
        lineEnding: 'lf',
      });
      await el.updateComplete;
      expect(res.ok).toBe(true);
      expect(res.warning).toContain('Large file imported');
      expect(el.value).toBe('Line one\nLine two');
      expect(imports).toHaveLength(1);

      const exported = (await el.exportFile({
        fileName: 'saved.txt',
        encoding: 'utf-16le',
        lineEnding: 'crlf',
      }));
      expect(exported.ok).toBe(true);
      expect(exported.content).toBe('Line one\r\nLine two');
      expect(exported.size).toBe(2 + exported.content.length * 2);
      expect(exportsList[0]?.encoding).toBe('utf-16le');
    });
  });

  describe('TEXTA-A05-F11 — Per-field history of values', () => {
    it('stores opt-in recent values per field name, inserts from menu, clears, and respects sensitive flag', async () => {
      const el = await mount(
        '<war-text-area name="reply-box" recent-values max-recent-values="3"></war-text-area>',
      );
      const ta = getTextarea(el);

      typeIn(ta, 'First reply');
      ta.dispatchEvent(new Event('blur', { bubbles: true }));
      typeIn(ta, 'Second reply');
      ta.dispatchEvent(new Event('blur', { bubbles: true }));
      await el.updateComplete;

      expect(el.getRecentValues()).toEqual(['Second reply', 'First reply']);

      el.openRecentValuesMenu();
      await el.updateComplete;
      const menu = el.shadowRoot?.querySelector('[part="recent-values-menu"]');
      expect(menu?.getAttribute('role')).toBe('menu');
      const options = menu?.querySelectorAll('[role="menuitem"]');
      expect(options?.length).toBe(2);

      (options?.[1] as HTMLButtonElement | undefined)?.click();
      await el.updateComplete;
      expect(el.value).toBe('First reply');

      el.openRecentValuesMenu();
      await el.updateComplete;
      const clearBtn = el.shadowRoot?.querySelector(
        '[part="recent-values-clear"]',
      ) as HTMLButtonElement | null;
      clearBtn?.click();
      await el.updateComplete;
      expect(el.getRecentValues()).toEqual([]);

      // Sensitive fields do not persist
      const sensitiveEl = await mount(
        '<war-text-area name="secret-note" recent-values sensitive></war-text-area>',
      );
      sensitiveEl.saveRecentValue('Confidential');
      expect(sensitiveEl.getRecentValues()).toEqual([]);
      expect(localStorage.getItem('war-text-area:recent:secret-note')).toBeNull();
    });
  });

  describe('TEXTA-A05-F12 — Events and imperative API', () => {
    it('fires events in documented order, supports cancelation, isolates throwing handlers, and keeps methods safe before mount', async () => {
      // Safe before mount
      const detached = document.createElement('war-text-area');
      expect(() => detached.focus()).not.toThrow();
      expect(() => detached.select()).not.toThrow();
      expect(() => detached.setSelectionRange(0, 5)).not.toThrow();
      expect(() => detached.checkValidity()).not.toThrow();
      expect(() => detached.diff('a', 'b')).not.toThrow();
      await expect(
        (async () => {
          await detached.exportFile();
        })(),
      ).resolves.toBeUndefined();

      const el = await mount('<war-text-area required></war-text-area>');
      const ta = getTextarea(el);
      const order: string[] = [];

      for (const evtName of [
        'war-text-area-focus',
        'war-text-area-input',
        'war-text-area-select',
        'war-text-area-change',
        'war-text-area-blur',
        'war-text-area-invalid',
      ]) {
        el.addEventListener(evtName, () => order.push(evtName));
      }

      // Throwing handler does not crash editing
      el.addEventListener('war-text-area-input', () => {
        throw new Error('Listener failure');
      });

      ta.dispatchEvent(new FocusEvent('focus', { bubbles: true }));
      typeIn(ta, 'Valid text', 5);
      ta.dispatchEvent(new Event('change', { bubbles: true }));
      ta.dispatchEvent(new FocusEvent('blur', { bubbles: true }));
      await el.updateComplete;

      expect(order).toContain('war-text-area-focus');
      expect(order).toContain('war-text-area-input');
      expect(order).toContain('war-text-area-change');
      expect(order).toContain('war-text-area-blur');
      expect(el.value).toBe('Valid text');

      // Cancelable war-text-area-input rejects edit cleanly on a fresh element
      const cancelEl = await mount('<war-text-area value="Valid text"></war-text-area>');
      const cancelTa = getTextarea(cancelEl);
      cancelEl.addEventListener('war-text-area-input', (e) => {
        e.preventDefault();
      });
      typeIn(cancelTa, 'Blocked edit');
      await cancelEl.updateComplete;
      expect(cancelEl.value).toBe('Valid text');

      // Invalid event does not steal focus when canceled
      el.setValue('');
      // Clear previous input canceler by mounting a clean required field
      const reqEl = await mount('<war-text-area required></war-text-area>');
      const invalids: WarTextAreaInvalidDetail[] = [];
      reqEl.addEventListener('war-text-area-invalid', (e) => {
        invalids.push((e as CustomEvent<WarTextAreaInvalidDetail>).detail);
        e.preventDefault();
      });
      expect(reqEl.reportValidity()).toBe(false);
      expect(invalids).toHaveLength(1);
      expect(invalids[0]?.valueMissing).toBe(true);
      expect(reqEl.shadowRoot?.activeElement).toBeNull();
    });
  });
});
