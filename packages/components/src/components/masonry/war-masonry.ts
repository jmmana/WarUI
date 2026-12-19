import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import {
  createPackerWorker,
  pack,
  resolveTracks,
  type WarMasonryPackItem,
  type WarMasonryPackReply,
  type WarMasonryPackOptions,
  type WarMasonryWorkerLike,
} from './masonry-model.js';
import { masonryStyles } from './masonry-styles.js';
import {
  detectScriptLanguage,
  getMasonryPreset,
  isRtlLanguage,
  migrateMasonryTokens,
  springEasing,
  type WarMasonryTokenMigration,
} from './masonry-extras.js';
import { en as masonryMessages } from '@warlockcode/warui-core/i18n/messages/masonry';
import { registerMessages } from '../../base/messages.js';

import { groups } from './masonry-groups.js';
import type {
  Animatable,
  WarMasonryGeometry,
  WarMasonryItemData,
  WarMasonryPeer,
  WarMasonrySnapshot,
} from './masonry-types.js';

export type {
  WarMasonryGeometry,
  WarMasonryItemData,
  WarMasonryPeer,
  WarMasonrySnapshot,
} from './masonry-types.js';

registerMessages('masonry', 'en', masonryMessages);

import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseLayoutProperties } from './masonry-base-layout-properties.js';

/**
 * @tag war-masonry
 *
 * Packs items of different heights into columns without gaps. Children are
 * items; `items` adds data driven items after them. Items accept `data-span`,
 * `data-column`, `data-order`, `data-group`, `data-key`,
 * `data-aspect-ratio` and `data-priority`.
 *
 * @fires war-layout - The layout was computed.
 * @fires war-items-change - Items were added, removed or changed.
 * @fires war-item-resize - An item changed height.
 * @fires war-reorder - An item moved to a new place.
 * @fires war-item-visible - An item entered the viewport.
 * @fires war-item-hidden - An item left the viewport.
 * @fires war-animation-start - Items start moving.
 * @fires war-animation-end - Items stopped moving.
 * @fires war-animation-cancel - Moving items were cancelled.
 * @csspart base
 * @csspart container
 * @csspart item
 * @csspart empty
 * @slot - The items.
 * @slot empty - Content of the empty state.
 * @cssprop --war-masonry-item-bg - Item background.
 * @cssprop --war-masonry-item-shadow - Item shadow.
 * @cssprop --war-masonry-duration - Duration of the moves.
 * @cssprop --war-masonry-easing - Easing of the moves.
 */
export class WarMasonry extends MasonryBaseLayoutProperties {
  static readonly suffix = 'masonry';


  static override styles = [WarKitElement.styles as never, masonryStyles];




  // ----------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    const host = getMasonryHost(this);
    super.connectedCallback();
    this.addEventListener('keydown', host.onKey);
    this.addEventListener('pointerdown', host.onPointerDown);
    this.addEventListener('focusin', host.onFocusIn);
    this.addEventListener('compositionstart', host.onCompose);
    this.addEventListener('compositionend', host.onCompose);
    globalThis.addEventListener?.('beforeprint', host.onPrint);
    globalThis.addEventListener?.('afterprint', host.onPrint);
    globalThis.addEventListener?.('resize', host.onWindow);
    globalThis.visualViewport?.addEventListener('resize', host.onWindow);
    globalThis.addEventListener?.('scroll', host.onScroll, {
      capture: true,
      passive: true,
    });
    if (this.animationGroup) host.join();
    host.createSizeObserver();
    host.createMutationObserver();
    host.createVisibilityObserver();
    host.schedule();
  }


  override disconnectedCallback(): void {
    const host = getMasonryHost(this);
    super.disconnectedCallback();
    this.removeEventListener('keydown', host.onKey);
    this.removeEventListener('pointerdown', host.onPointerDown);
    this.removeEventListener('focusin', host.onFocusIn);
    this.removeEventListener('compositionstart', host.onCompose);
    this.removeEventListener('compositionend', host.onCompose);
    globalThis.removeEventListener?.('beforeprint', host.onPrint);
    globalThis.removeEventListener?.('afterprint', host.onPrint);
    globalThis.removeEventListener?.('resize', host.onWindow);
    globalThis.visualViewport?.removeEventListener('resize', host.onWindow);
    globalThis.removeEventListener?.('scroll', host.onScroll, {
      capture: true,
    });
    host.leave();
    host.ownWorker?.terminate();
    host.ownWorker = null;
    host.workerKey = '';
    host.workerResult = null;
    host.sizes?.disconnect();
    host.mutations?.disconnect();
    host.visibility?.disconnect();
    this.cancelAnimations();
    cancelAnimationFrame(host.frame);
    host.frame = 0;
  }


  protected override updated(changed: PropertyValues): void {
    const host = getMasonryHost(this);
    super.updated(changed);
    host.bind();
    const own = host.hasLayoutChange(changed);
    if (changed.has('items')) {
      this.send('items-change', { count: this.items.length });
      if (this.announceChanges)
        this.speak(this.text('kitItems', { count: this.items.length }));
    }
    if (changed.has('performanceBudget')) host.degraded = false;
    if (changed.has('animationGroup')) {
      host.leave();
      host.join();
    }
    if (changed.has('safeAreaPadding'))
      this.style.setProperty(
        '--war-masonry-safe-extra',
        `${this.safeAreaPadding}px`,
      );
    if (changed.has('ssrColumns') && this.ssrColumns > 0)
      this.style.setProperty(
        '--war-masonry-ssr-columns',
        String(this.ssrColumns),
      );
    if (changed.has('tokenMap')) host.applyTokenMap();
    if (own) host.schedule();
  }
}

defineWarElement('masonry', WarMasonry);

declare global {
  interface HTMLElementTagNameMap {
    'war-masonry': WarMasonry;
  }
}
