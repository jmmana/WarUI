import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { modalCoreStyles } from './modal-core-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarModalReason, WarModalMedia, WarModalButton, WarModalOpenChangeDetail } from './modal-types.js';
import { WarModalDismissed } from './modal-constants.js';
import { getModalHost } from './modal-host.js';
import { dialog } from './modal-dialog.js';
import { onFocusIn, onInput, onSubmit, onAction } from './modal-events.js';
import { onKeyDown, onInvalid } from './modal-accessibility.js';
import type { PropertyDeclarations } from 'lit';
import { ModalBaseDialogProperties } from './modal-base-dialog-properties.js';
import { ModalBaseLayoutProperties } from './modal-base-layout-properties.js';
import { ModalBaseInteractionProperties } from './modal-base-interaction-properties.js';

export type { WarModalReason, WarModalMedia, WarModalButton, WarModalOpenChangeDetail } from './modal-types.js';
export { WarModalDismissed } from './modal-constants.js';

/**
 * Modal dialog built on the native dialog element.
 *
 * @tag war-modal
 *
 * @slot - Body content.
 * @slot header - Extra header content.
 * @slot hero - Edge-to-edge media above the body.
 * @slot empty - Replaces the empty state text.
 * @slot invalid - Replaces the invalid state text.
 * @slot loading - Replaces the loading message.
 * @slot footer - Footer actions. An element with `data-war-close` closes the dialog.
 * @csspart dialog - Native dialog surface; `::part(dialog)::backdrop` styles the dimming.
 * @csspart header - Header region.
 * @csspart title - Title.
 * @csspart subtitle - Subtitle.
 * @csspart close - Close button.
 * @csspart body - Scrollable body.
 * @csspart footer - Footer region.
 * @csspart countdown - Auto-close countdown.
 * @csspart icon - Severity icon.
 * @csspart badge - Header badge.
 * @csspart hero - Hero media region.
 * @csspart overlay - Loading overlay.
 * @csspart errors - Error summary.
 * @csspart cue - Attention text.
 * @csspart alternative - Text alternative.
 * @csspart keys - Keyboard help.
 * @csspart button - Built-in footer button.
 * @csspart tooltip - Button tooltip.
 * @csspart spotlight - Highlight cut-out.
 * @csspart steps - Wizard progress.
 * @csspart media - Media viewer.
 * @csspart frame - External content frame.
 * @csspart failure - Error state.
 * @csspart discard - Unsaved changes question.
 * @csspart confirm-text - Type-to-confirm field.
 * @csspart remember - Do-not-show-again option.
 * @csspart state - Empty or invalid data state.
 * @csspart move - Keyboard move handle.
 * @csspart resize - Resize handle.
 * @csspart minimize - Minimise button.
 * @csspart maximize - Maximise button.
 * @fires {CustomEvent<WarModalOpenChangeDetail>} war-open-change - The user or the API asked to change the open state.
 * @fires {CustomEvent<{locale: string}>} war-locale-change - The `locale` changed.
 * @fires {CustomEvent<object>} war-before-open - Cancelable; fired by `show()`.
 * @fires {CustomEvent<object>} war-after-open - The dialog is shown.
 * @fires {CustomEvent<object>} war-after-close - The dialog is hidden.
 * @fires {CustomEvent<{error: unknown}>} war-error - A loader or confirm handler failed.
 * @fires {CustomEvent<{data: unknown}>} war-message - A trusted message from the frame.
 * @fires {CustomEvent<{value: string}>} war-action - Cancelable; a built-in button or shortcut ran.
 * @fires {CustomEvent<{message: string}>} war-diagnostic - A configuration problem was found.
 * @fires {CustomEvent<WarModalOpenChangeDetail>} war-close-request - Cancelable; fired before a dismissal.
 */
export class WarModal extends ModalBaseInteractionProperties {
  static override properties: PropertyDeclarations = {
    ...ModalBaseDialogProperties.properties,
    ...ModalBaseLayoutProperties.properties,
    ...ModalBaseInteractionProperties.properties,
  };

  static override styles = [WarElement.styles, modalCoreStyles];

  /** Loaded when one of their properties is set; `modal/full` loads all. */
  static override features = defineFeatures({
    theming: {
      props: {
        brand: '',
        palette: '',
        density: 'normal',
        fontScale: 1,
        writingMode: '',
        theme: 'auto',
      },
      load: () => import('./features/theming.js'),
    },
    i18n: {
      props: {
        locale: '',
        messages: null,
        pseudoLocale: false,
        numberingSystem: '',
      },
      load: () => import('./features/i18n.js'),
    },
    windowControls: {
      props: {
        movable: false,
        resizable: false,
        minWidth: 240,
        minHeight: 160,
        maximizable: false,
        minimizable: false,
        view: 'normal',
        persistKey: '',
        storage: null,
      },
      load: () => import('./features/window-controls.js'),
    },
    media: {
      props: { media: [], mediaIndex: 0 },
      load: () => import('./features/media.js'),
    },
    wizard: {
      props: { steps: [], step: 0 },
      load: () => import('./features/wizard.js'),
    },
    guards: {
      props: {
        dirty: false,
        guard: null,
        dangerLevel: 'none',
        confirmText: '',
        dontShowAgain: false,
        dismissDays: 0,
        onConfirm: null,
      },
      load: () => import('./features/guards.js'),
    },
    frame: {
      props: {
        frameSrc: '',
        frameSandbox: 'allow-scripts allow-forms',
        frameOrigin: '',
      },
      load: () => import('./features/frame.js'),
    },
    countdown: {
      props: { autoClose: 0, noPauseOnHover: false },
      load: () => import('./features/countdown.js'),
    },
    route: {
      props: { route: '', closeOnBack: false },
      load: () => import('./features/route.js'),
    },
    chrome: {
      props: {
        spotlight: '',
        spotlightPadding: 8,
        backdropVariant: 'dim',
        backdropOpacity: 0.5,
        elevation: 0,
        severity: '',
        icon: '',
        headerBadge: '',
        dividers: false,
        noSticky: false,
        attentionEffect: 'shake',
        loading: false,
        loadingText: '',
        heroHeight: '',
      },
      load: () => import('./features/chrome.js'),
    },
    layout: {
      props: {
        placement: 'center',
        offset: '',
        fullscreen: false,
        fullscreenBelow: 0,
        variant: 'dialog',
        edge: 'end',
        noResponsive: false,
        flush: false,
        noSafeAreas: false,
        noKeyboardAware: false,
        mode: 'dialog',
        layout: 'default',
        compactBelow: 0,
        container: '',
        originElement: null,
        transition: 'fade',
        duration: 160,
        motion: 'auto',
      },
      load: () => import('./features/layout.js'),
    },
    actions: {
      props: {
        buttons: [],
        defaultAction: '',
        shortcuts: {},
        showKeys: false,
        textAlternative: '',
        loader: null,
        template: null,
        data: undefined,
        keepAlive: false,
        empty: false,
        emptyContent: '',
        invalid: false,
      },
      load: () => import('./features/actions.js'),
    },
  });

  constructor() {
    super();
    this.addEventListener('input', getModalHost(this).onInput);
    this.addEventListener('keydown', getModalHost(this).onKeyDown);
    this.addEventListener('focusin', getModalHost(this).onFocusIn);
    this.addEventListener('invalid', getModalHost(this).onInvalid, true);
    this.addEventListener('submit', getModalHost(this).onSubmit);
    this.addEventListener('click', getModalHost(this).onAction);
  }
}

defineWarElement('modal', WarModal);

declare global {
  interface HTMLElementTagNameMap {
    'war-modal': WarModal;
  }
}
