import type { Example } from '../../lib/examples';
import {
  computeCollision,
  createPlacementTracker,
} from '../../../../../packages/core/src/command-palette/collision.js';

const ANCHOR = { width: 200, height: 34 };
const POPOVER = { width: 240, height: 300 };
/** Kept across control changes so the anchor stays where it was dragged. */
const anchorPos = { left: 24, top: 24 };

const example: Example = {
  featureId: 'COMM-A02-F17',
  title: 'Popover collision handling',
  description:
    'Keeps an anchored popover inside the viewport by flipping, shifting or shrinking it. Drag the anchor toward an edge.',
  expectedBehavior:
    'Dragging the anchor toward an edge makes the popover flip, shift or shrink according to the toggles. placementChange reports the placement actually used and fires only when it changes.',
  status: 'planned',
  element: 'war-command-palette',
  api: [
    { kind: 'property', name: 'collision', type: 'object', description: 'Groups flip, shift, fitViewport and collisionPadding. The flat properties below are shortcuts.' },
    { kind: 'property', name: 'flip', type: 'boolean', description: 'Use the opposite side when the preferred one is too small and the other has more room. Default true.' },
    { kind: 'property', name: 'shift', type: 'boolean', description: 'Keep the popover inside the viewport along the horizontal axis. Default true.' },
    { kind: 'property', name: 'fitViewport', type: 'boolean', description: 'Shrink the list max height to the available space. Default true.' },
    { kind: 'property', name: 'collisionPadding', type: 'number', description: 'Space in px kept from the viewport edges. Default 8.' },
    { kind: 'property', name: 'outOfView', type: "'hide' | 'close' | 'keep'", description: 'What happens when the anchor is fully scrolled out of view. Default hide.' },
    { kind: 'event', name: 'war-placement-change', type: "{ placement: 'top' | 'bottom' }", description: 'Emitted when the resolved placement changes.' },
  ],
  controls: [
    { name: 'flip', label: 'flip', type: 'checkbox', default: true },
    { name: 'shift', label: 'shift', type: 'checkbox', default: true },
    { name: 'fitViewport', label: 'fitViewport', type: 'checkbox', default: true },
    { name: 'collisionPadding', label: 'collisionPadding (px)', type: 'number', default: 8, min: 0, max: 60 },
  ],
  sources: {
    html: `<war-command-palette
  mode="popover"
  flip
  shift
  fit-viewport
  collision-padding="8"
></war-command-palette>
<script>
  document.querySelector('war-command-palette')
    .addEventListener('war-placement-change', (e) => console.log(e.detail.placement));
</script>`,
    react: `<WarCommandPalette
  mode="popover"
  flip
  shift
  fitViewport
  collisionPadding={8}
  onPlacementChange={(e) => console.log(e.detail.placement)}
/>`,
    angular: `<war-command-palette
  mode="popover"
  [flip]="true"
  [shift]="true"
  [fitViewport]="true"
  [collisionPadding]="8"
  (placementChange)="onPlacement($event)"
></war-command-palette>`,
    vue: `<WarCommandPalette
  mode="popover"
  flip
  shift
  fit-viewport
  :collision-padding="8"
  @placement-change="onPlacement"
/>`,
    blazor: `<WarCommandPalette Mode="popover"
                   Flip="true"
                   Shift="true"
                   FitViewport="true"
                   CollisionPadding="8"
                   OnPlacementChange="OnPlacement" />`,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, css: string) => {
      const el = doc.createElement(tag);
      el.style.cssText = css;
      return el;
    };

    const canvas = make(
      'div',
      'position:relative;width:100%;height:340px;overflow:hidden;border:1px solid currentColor',
    );
    const anchor = make(
      'div',
      `position:absolute;display:flex;gap:0.25rem;width:${ANCHOR.width}px;height:${ANCHOR.height}px`,
    );
    const handle = make('button', 'cursor:grab;touch-action:none');
    handle.type = 'button';
    handle.textContent = '⠿';
    handle.setAttribute('aria-label', 'Move anchor (drag, or use arrow keys)');
    const input = make('input', 'flex:1;min-width:0');
    input.setAttribute('aria-label', 'Search');
    input.placeholder = 'Search…';
    anchor.append(handle, input);

    const popover = make(
      'div',
      `position:absolute;width:${POPOVER.width}px;overflow:auto;border:1px solid currentColor;background:Canvas`,
    );
    popover.setAttribute('aria-label', 'Results');
    for (let i = 1; i <= 10; i++) {
      const row = make('div', 'height:30px;line-height:30px;padding-inline:0.5rem');
      row.textContent = `Result ${i}`;
      popover.append(row);
    }
    const status = make('p', 'margin:0.5rem 0 0');
    status.setAttribute('aria-live', 'polite');

    let changes = 0;
    const tracker = createPlacementTracker((placement) => {
      changes++;
      status.textContent = `placementChange: ${placement} (${changes} reported)`;
    });

    const layout = (): void => {
      const result = computeCollision(
        { ...anchorPos, ...ANCHOR },
        POPOVER,
        { width: canvas.clientWidth, height: canvas.clientHeight },
        {
          flip: values.flip === true,
          shift: values.shift === true,
          fitViewport: values.fitViewport === true,
          collisionPadding: Number(values.collisionPadding),
        },
      );
      anchor.style.left = `${anchorPos.left}px`;
      anchor.style.top = `${anchorPos.top}px`;
      popover.hidden = result.action !== 'show';
      popover.style.left = `${result.x}px`;
      popover.style.top = `${result.y}px`;
      popover.style.height = `${
        result.maxHeight === undefined
          ? POPOVER.height
          : Math.min(POPOVER.height, result.maxHeight)
      }px`;
      popover.dataset.placement = result.placement;
      tracker.update(result.placement);
    };

    const moveTo = (left: number, top: number): void => {
      anchorPos.left = Math.min(Math.max(left, 0), canvas.clientWidth - ANCHOR.width);
      anchorPos.top = Math.min(Math.max(top, 0), canvas.clientHeight - ANCHOR.height);
      layout();
    };

    let dragging = false;
    handle.addEventListener('pointerdown', (event) => {
      dragging = true;
      handle.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    handle.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const rect = canvas.getBoundingClientRect();
      moveTo(event.clientX - rect.left - 12, event.clientY - rect.top - ANCHOR.height / 2);
    });
    const end = (): void => {
      dragging = false;
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
    handle.addEventListener('keydown', (event) => {
      const step = 10;
      const delta: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      const move = delta[event.key];
      if (!move) return;
      event.preventDefault();
      moveTo(anchorPos.left + move[0], anchorPos.top + move[1]);
    });

    canvas.append(anchor, popover);
    target.replaceChildren(canvas, status);
    layout();
  },
};

export default example;