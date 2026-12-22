import { html, nothing } from 'lit';
import { text } from './empty-state-constants.js';
import { renderBody } from './empty-state-render-body.js';
import {
  resolvePreset,
  resolveStyles,
  resolveCopy,
  getTestId,
} from './empty-state-render-view.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Executes render for WarEmptyState. @exception default-path */
export function render(host: EmptyStateHost) {
  const announcement = html`<span
id="announcement"
class="sr-only"
aria-live="polite"
aria-atomic="true"
></span>`;
  return html`${announcement}${host.canRender ? host.renderView() : nothing}`;
}

/** Renders the content update error with its retry button. @exception default-path */
function renderUpdateError(host: EmptyStateHost, loading: boolean) {
  return host.errorState && !loading
    ? html`<div>
<p role="alert">Content could not be updated.</p>
<button type="button" @click=${() => void host.retry()}>
Retry content update
</button>
</div>`
    : nothing;
}

/** Executes renderView for WarEmptyState. @exception default-path */
export function renderView(host: EmptyStateHost) {
  const preset = resolvePreset(host);
  const loading = preset.state === 'loading';
  const styles = resolveStyles(host);
  const loadingTitle =
    text(preset.customMessage?.title) || host.message('loading');
  return html`<section
lang=${host.activeLocale}
dir=${host.messageDirection}
part="base"
class=${host.compact ? 'compact' : nothing}
data-testid=${getTestId(host, 'base')}
role="region"
tabindex="-1"
aria-describedby="text-alternative"
aria-busy=${String(loading)}
style=${styles}
>
<span
id="text-alternative"
?hidden=${host.textAlternative !== 'visible' && host.textAlternative !== 'assistive'}
></span>
${renderUpdateError(host, loading)}
${
      loading
        ? html`<p
class="message"
role="status"
aria-live="off"
data-testid=${getTestId(host, 'status')}
>
${loadingTitle} ${text(preset.customMessage?.description)}
</p>
${host.showSkeleton ? html`<div class="skeleton" aria-hidden="true"></div>` : nothing}`
        : host.filled === true &&
            preset.state !== 'invalid' &&
            preset.state !== 'partial'
          ? html`<div class="filled"><slot></slot></div>`
          : renderBody(host, preset, resolveCopy(host, preset))
    }
</section>`;
}
