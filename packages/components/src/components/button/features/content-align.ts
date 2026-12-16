/**
 * Content alignment (`content-align`, a breakpoint map or the provider value):
 * `data-content-align`, and `data-has-end` while the end slot has content.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { enumOr } from '../../../base/variants.js';
import {
  applyListeners,
  getButtonBase,
  getButtonRuntime,
} from '../button-host.js';
import { BUTTON_CONTENT_ALIGNS } from '../button-layout.js';
import {
  applyLayoutFallback,
  getBaseLayoutValue,
  getLayoutValue,
} from '../button-layout-rules.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-content-align='start'] {
      justify-content: flex-start;
    }

    [part='base'][data-content-align='center'] {
      justify-content: center;
    }

    [part='base'][data-content-align='end'] {
      justify-content: flex-end;
    }

    [part='base'][data-content-align='space-between'] {
      justify-content: flex-start;
    }

    [part='base'][data-content-align='space-between'][data-has-end]:not(
        [data-shape='circle']
      )
      [part='end'] {
      display: inline-flex;
      align-items: center;
      margin-inline-start: auto;
      flex-shrink: 0;
    }
  }
`;

/** True when a slot holds an element or non-blank text. */
export function hasSlotContent(slot: HTMLSlotElement): boolean {
  return slot
    .assignedNodes()
    .some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE ||
        Boolean(node.textContent?.trim()),
    );
}

/** Repairs an unknown alignment, tracks the end slot and writes the marks. */
export function createController(host: WarButton): WarFeatureController {
  const runtime = getButtonRuntime(host);
  return {
    willUpdate(changed) {
      applyLayoutFallback(host, changed, 'contentAlign', BUTTON_CONTENT_ALIGNS, 'center');
    },
    updated() {
      const base = getButtonBase(host);
      const slot = host.renderRoot?.querySelector<HTMLSlotElement>(
        'slot[name=end]',
      );
      applyListeners(slot, 'end', { slotchange: () => host.requestUpdate() });
      runtime.hasEndSlot = Boolean(slot && hasSlotContent(slot));
      setAttributeValue(
        base,
        'data-content-align',
        getBaseLayoutValue(host, getLayoutValue(host, 'contentAlign'), 'center', (value) =>
          enumOr(value, BUTTON_CONTENT_ALIGNS, undefined),
        ),
      );
      setAttributeValue(base, 'data-has-end', Boolean(runtime.hasEndSlot));
    },
  };
}
