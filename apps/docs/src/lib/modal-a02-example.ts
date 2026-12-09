import { choice, check } from './element-example.js';
import { modalActions, modalArea } from './modal-feature-kit.js';
import type { WarModal } from '@warlockcode/warui';

const long = '<p>Scrollable content line.</p>'.repeat(30);

export const modalA02 = modalArea({
  'MODA-A02-F02': {
    title: 'Centred, top and anchored placement',
    behavior: 'The dialog appears at the selected position.',
    props: { offset: '2rem' },
    control: [
      choice('placement', 'Placement', 'top', [
        'center',
        'top',
        'bottom',
        'start',
        'end',
      ]),
      (modal, value) => {
        modal.placement = value as WarModal['placement'];
      },
    ],
  },
  'MODA-A02-F03': {
    title: 'Full screen mode',
    behavior: 'The dialog fills the screen, always or below 700px.',
    props: { fullscreenBelow: 700 },
    control: [
      check('fullscreen', 'Full screen', true),
      (modal, value) => {
        modal.fullscreen = value === true;
      },
    ],
  },
  'MODA-A02-F04': {
    title: 'Drawer and sheet variants',
    behavior: 'Drawers dock to a side; swiping a sheet header down closes it.',
    control: [
      choice('variant', 'Variant', 'drawer', ['dialog', 'drawer', 'sheet']),
      (modal, value) => {
        modal.variant = value as WarModal['variant'];
        modal.edge = value === 'sheet' ? 'bottom' : 'end';
      },
    ],
  },
  'MODA-A02-F07': {
    title: 'Resizable panels',
    behavior:
      'Drag the corner or use arrow keys on it; the size is remembered.',
    props: { resizable: true, persistKey: 'docs-resize' },
  },
  'MODA-A02-F08': {
    title: 'Draggable panels',
    behavior: 'Drag the header, or use arrows on the move button.',
    props: { movable: true },
  },
  'MODA-A02-F09': {
    title: 'Maximise and minimise',
    behavior: 'The header buttons maximise, minimise and restore.',
    props: { maximizable: true, minimizable: true },
    content: '<input aria-label="Draft" value="State is kept" />',
  },
  'MODA-A02-F10': {
    title: 'Content-driven height',
    behavior: 'The height follows the content up to the limit, then scrolls.',
    props: { maxHeight: '60dvh' },
    content: `<details><summary>More</summary>${long}</details>`,
  },
  'MODA-A02-F11': {
    title: 'Edge-to-edge and padding control',
    behavior: 'Flush mode removes the body padding.',
    control: [
      check('flush', 'Flush body', true),
      (modal, value) => {
        modal.flush = value === true;
      },
    ],
  },
  'MODA-A02-F12': {
    title: 'Safe areas and on-screen keyboards',
    behavior:
      'The panel keeps device safe areas and moves above a virtual keyboard.',
    content: `<label>Note <input /></label>${modalActions}`,
  },
});
