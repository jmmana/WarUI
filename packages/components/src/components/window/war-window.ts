import { WindowGeometryPropertiesBase } from './window-base-geometry-properties.js';
import { WindowBehaviourPropertiesBase } from './window-base-behaviour-properties.js';
import { WindowLocalePropertiesBase } from './window-base-locale-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { en as windowEnglish } from '@warlockcode/warui-core/i18n/messages/window';
import { registerMessages } from '../../base/messages.js';
import { windowCoreStyles } from './window-core-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarWindowState, WarWindowLayer, WarWindowCause, WarWindowArea, WarWindowSnapshot, WarWindowLifecycleDetail, WarWindowOpenChangeDetail, WarWindowBoundsDetail, WarWindowStateDetail, WarWindowChangeRequestDetail, WarWindowVisibilityDetail, WarWindowTransferDetail, WarWindowLocaleDetail, WarWindowCommand, WarWindowErrorDetail, WarWindowInteractionDetail } from './window-types.js';

export type { WarWindowState, WarWindowLayer, WarWindowCause, WarWindowArea, WarWindowSnapshot, WarWindowTemplate, WarWindowLifecycleDetail, WarWindowOpenChangeDetail, WarWindowBoundsDetail, WarWindowStateDetail, WarWindowChangeRequestDetail, WarWindowVisibilityDetail, WarWindowTransferDetail, WarWindowLocaleDetail, WarWindowCommand, WarWindowErrorDetail, WarWindowInteractionDetail } from './window-types.js';

registerMessages('window', 'en', windowEnglish);

export interface WarWindowDropDetail {
  data: string;
  source: WarWindow | null;
  originalEvent: DragEvent;
}

/**
 * Movable, resizable desktop-like window with states, stacking and modal mode.
 * @tag war-window
 * @slot - Body content. A direct child `<template>` is lazy content.
 * @slot header - Replaces the title and subtitle.
 * @slot icon - Replaces the text icon.
 * @slot actions - Extra buttons in the title bar.
 * @slot footer - Actions pinned to the bottom.
 * @slot empty - Shown when the window has no content.
 * @csspart frame - The painted window.
 * @csspart header - Title bar.
 * @csspart heading - Title text.
 * @csspart button - Every title bar button.
 * @csspart body - Scrolling content.
 * @csspart footer - Footer.
 * @csspart grip - Resize handles.
 * @csspart backdrop - Modal backdrop.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-create - First render; order is create, before-open, activate, open.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-before-open - Cancelable.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-before-close - Cancelable.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-open - The window is shown.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-close - The window is hidden.
 * @fires {CustomEvent<WarWindowOpenChangeDetail>} war-open-change - `open` changed.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-activate - Became the front window.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-deactivate - Is no longer in front.
 * @fires {CustomEvent<WarWindowBoundsDetail>} war-move - Position changed.
 * @fires {CustomEvent<WarWindowBoundsDetail>} war-resize - Size changed.
 * @fires {CustomEvent<WarWindowStateDetail>} war-window-state-change - Normal, minimized, maximized or fullscreen.
 * @fires {CustomEvent<WarWindowChangeRequestDetail>} war-change-request - Controlled mode: the user asked for a change.
 * @fires {CustomEvent<WarWindowVisibilityDetail>} war-visibility-change - Content became visible or hidden; pause heavy work.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-content-load - Cancelable work: call `waitUntil` with the load.
 * @fires {CustomEvent<WarWindowTransferDetail>} war-transfer - Cancelable; moving to another container.
 * @fires {CustomEvent<WarWindowErrorDetail>} war-error - A guard or `fail()` reported an error.
 * @fires {CustomEvent<WarWindowInteractionDetail>} war-interaction - Local usage hook.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-busy-cancel - Cancel pressed on the busy overlay.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-retry - Retry pressed on the error panel.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-popup-blocked - `popout()` was blocked.
 * @fires {CustomEvent<WarWindowLifecycleDetail>} war-frame-load - The `src` frame loaded.
 * @fires {CustomEvent<WarWindowLocaleDetail>} war-locale-change - Language or direction changed.
 * @fires {CustomEvent<WarWindowDropDetail>} war-drop - Something was dropped on a `drop-target` window.
 */
export class WarWindow extends WindowLocalePropertiesBase {

  static override styles = [WarElement.styles, windowCoreStyles];

  /** Loaded when one of their properties is set; `window/full` loads all. */
  static override features = defineFeatures({
    iframe: {
      props: { src: '', sandbox: '' },
      load: () => import('./features/iframe.js'),
    },
    tabs: {
      props: { group: '' },
      load: () => import('./features/tabs.js'),
    },
    snapOverlay: {
      props: {
        snap: false,
        inertia: false,
        friction: 0.9,
      },
      load: () => import('./features/snap-overlay.js'),
    },
    status: {
      props: {
        busy: false,
        busyMessage: '',
        dirty: false,
        dirtyMessage: '',
        diagnosticsPanel: false,
        badge: '',
        frameless: false,
        density: 'normal',
        grips: false,
      },
      load: () => import('./features/status.js'),
    },
    drop: {
      props: { dropTarget: false },
      load: () => import('./features/drop.js'),
    },
  });
  static override properties = {
    ...WindowGeometryPropertiesBase.properties,
    ...WindowBehaviourPropertiesBase.properties,
    ...WindowLocalePropertiesBase.properties,
  };

}

defineWarElement('window', WarWindow);

declare global {
  interface HTMLElementTagNameMap {
    'war-window': WarWindow;
  }
}
