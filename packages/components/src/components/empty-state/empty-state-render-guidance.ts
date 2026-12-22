import { html, nothing } from 'lit';
import { clamp } from '../../base/variants.js';
import { limitGuidance } from './reliability.js';
import type {
  WarEmptyStateLink,
  WarEmptyStateStep,
} from './empty-state-types.js';
import { text } from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Reads, limits, sorts and validates the suggestions, steps and help links of the view. @exception default-path */
function getGuidance(host: EmptyStateHost) {
  const max =
    host.maxPoints === undefined
      ? Number.MAX_SAFE_INTEGER
      : Math.floor(clamp(host.maxPoints, 1, 1000, 100));
  const sample = (entries: readonly unknown[] | undefined) =>
    limitGuidance(entries, max, host.sampling ?? 'window');
  const suggestionSample = sample(host.suggestions);
  const stepSample = sample(host.steps);
  const linkSample = sample(host.helpLinks);
  const omitted =
    suggestionSample.omitted + stepSample.omitted + linkSample.omitted;
  const suggestions = Array.isArray(host.suggestions)
    ? suggestionSample.entries.filter(
        (item): item is string => typeof item === 'string' && !!item.trim(),
      )
    : [];
  if (host.collator && suggestions.length > 1) {
    try {
      suggestions.sort(
        new Intl.Collator(host.activeLocale, host.collator).compare,
      );
    } catch {
      /* Keep host order for invalid options. */
    }
  }
  const steps = Array.isArray(host.steps)
    ? (stepSample.entries as readonly WarEmptyStateStep[]).filter((step) =>
        text(step?.label).trim(),
      )
    : [];
  const links = Array.isArray(host.helpLinks)
    ? (linkSample.entries as readonly WarEmptyStateLink[]).flatMap((link) => {
        const href = host.safeUrl(link?.href);
        return text(link?.label).trim() && href
          ? [{ label: link.label, href }]
          : [];
      })
    : [];
  return { omitted, suggestions, steps, links };
}

/** Renders the file import and sample actions. @exception default-path */
function renderImportActions(host: EmptyStateHost) {
  return host.importEnabled === true
    ? html`<div
class="actions"
@dragover=${(event: DragEvent) => event.preventDefault()}
@drop=${host.onDrop}
>
<label
>${host.message('importFiles')}
<input
type="file"
aria-describedby="import-instructions"
multiple
@change=${(event: Event) => host.importFiles((event.currentTarget as HTMLInputElement).files)}
/></label>
<span id="import-instructions" hidden
>${host.keyboardAlternatives.import}</span
>
<button type="button" @click=${() => host.action('sample', 'user')}>
${host.message('sample')}
</button>
</div>`
    : nothing;
}

/** Renders the list of suggestion buttons. @exception default-path */
function renderSuggestions(host: EmptyStateHost, suggestions: string[]) {
  return suggestions.length
    ? html`<ul aria-label=${host.message('suggestions')}>
${suggestions.map(
          (item, index) =>
            html` <li
role="listitem"
aria-posinset=${index + 1}
aria-setsize=${suggestions.length}
>
<button
type="button"
aria-current=${host.selectedSuggestion === item ? 'true' : nothing}
@click=${() => {
                  host.selectedSuggestion = item;
                  host.action('suggestion', 'user', { value: item });
                }}
>
${host.isolate(item)}${host.selectedSuggestion === item ? html` <span aria-hidden="true">(${host.message('selected')})</span>` : nothing}
</button>
</li>`,
        )}
</ul>`
    : nothing;
}

/** Renders the checklist of steps. @exception default-path */
function renderSteps(
  host: EmptyStateHost,
  steps: readonly WarEmptyStateStep[],
) {
  return steps.length
    ? html`<ul aria-label=${host.message('checklist')}>
${steps.map((step, index) => html`<li role="listitem" aria-posinset=${index + 1} aria-setsize=${steps.length}>${host.message(step.done === true ? 'complete' : 'todo')}: ${step.label}</li>`)}
</ul>`
    : nothing;
}

/** Renders the list of help links. @exception default-path */
function renderLinks(
  host: EmptyStateHost,
  links: { label: string; href: string }[],
) {
  return links.length
    ? html`<ul aria-label=${host.message('help')}>
${links.map((link) => {
          const external =
            new URL(link.href).origin !== host.ownerDocument.location?.origin;
          return html`<li>
<a
href=${link.href}
rel=${external ? 'noopener noreferrer' : nothing}
>${link.label}${external ? ` (${host.message('external')})` : ''}</a
>
</li>`;
        })}
</ul>`
    : nothing;
}

/** Renders the tutorial player or its opening button. @exception default-path */
function renderTutorialControl(host: EmptyStateHost) {
  const video = host.safeUrl(host.media?.href);
  return video
    ? host.mediaOpen && host.renderTutorial
      ? host.renderTutorial(
          video,
          text(host.media?.label) || host.message('tutorial'),
        )
      : html`
<button
type="button"
data-tutorial
@click=${host.openTutorial}
?disabled=${host.tutorialStatus === 'loading'}
>
${text(host.media?.label) || host.message('openTutorial')}
</button>
<span role="status"
>${
              host.tutorialStatus === 'loading'
                ? 'Loading tutorial…'
                : host.tutorialStatus === 'failed'
                  ? 'Tutorial unavailable. Try again.'
                  : ''
            }</span
>
`
    : nothing;
}

/** Renders the dismiss button. @exception default-path */
function renderDismiss(host: EmptyStateHost) {
  return host.dismissible === true
    ? html`<button
type="button"
@click=${() => {
          host.dismissed = true;
          host.saveDismissal(true);
          host.action('dismiss', 'user');
        }}
>
${host.message('dismiss')}
</button>`
    : nothing;
}

/** Renders the undo button. @exception default-path */
function renderUndo(host: EmptyStateHost) {
  return host.undoActive
    ? html`<button
type="button"
@click=${() => {
          host.undoActive = false;
          host.undoTimer?.();
          host.action('undo', 'user');
        }}
>
${host.message('undo')}
</button>`
    : nothing;
}

/** Executes renderGuidance for WarEmptyState. @exception default-path */
export function renderGuidance(host: EmptyStateHost) {
  const { omitted, suggestions, steps, links } = getGuidance(host);
  const support = text(host.support);
  return html`
${omitted ? html`<p>${omitted} guidance entries omitted (${host.sampling === 'uniform' ? 'sampled positions' : 'first entries shown'}).</p>` : nothing}
${renderImportActions(host)} ${renderSuggestions(host, suggestions)}
${renderSteps(host, steps)} ${renderLinks(host, links)}
${renderTutorialControl(host)}
${support ? html`<button type="button" @click=${() => host.action('support', 'user')}>${support}</button>` : nothing}
${renderDismiss(host)}
${host.remaining ? html`<p>${host.message('retryCountdown', { count: host.remaining })}</p>` : nothing}
${renderUndo(host)}
`;
}
