import { css, type ReactiveController } from 'lit';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { WarDockManager } from '../war-dock-manager.js';
import { handleAction } from '../resize/actions.js';
import { appearanceStyles } from '../resize/appearance.js';
import { setKnown } from '../resize/baseline.js';
import { syncContainer, type ContainerWatch } from '../resize/container.js';
import { syncContent } from '../resize/content.js';
import { createDrags } from '../resize/drags.js';
import { emitLayoutErrors } from '../resize/layout-check.js';
import { syncHighlight } from '../resize/link.js';
import { createPixelSync } from '../resize/link-sync.js';
import { getPlace, handleKey, syncSplitters } from '../resize/splitters.js';

export * from '../resize/api.js';

const dragStyles = css`
  :host([data-resizing]) {
    user-select: none;
    -webkit-user-select: none;
    cursor: col-resize;
  }
  :host([data-resizing='vertical']) {
    cursor: row-resize;
  }
`;

export const styles = css`
  ${appearanceStyles}
  ${dragStyles}
`;

/** What the splitters listen to, on the shadow root and on the element. */
function getListeners(
  host: WarDockManager,
  drags: ReturnType<typeof createDrags>,
  content: ReturnType<typeof syncContent>,
): [EventTarget, string, (event: Event) => void][] {
  const root = host.renderRoot;
  const highlight = (event: Event): void => syncHighlight(host, event);
  return [
    [root, 'keydown', (e) => handleKey(host, e as KeyboardEvent)],
    [root, 'pointerdown', (e) => drags.start(e)],
    [
      root,
      'dblclick',
      (event) => {
        const place = getPlace(host, event);
        if (place) handleAction(host, place.order, place.index, 'pointer');
      },
    ],
    ...['pointerover', 'pointerout', 'focusin', 'focusout'].map(
      (type): [EventTarget, string, (event: Event) => void] => [
        root,
        type,
        highlight,
      ],
    ),
    // Sizes the app may send back are not new sizes to reset to.
    [
      host,
      'war-layout-change',
      (event) =>
        setKnown(
          host,
          (event as CustomEvent<{ layout: DockLayout }>).detail.layout,
        ),
    ],
    [host, 'war-container-resize', () => content.record()],
  ];
}

/** Takes over the splitters of one dock manager once this feature loads. */
export function createController(host: WarDockManager): ReactiveController {
  const drags = createDrags(host);
  const content = syncContent(host);
  const pixels = createPixelSync(host);
  const listeners = getListeners(host, drags, content);
  let watch: ContainerWatch | null = null;
  let layout: DockLayout | null = null;
  return {
    hostConnected() {
      for (const [target, type, run] of listeners)
        target.addEventListener(type, run, true);
      watch = syncContainer(host);
    },
    hostDisconnected() {
      drags.close('restore');
      watch?.stop();
      pixels.stop();
      content.stop();
      for (const [target, type, run] of listeners)
        target.removeEventListener(type, run, true);
    },
    hostUpdate() {
      drags.sync();
      if (host.layout === layout) return;
      layout = host.layout;
      emitLayoutErrors(host, layout);
    },
    hostUpdated() {
      syncSplitters(host);
      pixels.schedule();
      watch?.record();
      content.record();
    },
  };
}
