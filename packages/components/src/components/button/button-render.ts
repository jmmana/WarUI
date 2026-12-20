import { html, type TemplateResult } from 'lit';
import { featureModule, renderFeature } from '../../base/features.js';
import type * as Label from './features/label.js';
import type * as RenderContent from './features/render-content.js';
import type { WarButton } from './war-button.js';

/** Renders a feature's part of the template, or nothing until it loads. */
function renderFeaturePart(button: WarButton, name: string, ...args: unknown[]): unknown {
  return renderFeature(button, name, args);
}

/** Renders the slotted content of the button: icons, label, description, badge and dot. */
export function renderButtonContents(button: WarButton): unknown {
  return (
    featureModule<typeof RenderContent>(button, 'renderContent')?.render(button) ??
    html`${renderFeaturePart(button, 'loading')}<span part="start"
          ><slot name="start"
            >${renderFeaturePart(button, 'avatar')}${renderFeaturePart(button, 'image')}${renderFeaturePart(button, 'iconSprite')}${renderFeaturePart(button, 'icon', 'start')}${renderFeaturePart(button, 'intentIcon')}</slot
          ></span
        ><span part="text"
          ><span part="label" dir="auto" data-isolate
            >${featureModule<typeof Label>(button, 'label')?.renderBody(button) ?? html`<slot name="label"><slot></slot></slot>`}</span
          ><slot name="description"
            >${renderFeaturePart(button, 'description')}</slot
          ></span
        ><span part="end"
          >${renderFeaturePart(button, 'icon', 'end')}<slot name="end"></slot></span
        ><slot name="shortcut">${renderFeaturePart(button, 'shortcut')}</slot
        ><slot name="badge">${renderFeaturePart(button, 'badge')}</slot
        >${renderFeaturePart(button, 'dot')}${renderFeaturePart(button, 'caret')}`
  );
}

/** Renders the hold-to-confirm and new-tab parts that follow the content. */
export function renderButtonExtras(button: WarButton): TemplateResult {
  return html`${renderFeaturePart(button, 'holdToConfirmMs')}${renderFeaturePart(button, 'newTabIndicator')}`;
}

/** Renders the tooltip, disabled reason and confirm parts after the button. */
export function renderButtonTail(button: WarButton): TemplateResult {
  return html`${renderFeaturePart(button, 'truncateTooltip')}${renderFeaturePart(button, 'disabledReason')}${renderFeaturePart(button, 'confirmMode')}`;
}
