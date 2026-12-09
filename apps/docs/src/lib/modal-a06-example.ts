import { check, choice } from './element-example.js';
import { modalArea } from './modal-feature-kit.js';
import type { WarModal, WarModalButton } from '@warlockcode/warui';

const buttons: WarModalButton[] = [
  { value: 'cancel', label: 'Cancel' },
  { value: 'save', label: 'Save', variant: 'primary' },
];
const long = '<p>Scrollable content line.</p>'.repeat(30);

export const modalA06 = modalArea({
  'MODA-A06-F02': {
    title: 'Severity and status styles',
    behavior: 'Each severity adds an icon, an accent and the matching role.',
    control: [
      choice('severity', 'Severity', 'warning', [
        'info',
        'success',
        'warning',
        'danger',
      ]),
      (modal, value) => {
        modal.severity = value as WarModal['severity'];
      },
    ],
  },
  'MODA-A06-F04': {
    title: 'Default and primary actions',
    behavior: 'Enter in the field runs Save, the marked default.',
    props: { buttons, defaultAction: 'save' },
    content: '<input aria-label="Name" />',
  },
  'MODA-A06-F05': {
    title: 'Loading overlay inside the modal',
    behavior: 'The overlay blocks the content while loading.',
    props: { buttons },
    control: [
      check('loading', 'Loading', true),
      (modal, value) => {
        modal.loading = value === true;
      },
    ],
  },
  'MODA-A06-F06': {
    title: 'Illustrations and hero media',
    behavior: 'The hero spans the dialog edge to edge.',
    props: { heroHeight: '8rem' },
    content:
      '<svg slot="hero" viewBox="0 0 4 1" preserveAspectRatio="none" role="img" aria-label="Banner"><rect width="4" height="1" fill="currentColor" opacity="0.2" /></svg><p>Welcome</p>',
  },
  'MODA-A06-F07': {
    title: 'Dividers, shadows and elevation',
    behavior: 'A divider and scroll shadow appear; depth is selectable.',
    props: { dividers: true },
    content: long,
    control: [
      choice('elevation', 'Elevation', '2', ['0', '1', '2', '3']),
      (modal, value) => {
        modal.elevation = Number(value);
      },
    ],
  },
  'MODA-A06-F08': {
    title: 'Backdrop variants',
    behavior: 'The page behind is dimmed, blurred, hidden or untouched.',
    control: [
      choice('backdrop', 'Backdrop', 'blur', ['dim', 'blur', 'solid', 'none']),
      (modal, value) => {
        modal.backdropVariant = value as WarModal['backdropVariant'];
      },
    ],
  },
  'MODA-A06-F09': {
    title: 'Highlight cut-outs',
    behavior: 'The opener button stays highlighted through the backdrop.',
    props: {
      spotlight: '#spotlight-me',
      backdropVariant: 'none',
      placement: 'bottom',
    },
    setup({ button }) {
      button('Highlighted', () => undefined).id = 'spotlight-me';
    },
  },
  'MODA-A06-F10': {
    title: 'Badges and counters in the header',
    behavior: 'The badge counts the clicks while the dialog is open.',
    props: { headerBadge: '0' },
    content: '<button type="button" id="add">Add item</button>',
    setup({ modal }) {
      modal.querySelector('#add')!.addEventListener('click', () => {
        modal.headerBadge = String(Number(modal.headerBadge) + 1);
      });
    },
  },
  'MODA-A06-F11': {
    title: 'Sticky header and footer behaviour',
    behavior: 'Header and footer stay put, or scroll with the content.',
    props: { buttons },
    content: long,
    control: [
      check('scroll', 'Scroll header and footer away'),
      (modal, value) => {
        modal.noSticky = value === true;
      },
    ],
  },
  'MODA-A06-F12': {
    title: 'Animated emphasis and attention',
    behavior: 'Nudge shakes the dialog and shows a text cue.',
    content: '<button type="button" id="nudge">Nudge</button>',
    setup({ modal }) {
      modal
        .querySelector('#nudge')!
        .addEventListener('click', () => modal.attention());
    },
  },
});
