import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type { WarBottomSheetDetent, WarBottomSheetSnapPoint } from './sheet-geometry.js';
import { en as bottomSheetEnglish } from '@warlockcode/warui-core/i18n/messages/bottomSheet';
import { registerMessages } from '../../base/messages.js';
import { bottomSheetCoreStyles } from './sheet-core-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarBottomSheetState, WarBottomSheetReason, WarBottomSheetBackdrop, WarBottomSheetVariant, WarBottomSheetRadius, WarBottomSheetPreset, WarBottomSheetOutcome, WarBottomSheetResult, WarBottomSheetSnapResult, WarBottomSheetAction, WarBottomSheetProfile, WarBottomSheetInputProfiles, WarBottomSheetLifecycleDetail, WarBottomSheetOpenChangeDetail, WarBottomSheetSnapDetail, WarBottomSheetDragDetail, WarBottomSheetGeometryDetail, WarBottomSheetBoundaryDetail, WarBottomSheetActionDetail, WarBottomSheetPanelDetail, WarBottomSheetErrorDetail } from './sheet-types.js';
import { scoped } from './sheet-constants.js';
import { layout } from './sheet-layout.js';
import type { PropertyDeclarations } from 'lit';
import { SheetBaseSessionProperties } from './sheet-base-session-properties.js';
import { SheetBaseGestureProperties } from './sheet-base-gesture-properties.js';
import { SheetBasePresentationProperties } from './sheet-base-presentation-properties.js';

export type { WarBottomSheetState, WarBottomSheetReason, WarBottomSheetBackdrop, WarBottomSheetVariant, WarBottomSheetRadius, WarBottomSheetPreset, WarBottomSheetOutcome, WarBottomSheetResult, WarBottomSheetSnapResult, WarBottomSheetAction, WarBottomSheetProfile, WarBottomSheetInputProfile, WarBottomSheetInputProfiles, WarBottomSheetLifecycleDetail, WarBottomSheetOpenChangeDetail, WarBottomSheetSnapDetail, WarBottomSheetDragDetail, WarBottomSheetGeometryDetail, WarBottomSheetBoundaryDetail, WarBottomSheetActionDetail, WarBottomSheetPanelDetail, WarBottomSheetErrorDetail } from './sheet-types.js';

registerMessages('bottomSheet', 'en', bottomSheetEnglish);

export type { WarBottomSheetDetent, WarBottomSheetSnapPoint };

/** Open sheets per document, bottom to top. */

/**
 * Sheet anchored to the bottom edge, with detents, drag gestures and an
 * awaitable session.
 *
 * Light DOM conventions: a direct child `<template>` is mounted according to
 * `lazy-mount` / `unmount-on-close`; `data-war-panel="id"` marks a panel of the
 * local navigation; `data-war-drag` marks an extra drag zone; `data-war-no-drag`
 * opts out; `data-war-marker` names a scroll target.
 * @tag war-bottom-sheet
 * @slot - Body content.
 * @slot header - Custom title area.
 * @slot description - Rich description under the title.
 * @slot tools - Header actions next to the close button.
 * @slot handle - Custom grip.
 * @slot footer - Actions pinned under the body.
 * @slot peek - Summary shown instead of the body at the `peek-at` detent.
 * @slot aside - Second region of the `split` layout.
 * @slot surface - The whole surface when `headless`.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-before-open - Cancelable; fires before the sheet leaves `closed`.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-before-close - Cancelable; fires for every close reason.
 * @fires {CustomEvent<WarBottomSheetOpenChangeDetail>} war-open-change - The open state changed, or should change in controlled mode.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-opening - The enter transition started.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-after-open - The enter transition completed.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-closing - The exit transition started.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-after-close - The exit transition completed and focus was restored.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-dismiss-attempt - A dismissal was blocked.
 * @fires {CustomEvent<WarBottomSheetSnapDetail>} war-snap-change - A gesture or key proposes a detent.
 * @fires {CustomEvent<WarBottomSheetSnapDetail>} war-snap-settle - The sheet came to rest on a detent.
 * @fires {CustomEvent<WarBottomSheetDragDetail>} war-drag-start - A drag passed its slop.
 * @fires {CustomEvent<WarBottomSheetDragDetail>} war-drag-end - A drag was released.
 * @fires {CustomEvent<WarBottomSheetGeometryDetail>} war-geometry-change - Resolved detent heights changed.
 * @fires {CustomEvent<WarBottomSheetBoundaryDetail>} war-scroll-boundary - The body reached or left an end.
 * @fires {CustomEvent<WarBottomSheetActionDetail>} war-anchor-lost - The preserved scroll anchor was removed.
 * @fires {CustomEvent<WarBottomSheetActionDetail>} war-action - A footer action was activated.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-retry - The retry button of the error state was activated.
 * @fires {CustomEvent<WarBottomSheetLifecycleDetail>} war-expire - The session deadline passed.
 * @fires {CustomEvent<WarBottomSheetPanelDetail>} war-panel-change - The local panel changed.
 * @fires {CustomEvent<WarBottomSheetErrorDetail>} war-config-error - The configuration cannot be honoured.
 * @csspart backdrop - Scrim behind the panel.
 * @csspart panel - The surface.
 * @csspart handle - Grab zone.
 * @csspart handle-pill - Visible grip.
 * @csspart header - Title row.
 * @csspart close-button - Built-in close button.
 * @csspart body - Scrolling region.
 * @csspart footer - Action row.
 */
