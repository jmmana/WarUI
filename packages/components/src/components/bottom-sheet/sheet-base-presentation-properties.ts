import { SheetBaseGestureProperties } from './sheet-base-gesture-properties.js';
import type { WarBottomSheetReason, WarBottomSheetPreset, WarBottomSheetAction } from './sheet-types.js';
import { onByDefault } from './sheet-constants.js';
import { detents, push } from './sheet-api.js';
import { body } from './sheet-layout.js';
import type { PropertyDeclarations } from 'lit';

/** Propiedades reactivas de presentación, cabecera, acciones, temas y paneles de `WarBottomSheet`. */
export class SheetBasePresentationProperties extends SheetBaseGestureProperties {
  static override properties: PropertyDeclarations = {
    restoreFocus: { converter: onByDefault, attribute: 'restore-focus' },
    announceDetents: { converter: onByDefault, attribute: 'announce-detents' },
    isolateBidi: { converter: onByDefault, attribute: 'isolate-bidi' },
    locale: {},
    numberingSystem: { attribute: 'numbering-system' },
    i18nOverrides: { attribute: false },
    lockBodyScroll: { converter: onByDefault, attribute: 'lock-body-scroll' },
    lazyMount: { type: Boolean, attribute: 'lazy-mount' },
    unmountOnClose: { type: Boolean, attribute: 'unmount-on-close' },
    takeover: { type: Boolean, reflect: true },
    preset: { reflect: true },
    headless: { type: Boolean, reflect: true },
    split: { type: Boolean },
    splitRatio: { type: Number, attribute: 'split-ratio' },
    peekAt: { attribute: 'peek-at' },
    footerMode: { attribute: 'footer-mode' },
    panel: { reflect: true },
    actions: { attribute: false },
    pending: { type: Boolean, reflect: true },
    pendingCancelable: {
      converter: onByDefault,
      attribute: 'pending-cancelable',
    },
    error: {},
    dirty: { type: Boolean },
    beforeClose: { attribute: false },
    storageKey: { attribute: 'storage-key' },
    pushTarget: { attribute: 'push-target' },
    expiresAt: { type: Number, attribute: 'expires-at' },
    scaleParents: { type: Boolean, attribute: 'scale-parents' },
    displaceParent: { type: Number, attribute: 'displace-parent' },
    sessionData: { attribute: false },
  };

  declare restoreFocus: boolean;

  declare announceDetents: boolean;

  declare isolateBidi: boolean;

  declare locale: string;

  declare numberingSystem: string;

  declare i18nOverrides: Record<string, string>;

  declare lockBodyScroll: boolean;

  declare lazyMount: boolean;

  declare unmountOnClose: boolean;

  declare takeover: boolean;

  declare preset: WarBottomSheetPreset;

  declare headless: boolean;

  declare split: boolean;

  declare splitRatio: number;

  declare peekAt: string;

  declare footerMode: 'pinned' | 'flow';

  declare panel: string;

  declare actions: WarBottomSheetAction[];

  declare pending: boolean;

  declare pendingCancelable: boolean;

  declare error: string;

  declare dirty: boolean;

  declare beforeClose:
    ((reason: WarBottomSheetReason) => boolean | Promise<boolean>) | null;

  declare storageKey: string;

  declare pushTarget: string;

  declare expiresAt: number;

  declare scaleParents: boolean;

  declare displaceParent: number;

  declare sessionData: unknown;

  constructor() {
    super();
    this.restoreFocus = true;
    this.announceDetents = true;
    this.isolateBidi = true;
    this.locale = '';
    this.numberingSystem = '';
    this.i18nOverrides = {};
    this.lockBodyScroll = true;
    this.lazyMount = false;
    this.unmountOnClose = false;
    this.takeover = false;
    this.preset = '';
    this.headless = false;
    this.split = false;
    this.splitRatio = 0.5;
    this.peekAt = '';
    this.footerMode = 'pinned';
    this.panel = '';
    this.actions = [];
    this.pending = false;
    this.pendingCancelable = true;
    this.error = '';
    this.dirty = false;
    this.beforeClose = null;
    this.storageKey = '';
    this.pushTarget = '';
    this.expiresAt = 0;
    this.scaleParents = false;
    this.displaceParent = 0;
    this.sessionData = undefined;
  }
}
