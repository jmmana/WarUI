import {
  type WarTextAreaAnnotation,
  type WarTextAreaAnnotationReply,
  type WarTextAreaDiffResult,
  computeTextDiff,
  buildRemoteCursorSegments,
} from './text-area-collaboration-helpers.js';
import type {
  WarTextAreaAnnotationReplyDetail,
  WarTextAreaAnnotationsChangeDetail,
  WarTextAreaAnnotationSelectDetail,
} from './text-area-feature-event-types.js';
import { nothing, html, type TemplateResult } from 'lit';
import * as Annotations from './features/annotations.js';
import * as Versions from './features/versions.js';
import { handleApiFeature } from './text-area-lazy-features.js';
import { getNow } from './text-area-host-utilities.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Adds a comment/annotation on the current selection or provided range. */
export async function handleAddAnnotation(
  host: WarTextAreaHost,
  input: {
    start?: number;
    end?: number;
    body: string;
    author?: string;
    id?: string;
  },
): Promise<WarTextAreaAnnotation | undefined> {
  return (await handleApiFeature(host)).createAnnotation(host, input);
}

/** Adds a reply to an existing annotation thread. */
export function handleReplyToAnnotation(
  host: WarTextAreaHost,
  id: string,
  body: string,
  author?: string,
): WarTextAreaAnnotationReply | undefined {
  const clean = body.trim();
  if (!clean) return undefined;
  const target = host.annotations.find((item) => item.id === id);
  if (!target) return undefined;
  const reply: WarTextAreaAnnotationReply = {
    id: `reply-${getNow(host)}-${(target.replies?.length ?? 0) + 1}`,
    author,
    body: clean,
    createdAt: getNow(host),
  };
  host.annotations = host.annotations.map((item) =>
    item.id === id
      ? { ...item, replies: [...(item.replies ?? []), reply] }
      : item,
  );
  host.annotationReplyText = '';
  host.emit<WarTextAreaAnnotationReplyDetail>('text-area-annotation-reply', {
    annotationId: id,
    reply,
    annotations: [...host.annotations],
  });
  host.emit<WarTextAreaAnnotationsChangeDetail>(
    'text-area-annotations-change',
    { annotations: [...host.annotations] },
  );
  return reply;
}

/** Marks an annotation thread resolved or reopened. */
export function resolveAnnotation(
  host: WarTextAreaHost,
  id: string,
  resolved = true,
): boolean {
  const exists = host.annotations.some((item) => item.id === id);
  if (!exists) return false;
  host.annotations = host.annotations.map((item) =>
    item.id === id ? { ...item, resolved } : item,
  );
  host.emit<WarTextAreaAnnotationsChangeDetail>(
    'text-area-annotations-change',
    { annotations: [...host.annotations] },
  );
  return true;
}

/** Opens or closes an annotation thread by ID. */
export function openAnnotation(host: WarTextAreaHost, id: string | null): void {
  host.activeAnnotationId = id;
  if (id) {
    const found = host.annotations.find((item) => item.id === id);
    if (found) {
      host.emit<WarTextAreaAnnotationSelectDetail>(
        'text-area-annotation-select',
        { annotation: found },
      );
    }
  }
}

/** Computes a local diff between two versions or raw text strings. */
export function handleDiff(
  host: WarTextAreaHost,
  fromValueOrVersionId?: string,
  toValueOrVersionId?: string,
): WarTextAreaDiffResult {
  const resolveInput = (
    input: string | undefined,
    fallback: string,
  ): string => {
    if (input === undefined) return fallback;
    const found = host.versions.find((v) => v.id === input);
    return found ? found.value : input;
  };
  const latest = host.versions.at(-1)?.value ?? '';
  const fromText = resolveInput(fromValueOrVersionId, latest);
  const toText = resolveInput(toValueOrVersionId, host.value);
  const result = computeTextDiff(fromText, toText);
  return {
    ...result,
    summary: getMessage(host, 'textAreaDiffSummary', {
      added: result.addedCount,
      removed: result.removedCount,
    }),
  };
}

/** Opens the revision history and diff panel. */
export function openVersions(host: WarTextAreaHost): void {
  host.versionsOpen = true;
  if (!host.selectedVersionId && host.versions.length > 0) {
    host.selectedVersionId = host.versions.at(-1)!.id;
  }
}

/** Render collaborators strip for the text area. @exception default-path */
export function renderCollaboratorsStrip(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (!host.cursors || host.cursors.length === 0) return nothing;
  return html`<div
    part="collaborators"
    class="collaborators-strip"
    role="status"
    aria-label=${getMessage(host, 'textAreaCollaboratorsLabel')}
  >
    ${host.cursors.map(
      (cursor) =>
        html`<span class="collaborator-badge">
          <span
            class=${`collaborator-dot tone-${cursor.tone ?? 'primary'}`}
            aria-hidden="true"
          ></span>
          <span>${cursor.name}</span>
        </span>`,
    )}
  </div>`;
}

/** Render remote cursors layer for the text area. @exception default-path */
export function renderRemoteCursorsLayer(
  host: WarTextAreaHost,
  backdropStyles: string,
  wrapMode: string,
  strictCsp = false,
): typeof nothing | TemplateResult<1> {
  if (!host.cursors || host.cursors.length === 0) return nothing;
  const segments = buildRemoteCursorSegments(host.value, host.cursors);
  return html`<div
    part="remote-cursors"
    class=${`backdrop is-cursors ${wrapMode === 'off' ? 'wrap-off' : ''}`}
    style=${strictCsp ? nothing : backdropStyles}
    aria-hidden="true"
  >
    ${segments.map((seg) => {
      const cursorFlags = seg.cursors.map(
        (c) =>
          html`<span
            part="remote-cursor"
            class=${`remote-cursor tone-${c.tone ?? 'primary'}`}
            data-cursor-id=${c.id}
            ><span class="remote-cursor-label">${c.name}</span></span
          >`,
      );
      const textNode =
        seg.selectedBy.length > 0 && seg.text
          ? html`<span
              class=${`remote-selection tone-${seg.selectedBy[0]!.tone ?? 'primary'}`}
              >${seg.text}</span
            >`
          : seg.text;
      return html`${cursorFlags}${textNode}`;
    })}${host.value.endsWith('\n') ? '\u200b' : ''}
  </div>`;
}

/** Render annotations section for the text area. */
export function renderAnnotationsSection(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  return (
    host
      .feature<typeof Annotations>('annotations')
      ?.renderAnnotationsSection(host) ?? nothing
  );
}

/** Render versions panel for the text area. */
export function renderVersionsPanel(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  return (
    host.feature<typeof Versions>('versions')?.renderVersionsPanel(host) ??
    nothing
  );
}
