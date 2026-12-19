import { shared } from './lightbox-shared.js';
import { LightboxProperties1 } from './lightbox-properties-1.js';
import { LightboxProperties2 } from './lightbox-properties-2.js';
import { LightboxProperties3 } from './lightbox-properties-3.js';
import { LightboxProperties4 } from './lightbox-properties-4.js';
import { createTheme, exportTokens, type BrandInput, type BrandTheme } from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { buildThemeFallbackStyles } from '../../base/theme-scope.js';
import { en as lightboxEnglish } from '@warlockcode/warui-core/i18n/messages/lightbox';
import { registerMessages } from '../../base/messages.js';
import { lightboxCoreStyles } from './lightbox-core-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarLightboxCause, WarLightboxAction, WarLightboxToolbarItem, WarLightboxTemplate, WarLightboxLoader, WarLightboxPalette, WarLightboxNumberFormat, WarLightboxDateFormat, WarLightboxState } from './lightbox-types.js';
import { catalog, sizeTargets } from './lightbox-constants.js';
import { name } from './lightbox-locale.js';

export type { WarLightboxCause, WarLightboxChangeDetail, WarLightboxAction, WarLightboxToolbarItem, WarLightboxTemplate, WarLightboxLoader, WarLightboxPalette, WarLightboxNumberFormat, WarLightboxDateFormat, WarLightboxState } from './lightbox-types.js';

registerMessages('lightbox', 'en', lightboxEnglish);

/**
 * @tag war-lightbox
 *
 * A viewer for images, video, audio, documents and other media, on the native
 * `<dialog>` element.
 *
 * @fires {CustomEvent<{open: boolean, reason: string}>} war-open-change - The viewer opened or closed.
 * @fires war-before-open - Cancelable.
 * @fires war-open - The viewer opened.
 * @fires war-before-close - Cancelable.
 * @fires war-close - The viewer closed.
 * @fires war-change - The slide changed.
 * @fires war-group-change - Another set was opened.
 * @fires war-zoom-change - The zoom level changed.
 * @fires war-action - A custom button or menu entry was chosen.
 * @fires war-hotspot-click - A hotspot was opened.
 * @fires war-selection-change - The favourite slides changed.
 * @fires war-load - Media finished loading.
 * @fires war-gesture - A pointer gesture was resolved.
 * @fires war-interaction - Local usage hook; nothing is sent anywhere.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-error - Media, a template or a loader failed.
 * @csspart dialog
 * @csspart toolbar
 * @csspart stage
 * @csspart media
 * @csspart caption
 * @csspart thumbnails
 * @slot slide - Content of an `html` item without its own markup.
 * @slot empty - Content of the empty state.
 * @slot tooltip - Extra hover content next to the toolbar.
 */
export class WarLightbox extends LightboxProperties4 {

  static override styles = [
    WarElement.styles as never,
    buildThemeFallbackStyles(),
    lightboxCoreStyles,
  ];

  /** Loaded when one of their properties is set; `lightbox/full` loads all. */
  static override features = defineFeatures({
    thumbnails: {
      props: {
        thumbnails: false,
        thumbPosition: 'bottom',
        thumbSize: null,
        palette: '',
      },
      load: () => import('./features/thumbnails.js'),
    },
    infoPanel: {
      props: {
        infoPanel: false,
        infoFields: null,
        collator: false,
        pseudoLocale: false,
      },
      load: () => import('./features/info-panel.js'),
    },
    minimap: {
      props: {
        minimap: false,
        minimapPosition: 'bottom-start',
        watermark: '',
        watermarkOpacity: null,
        ambient: false,
        ambientBlur: 40,
      },
      load: () => import('./features/minimap.js'),
    },
    overlays: {
      props: {
        contextMenuItems: null,
        printLayout: 'slide',
        showKeymap: false,
        keyboardAlternatives: false,
        inspector: false,
        changeSummary: false,
        actions: null,
        toolbarItems: null,
        indicator: 'number',
        compare: false,
        comparePair: null,
        density: 'comfortable',
        size: 'md',
        touchTargets: 'auto',
      },
      load: () => import('./features/overlays.js'),
    },
  });
  static override properties = {
    ...LightboxProperties1.properties,
    ...LightboxProperties2.properties,
    ...LightboxProperties3.properties,
    ...LightboxProperties4.properties,
  };

  static setMessages(
    locale: string,
    messages: Record<string, string>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  static createTheme(brand: BrandInput): BrandTheme {
    const theme = createTheme(brand);
    theme.tokens['--war-lightbox-accent'] =
      theme.tokens['--war-color-primary'] ?? '';
    return theme;
  }

  static exportTokens(
    theme: 'light' | 'dark' | 'high-contrast' = 'light',
  ): string {
    const own = [
      'width',
      'height',
      'surface',
      'text',
      'accent',
      'backdrop',
      'backdrop-opacity',
      'radius',
      'gap',
      'duration',
      'thumb-size',
      'control-size',
    ]
      .map((name) => `  /* --war-lightbox-${name} */`)
      .join('\n');
    return `${exportTokens(theme, ':root', { components: false })}\n:root {\n${own}\n}\n`;
  }

  /** Registers the element again under another tag, for micro-frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('lightbox', class extends WarLightbox {}, {
      prefix,
      registry,
    });
  }

  static readonly referenceStates: readonly Record<string, string>[] = [
    {},
    { thumbnails: '' },
    { 'info-panel': '' },
    { indicator: 'dots' },
    { size: 'sm' },
    { theme: 'high-contrast' },
  ];

  static getSharedObserverStats(): { observers: number; targets: number } {
    return { observers: shared.sizeObserver ? 1 : 0, targets: sizeTargets.size };
  }
}

defineWarElement('lightbox', WarLightbox);
