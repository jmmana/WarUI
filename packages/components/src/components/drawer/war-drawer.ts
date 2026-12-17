import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { registerSharedMessages } from '../../controllers/localize-controller.js';
import { en as drawerEnglish } from '@warlockcode/warui-core/i18n/messages/drawer';
import { registerMessages } from '../../base/messages.js';
import { drawerCoreStyles } from './drawer-core-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarDrawerPlacement, WarDrawerMode, WarDrawerBackdrop, WarDrawerState, WarDrawerReason, WarDrawerContentBehavior, WarDrawerModeMap, WarDrawerMetrics, WarDrawerModeBasis, WarDrawerModeDetail, WarDrawerOutcome, WarDrawerResult, WarDrawerLifecycleDetail, WarDrawerOpenChangeDetail, WarDrawerStateDetail, WarDrawerBackdropDetail, WarDrawerSizeDetail, WarDrawerResizeDetail, WarDrawerSnapDetail, WarDrawerSizeMap } from './drawer-types.js';
import { getDrawerHost } from './drawer-host.js';
import { state } from './drawer-layout.js';
import { onNavigate } from './drawer-events.js';
import { show, hide, closed } from './drawer-transitions.js';
import type { PropertyDeclarations } from 'lit';
import { DrawerBasePanelProperties } from './drawer-base-panel-properties.js';
import { DrawerBaseBehaviorProperties } from './drawer-base-behavior-properties.js';

export type { WarDrawerPlacement, WarDrawerMode, WarDrawerBackdrop, WarDrawerState, WarDrawerReason, WarDrawerContentBehavior, WarDrawerModeMap, WarDrawerMetrics, WarDrawerModeBasis, WarDrawerModeDetail, WarDrawerOutcome, WarDrawerResult, WarDrawerLifecycleDetail, WarDrawerOpenChangeDetail, WarDrawerStateDetail, WarDrawerBackdropDetail, WarDrawerSizeDetail, WarDrawerResizeDetail, WarDrawerSnapDetail, WarDrawerSizeMap } from './drawer-types.js';

registerMessages('drawer', 'en', drawerEnglish);

export interface WarDrawerOptions {
  heading?: string;
  description?: string;
  /** Text or a node placed in the body. */
  content?: string | Node;
  /** Any other drawer properties, for example `{placement: 'left'}`. */
  props?: Partial<WarDrawer>;
  /** Where to append the element; defaults to `document.body`. */
  parent?: HTMLElement;
  /** `shared` mounts every service drawer in one lazily created host that is removed with the last drawer. */
  portalHost?: 'shared' | 'own';
}

export interface WarDrawerRef {
  readonly element: WarDrawer;
  readonly closed: Promise<WarDrawerResult>;
  close(result?: unknown): Promise<WarDrawerOutcome>;
  update(options: Omit<WarDrawerOptions, 'parent'>): void;
}

/** Drawers that currently hold the page scroll, and how to give it back. */

