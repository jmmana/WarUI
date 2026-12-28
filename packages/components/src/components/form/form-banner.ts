/** The summary and the banner of the messages that belong to no field. */
import { html, nothing } from 'lit';
import type { FormController } from './form-controller.js';
import { getRenderers } from './form-renderers.js';
import { getSummaryRetry } from './form-submit-focus.js';
import { renderSummary, type SummaryEntry } from './form-summary.js';

const dismissed = new WeakMap<FormController, string>();

/** The banner of `formErrorPlacement`, hidden once its button was used. */
function renderBanner(
  form: FormController,
  own: readonly SummaryEntry[],
): unknown {
  const said = own.map((entry) => entry.message).join('\n');
  if (!said || dismissed.get(form) === said) return nothing;
  const dismiss = () => {
    dismissed.set(form, said);
    form.host.requestUpdate();
  };
  return html`<div
    class="form-error"
    part="form-error"
    role="group"
    tabindex="-1"
  >
    ${own.map((entry) => html`<div>${entry.message}</div>`)}
    ${
      form.host.formErrorDismissible
        ? html`<button
            type="button"
            part="form-error-dismiss"
            @click=${dismiss}
          >
            ${form.text('formDismiss')}
          </button>`
        : nothing
    }
  </div>`;
}

/** What the shadow root of the form says: banner, summary or both. */
export function renderMessages(
  form: FormController,
  list: readonly SummaryEntry[],
  warnings: readonly SummaryEntry[],
): unknown {
  const { errorSummary, formErrorPlacement: place } = form.host;
  const isListed =
    !!errorSummary &&
    !(typeof errorSummary === 'object' && errorSummary.enabled === false);
  const own = list.filter((entry) => !entry.path);
  if (!own.length) dismissed.delete(form);
  const listed = place === 'banner' ? list.filter((e) => e.path) : list;
  const hasBanner =
    place === 'banner' || place === 'both' || (!place && !isListed);
  return html`${hasBanner ? renderBanner(form, own) : nothing}${
    isListed
      ? renderSummary(
          listed,
          warnings,
          errorSummary,
          form.text,
          getRenderers(form, form.host),
          getSummaryRetry(form),
        )
      : nothing
  }`;
}
