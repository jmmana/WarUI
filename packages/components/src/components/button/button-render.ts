import { html, type TemplateResult } from 'lit';
import { featureModule, renderFeature } from '../../base/features.js';
import type * as Label from './features/label.js';
import type * as RenderContent from './features/render-content.js';
import type { WarButton } from './war-button.js';

/**
 * Renders a feature's part of the template, or nothing until it loads.
 * @exception Core exception: the render must compose the feature parts in the first template; each part is a call into a lazy feature that renders nothing until it loads.
 */
function renderPart(button: WarButton, name: string, ...args: unknown[]): unknown {
  return renderFeature(button, name, args);
}

/**
 * Renders the slotted content of the button: icons, label, description, badge and dot.
 * @exception Core exception: composes the feature parts into the slots of the first template.
 */
/* : icons, label, description, badge and dot. */
export function renderButtonContents(button: WarButton): unknown {
  return (
    featureModule<typeof RenderContent>(button, 'renderContent')?.render(button) ??
    html`${renderPart(button, 'loading')}<span part="start"
          ><slot name="start"
            >${renderPart(button, 'avatar')}${renderPart(button, 'image')}${renderPart(button, 'iconSprite')}${renderPart(button, 'icon', 'start')}${renderPart(button, 'intentIcon')}</slot
          ></span
        ><span part="text"
          ><span part="label" dir="auto" data-isolate
            >${featureModule<typeof Label>(button, 'label')?.renderBody(button) ?? html`<slot name="label"><slot></slot></slot>`}</span
          ><slot name="description"
            >${renderPart(button, 'description')}</slot
          ></span
        ><span part="end"
          >${renderPart(button, 'icon', 'end')}<slot name="end"></slot></span
        ><slot name="shortcut">${renderPart(button, 'shortcut')}</slot
        ><slot name="badge">${renderPart(button, 'badge')}</slot
        >${renderPart(button, 'dot')}${renderPart(button, 'caret')}`
  );
}

/** Renders the hold-to-confirm and new-tab parts that follow the content. */
export function renderButtonExtras(button: WarButton): TemplateResult {
  return html`${renderPart(button, 'holdToConfirmMs')}${renderPart(button, 'newTabIndicator')}`;
}

/** Renders the tooltip, disabled reason and confirm parts after the button. */
export function renderButtonTail(button: WarButton): TemplateResult {
  return html`${renderPart(button, 'truncateTooltip')}${renderPart(button, 'disabledReason')}${renderPart(button, 'confirmMode')}`;
}
