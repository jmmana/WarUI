import type { Example } from '../../lib/examples.js';
import {
  applyPresentationStyle,
  modalPositionStyle,
  type ModalAlign,
  type ModalPosition,
} from '../../../../../packages/components/src/controllers/overlay/presentation.js';

const example: Example = {
  featureId: 'COMM-A02-F06',
  title: 'Command palette modal position',
  description:
    'Controls where the modal palette sits: centered, top-offset or custom. A top offset keeps the input steady while the result count changes. The live demo is contained in a 480px preview stage and uses the presentation helpers; the command palette element itself is not implemented yet, so the framework snippets show the planned API. Recommended default: position="top" with topOffset="12vh".',
  expectedBehavior:
    'With position=top, the input stays at a fixed vertical position while the results shrink. With position=center, the dialog re-centers as its height changes. The align option shifts the dialog horizontally. An offset that would push the dialog off screen is clamped so the input stays visible; below 400px viewport height the dialog falls back to the top with an 8px margin.',
  status: 'planned',
  api: [
    { kind: 'property', name: 'position', type: "'center' | 'top' | 'custom'", description: 'Vertical placement. top and custom pin the top edge; custom takes topOffset as given.' },
    { kind: 'property', name: 'topOffset', type: 'string', description: 'Any CSS length. Clamped so the input stays visible. Defaults to 12vh.' },
    { kind: 'property', name: 'align', type: "'start' | 'center' | 'end'", description: 'Horizontal alignment of the dialog.' },
  ],
  controls: [
    {
      name: 'position',
      label: 'Position',
      type: 'select',
      default: 'top',
      options: [
        { value: 'center', label: 'center' },
        { value: 'top', label: 'top' },
        { value: 'custom', label: 'custom' },
      ],
    },
    { name: 'topOffset', label: 'Top offset (CSS length)', type: 'text', default: '12vh' },
    {
      name: 'align',
      label: 'Align',
      type: 'select',
      default: 'center',
      options: [
        { value: 'start', label: 'start' },
        { value: 'center', label: 'center' },
        { value: 'end', label: 'end' },
      ],
    },
    { name: 'results', label: 'Result count', type: 'number', default: 8, min: 0, max: 20 },
  ],
  sources: {
    html: `<war-command-palette open position="top" top-offset="12vh" align="center"></war-command-palette>`,
    react: `<WarCommandPalette open position="top" topOffset="12vh" align="center" />`,
    angular: `<war-command-palette [open]="true" position="top" topOffset="12vh" align="center"></war-command-palette>`,
    vue: `<WarCommandPalette open position="top" top-offset="12vh" align="center" />`,
    blazor: `<WarCommandPalette Open="true" Position="top" TopOffset="12vh" Align="center" />`,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const stage = doc.createElement('div');
    stage.style.cssText =
      'position:relative;overflow:hidden;height:480px;border:1px solid currentColor';
    target.replaceChildren(stage);

    const panel = doc.createElement('div');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Command palette');
    panel.style.cssText =
      'box-sizing:border-box;overflow:auto;padding:12px;width:min(420px, calc(100% - 16px));background:Canvas;color:CanvasText;border:1px solid currentColor';
    applyPresentationStyle(
      panel,
      modalPositionStyle({
        position: String(values.position) as ModalPosition,
        topOffset: String(values.topOffset),
        align: String(values.align) as ModalAlign,
        viewportHeight: stage.clientHeight || 480,
        contained: true,
      }),
    );
    const input = doc.createElement('input');
    input.type = 'search';
    input.setAttribute('aria-label', 'Search commands');
    input.style.cssText = 'display:block;width:100%;box-sizing:border-box';
    const list = doc.createElement('ul');
    const count = Math.max(0, Math.floor(Number(values.results)) || 0);
    for (let index = 1; index <= count; index++) {
      const item = doc.createElement('li');
      item.textContent = `Command ${index}`;
      list.append(item);
    }
    panel.append(input, list);
    stage.append(panel);
  },
};

export default example;