export class WarBottomSheet extends SheetBasePresentationProperties {
  static override properties: PropertyDeclarations = {
    ...SheetBaseSessionProperties.properties,
    ...SheetBaseGestureProperties.properties,
    ...SheetBasePresentationProperties.properties,
  };

  static override styles = [WarElement.styles, bottomSheetCoreStyles];

  /** Loaded when one of their properties is set; `bottom-sheet/full` loads all. */
  static override features = defineFeatures({
    edgeReveal: {
      props: { edgeReveal: false, edgeSize: 24 },
      load: () => import('./features/edge-reveal.js'),
    },
    actions: {
      props: {
        actions: [],
        preset: '',
        pending: false,
        error: '',
        dirty: false,
        beforeClose: null,
      },
      load: () => import('./features/actions.js'),
    },
    layout: {
      props: {
        variant: '',
        radius: '',
        density: '',
        split: false,
        splitRatio: 0.5,
        peekAt: '',
        takeover: false,
        pushTarget: '',
        scaleParents: false,
        displaceParent: 0,
        flattenOnFullHeight: false,
        printMode: '',
        theme: 'auto',
      },
      load: () => import('./features/layout.js'),
    },
    persistence: {
      props: {
        storageKey: '',
        scrollKey: '',
        preserveAnchor: false,
        historyDismiss: false,
      },
      load: () => import('./features/persistence.js'),
    },
    gestures: {
      props: {
        snapPoints: '',
        defaultSnapPoint: '',
        controlledSnap: false,
        profiles: [],
        swipeDirection: 'down',
        inputProfiles: {},
        expandOnScroll: false,
        distanceThreshold: 0.5,
        velocityThreshold: 0.5,
        maxSkip: 1,
        resistance: 0.35,
        resistanceCap: 48,
        dismissThreshold: 0.5,
      },
      load: () => import('./features/gestures.js'),
    },
  });
}

defineWarElement('bottom-sheet', WarBottomSheet);

declare global {
  interface HTMLElementTagNameMap {
    'war-bottom-sheet': WarBottomSheet;
  }
}

/**
 * Registers the sheet under another tag (micro-frontends). Calling it again with
 * the same tag is a no-op; a tag taken by something else logs a warning.
 */
export function defineWarBottomSheet(
  tag: string,
  registry: CustomElementRegistry = globalThis.customElements,
): boolean {
  const existing = registry.get(tag);
  if (existing) {
    const ours = existing === WarBottomSheet || existing === scoped.get(tag);
    if (!ours) console.warn(`[war-bottom-sheet] ${tag} is already registered.`);
    return ours;
  }
  const constructor = class extends WarBottomSheet {};
  scoped.set(tag, constructor);
  registry.define(tag, constructor);
  return true;
}