/**
 * Panel that slides in from an edge of the viewport or of its container.
 * @tag war-drawer
 * @slot - Body content.
 * @slot header - Title area, next to the close button.
 * @slot header-actions - Controls before the close button.
 * @slot footer - Actions pinned to the bottom.
 *
 * A direct child `<template>` is lazy content: it is mounted on the first open.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-content-ready - Template content was mounted.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-content-destroyed - Template content was removed after closing.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-before-open - Cancelable; fires before the drawer leaves `closed`.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-before-close - Cancelable; fires for every close reason.
 * @fires {CustomEvent<WarDrawerOpenChangeDetail>} war-open-change - The open state changed, or should change in controlled mode.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-after-open - The enter transition completed.
 * @fires {CustomEvent<WarDrawerLifecycleDetail>} war-after-close - The exit transition completed and focus was restored.
 * @fires {CustomEvent<WarDrawerStateDetail>} war-state-change - `state` changed.
 * @fires {CustomEvent<WarDrawerBackdropDetail>} war-backdrop-click - The backdrop was clicked.
 * @fires {CustomEvent<WarDrawerSizeDetail>} war-size-change - The resolved size in pixels changed.
 * @fires {CustomEvent<WarDrawerResizeDetail>} war-resize - The user resized the drawer with the handle.
 * @fires {CustomEvent<WarDrawerSnapDetail>} war-snap-change - The drawer moved to another snap point.
 * @fires {CustomEvent<WarDrawerModeDetail>} war-mode-change - `modeMap` switched the mode.
 * @fires {CustomEvent<WarDrawerSwipeDetail>} war-swipe-start - Cancelable; a swipe is about to move the drawer.
 * @fires {CustomEvent<WarDrawerSwipeDetail>} war-swipe-move - Live drag progress.
 * @fires {CustomEvent<WarDrawerSwipeDetail>} war-swipe-end - The pointer was released.
 * @fires {CustomEvent<{scrollTop: number}>} war-scroll-end - The body was scrolled to its end.
 * @fires {CustomEvent<object>} war-content-loaded - `loadContent` finished and its content was added.
 * @fires {CustomEvent<{message: string}>} war-content-error - `loadContent` failed.
 * @fires {CustomEvent<{open: boolean}>} war-hydrated - A drawer that starts open finished its first open without replaying the animation.
 * @fires {CustomEvent<{duration: number, velocity: number}>} war-settle - `velocity-settle` chose the duration of the finishing motion.
 * @fires {CustomEvent<WarDrawerSwipeDetail>} war-swipe-cancel - The swipe was interrupted.
 * @cssprop --war-drawer-width - Default width of side drawers.
 * @cssprop --war-drawer-height - Default height of top and bottom drawers.
 * @cssprop --war-drawer-radius - Radius of the two inner corners.
 * @cssprop --war-drawer-elevation - Replaces the panel shadow.
 * @cssprop --war-drawer-padding - Body padding.
 * @cssprop --war-drawer-safe-top - Overrides the top safe-area inset.
 * @cssprop --war-drawer-safe-bottom - Overrides the bottom safe-area inset.
 * @csspart grabber - The drag handle shown with `drag-region="handle"`.
 * @csspart edge - The strip that listens for an opening swipe.
 * @cssprop --war-drawer-edge-offset - Keeps the opening strip clear of system gestures.
 * @csspart handle - The resize separator.
 * @csspart heading - The title set with `heading`.
 * @csspart description - The text set with `description`.
 * @csspart loading - The busy overlay.
 * @cssprop --war-drawer-backdrop - Backdrop color.
 * @cssprop --war-drawer-backdrop-blur - Blur behind the backdrop.
 * @cssprop --war-drawer-duration - Enter duration, also used by exit unless overridden.
 * @cssprop --war-drawer-exit-duration - Exit duration.
 * @cssprop --war-drawer-easing - Enter easing.
 * @cssprop --war-drawer-exit-easing - Exit easing.
 * @cssprop --war-drawer-distance - How far the panel travels when sliding (default 100%).
 * @cssprop --war-drawer-origin - Transform origin for scale.
 * @cssprop --war-drawer-inset-top - Space left free above, for an app bar.
 * @cssprop --war-drawer-inset-bottom - Space left free below, for a footer.
 * @cssprop --war-drawer-stack-offset - How far a drawer moves while a nested one is open.
 */
export class WarDrawer extends DrawerBaseBehaviorProperties {
  static override properties: PropertyDeclarations = {
    ...DrawerBasePanelProperties.properties,
    ...DrawerBaseBehaviorProperties.properties,
  };

  static override styles = [WarElement.styles, drawerCoreStyles];

