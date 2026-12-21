import { html, nothing } from 'lit';
import { clamp } from '../../base/variants.js';
import { copy } from './collapse-constants.js';
import type { CollapseHost } from './collapse-host.js';

/** Values shared by the parts of the collapse view. */
export interface RenderState {
  title: string;
  shownTitle: string;
  details: unknown;
  slottedLabel: Element | undefined;
  subtitle: string;
  status: string;
  reason: string;
  hint: string;
  tooltipText: string;
  level: number;
  iconOnly: boolean;
  progress: number | undefined;
  labelCopy: unknown;
  icon: unknown;
  describedBy: string;
  showPreview: boolean;
  staticPreview: boolean;
  validation: number;
  spokenMeta: string;
}

/** Computes the text values of the collapse view. */
function computeRenderText(host: CollapseHost) {
  const title = host.headerTitle;
  const shownTitle = host.shortenTitle(title);
  const meta = host.metaText(false);
  const spokenMeta = host.metaText(true);
  const details = html`
    ${meta ? html`<span part="meta" aria-hidden="true">${meta}</span>` : nothing}
    ${
      host.pseudoLocale !== 'off'
        ? html`<span part="pseudo" aria-hidden="true"
            >${host.pseudoLocale}</span
          >`
        : nothing
    }
  `;
  const slottedLabel = Array.from(host.children).find(
    (node) => node.getAttribute('slot') === 'label',
  );
  const subtitle = copy(host.subtitle);
  const status = copy(host.status);
  const reason = host.disabled === true ? copy(host.disabledReason) : '';
  const hint = host.usesHeaderTooltip ? copy(host.hint) : '';
  const tooltipText = copy(host.tooltip);
  return { title, shownTitle, meta, spokenMeta, details, slottedLabel, subtitle, status, reason, hint, tooltipText };
}

/** Computes every value of the collapse view. */
export function computeRenderState(host: CollapseHost): RenderState {
  const text = computeRenderText(host);
  const { title, shownTitle, details, subtitle, status, reason, hint, tooltipText } = text;
  const level =
    Number.isInteger(host.headingLevel) &&
    host.headingLevel >= 0 &&
    host.headingLevel <= 6
      ? host.headingLevel
      : 3;
  const iconOnly = host.triggerArea === 'icon' && host.icon !== 'none';
  const progress = Number.isFinite(host.progress)
    ? clamp(host.progress, 0, 100)
    : undefined;
  const labelCopy = html`<span class=${iconOnly ? 'copy icon-only' : 'copy'}>
    <span class="title" part="title"
      ><slot name="label">${host.renderName(shownTitle, title)}</slot></span
    >
    ${subtitle ? html`<span class="subtitle" id="subtitle" part="subtitle">${subtitle}</span>` : nothing}
  </span>`;
  const icon = host.icon === 'none' ? nothing : host.renderIcon();
  const describedBy = [
    subtitle && 'subtitle',
    status && 'status',
    reason && 'disabled-reason',
    hint && 'hint',
    'description',
    tooltipText && 'tooltip',
    host.textAlternative !== 'none' ? 'alternative' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const showPreview = host.preview && !host.open;
  const staticPreview = showPreview && host.autoToggle && !host.overflows;
  const validation = Math.floor(clamp(host.validation, 0, 10000));
  return {
    title, shownTitle, details, slottedLabel: text.slottedLabel, subtitle, status, reason, hint, tooltipText,
    level, iconOnly, progress, labelCopy, icon, describedBy, showPreview, staticPreview, validation,
    spokenMeta: text.spokenMeta,
  };
}

