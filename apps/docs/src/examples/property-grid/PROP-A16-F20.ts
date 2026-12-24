import { createManager } from '../../lib/history-manager-example.js';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F20',
  title: 'One history for two grids and the app',
  description:
    'Grids that share an adapter share one order of steps, with the actions of the app among them. history.scope local makes each grid undo only its own.',
  expectedBehavior:
    'Change the geometry, drag the box, change the style, then press Undo in the geometry panel: global takes back the style, local its own change.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'scope',
      label: 'history.scope',
      type: 'select',
      default: 'global',
      options: [
        { value: 'global', label: 'global' },
        { value: 'local', label: 'local' },
      ],
    },
  ],
  sources: propertyGridSources(
    "const history = { adapter: manager.adapter, scope: 'global' };\ngeometry.history = history;\nstyle.history = history;",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const manager = createManager((lines) => show(lines));
    const history = {
      adapter: manager.adapter,
      scope: values['scope'] as 'global' | 'local',
    };
    const geometry = await renderPropertyGrid(target, {
      label: 'Geometry',
      toolbar: true,
      history,
      value: { width: 120, height: 80 },
    });
    const style = target.ownerDocument.createElement('war-property-grid');
    Object.assign(style, {
      label: 'Style',
      toolbar: true,
      history,
      value: { fill: 'solid', opacity: 1 },
    });
    let left = 0;
    const box = target.ownerDocument.createElement('p');
    const place = (at: number) => {
      left = at;
      box.textContent = `box at ${left}`;
      box.style.marginInlineStart = `${Math.min(left, 120)}px`;
    };
    place(0);
    box.style.cssText =
      'cursor: grab; touch-action: none; user-select: none; width: max-content;' +
      'border: 1px solid; padding: 0.5rem;';
    const move = (from: number, to: number) => {
      place(to);
      manager.add({
        label: 'Move box',
        apply: () => place(to),
        revert: () => place(from),
      });
    };
    // A drag is one command: from where it began to where it ended.
    box.addEventListener('pointerdown', (down) => {
      const from = left;
      box.setPointerCapture(down.pointerId);
      const drag = (event: PointerEvent) =>
        place(Math.max(0, Math.round(from + event.clientX - down.clientX)));
      box.addEventListener('pointermove', drag);
      box.addEventListener(
        'pointerup',
        () => {
          box.removeEventListener('pointermove', drag);
          if (left !== from) move(from, left);
        },
        { once: true },
      );
    });
    target.append(style, box);
    addButton(target, 'Widen', () =>
      geometry.setValue('width', 200, { record: true }),
    );
    // The same move for who has no pointer.
    addButton(target, 'Move box', () => move(left, left + 10));
    addButton(target, 'Fade', () =>
      style.setValue('opacity', 0.5, { record: true }),
    );
    show = addPanel(target, 'Commands of the app');
  },
};

export default example;