  /** Loaded when one of their properties is set; `drawer/full` loads all. */
  static override features = defineFeatures({
    swipe: {
      props: {
        swipeToClose: false,
        edgeSwipe: false,
        edgeSize: 24,
        swipeThreshold: 0.4,
        velocityThreshold: 0.5,
        dragRegion: 'surface',
        velocitySettle: false,
      },
      load: () => import('./features/swipe.js'),
    },
    resize: {
      props: {
        resizable: false,
        resizeLabel: '',
        persistKey: '',
        snapPoints: '',
        snapIndex: 0,
        sizeMap: undefined,
        collapseThreshold: 0,
        collapsed: false,
        railSize: '3.5rem',
        expandOnHover: false,
      },
      load: () => import('./features/resize.js'),
    },
    layout: {
      props: {
        contentBehavior: 'overlay',
        contentTarget: undefined,
        modeMap: undefined,
        modeBasis: 'viewport',
        closeOnModeChange: false,
        publishOffsets: false,
        stagger: false,
        keyboardAware: false,
        unstyled: false,
      },
      load: () => import('./features/layout.js'),
    },
    routing: {
      props: {
        hash: '',
        closeOnBack: false,
        closeOnNavigate: false,
        hotkey: '',
      },
      load: () => import('./features/routing.js'),
    },
    status: {
      props: { loading: false, announce: false, testId: '' },
      load: () => import('./features/status.js'),
    },
  });

  /** Attribute that receives the test ids. */
  static testIdAttribute = 'data-testid';

  /** Create, open and, after closing, remove a drawer. */
  static create(options: WarDrawerOptions = {}): WarDrawerRef {
    const element = document.createElement('war-drawer');
    const update: WarDrawerRef['update'] = (next) => {
      Object.assign(element, next.props);
      if (next.heading !== undefined) element.heading = next.heading;
      if (next.description !== undefined)
        element.description = next.description;
      if (next.content !== undefined) element.replaceChildren(next.content);
    };
    update(options);
    if (options.portalHost === 'shared' && !options.parent)
      WarDrawer.acquireHost().append(element);
    else (options.parent ?? document.body).append(element);
    const closed = new Promise<WarDrawerResult>((resolve) => {
      element.addEventListener('war-after-close', (event) => {
        if (event.target !== element) return;
        const { reason, result } = (
          event as CustomEvent<WarDrawerLifecycleDetail>
        ).detail;
        element.remove();
        WarDrawer.releaseHost();
        resolve({ reason, result });
      });
    });
    void element.show();
    return {
      element,
      closed,
      update,
      close: (result) => element.hide('programmatic', result),
    };
  }

  /** Number of `war-drawer-host` elements in the document. */
  static hostCount(): number {
    return document.querySelectorAll('war-drawer-host').length;
  }

  private static acquireHost(): HTMLElement {
    return (
      document.querySelector<HTMLElement>('war-drawer-host') ??
      document.body.appendChild(document.createElement('war-drawer-host'))
    );
  }

  private static releaseHost(): void {
    const host = document.querySelector('war-drawer-host');
    if (host && !host.childElementCount) host.remove();
  }

  /** Add or replace built-in text, for example `registerMessages('fr', {drawerClose: 'Fermer'})`. */
  static registerMessages(
    locale: string,
    messages: Readonly<Record<string, string>>,
  ): void {
    registerSharedMessages(locale, messages);
    document.dispatchEvent(new CustomEvent('war-drawer-messages'));
  }

  constructor() {
    super();
    this.addEventListener('click', (event) => {
      const link = event
        .composedPath()
        .find((node) => node instanceof HTMLAnchorElement && node.href);
      if (link) getDrawerHost(this).onNavigate();
    });
    // A nested drawer reports its state through this one.
    this.addEventListener('war-state-change', (event) => {
      const child = event.target;
      if (child === this || !(child instanceof WarDrawer)) return;
      const { current } = (event as CustomEvent<WarDrawerStateDetail>).detail;
      this.toggleAttribute(
        'data-covered',
        current === 'opening' || current === 'open',
      );
    });
  }
}

defineWarElement('drawer', WarDrawer);

declare global {
  interface HTMLElementTagNameMap {
    'war-drawer': WarDrawer;
  }
}
