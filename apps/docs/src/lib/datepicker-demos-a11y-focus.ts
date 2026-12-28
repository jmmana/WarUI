import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => Date.UTC(2024, 2, 21, 12);

/** Contrast of two `rgb()` colours, or nothing when either is written another way. */
function contrast(one: string, two: string): string | undefined {
  const light = (color: string) => {
    const parts = /^rgba?\((\d+), (\d+), (\d+)/.exec(color);
    if (!parts) return undefined;
    const [r, g, b] = parts.slice(1).map((part) => {
      const channel = Number(part) / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const a = light(one);
  const b = light(two);
  if (a === undefined || b === undefined) return undefined;
  return ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2);
}

/** Logs the ring of the focused day against the page behind the calendar. */
function readRing(h: Harness): void {
  const cell = h.el.shadowRoot?.querySelector<HTMLElement>(
    '[data-day][tabindex="0"]',
  );
  if (!cell) return;
  cell.focus();
  const ring = getComputedStyle(cell).outlineColor;
  let surface = 'rgb(255, 255, 255)';
  for (let at: Element | null = h.el; at; at = at.parentElement) {
    const color = getComputedStyle(at).backgroundColor;
    if (color && !/transparent|, 0\)$/.test(color)) {
      surface = color;
      break;
    }
  }
  h.log(
    `ring ${ring} on ${surface}: ${contrast(ring, surface) ?? 'unknown'}:1 (needs 3:1)`,
  );
}

/** Focus and error demos (DATE-A16). */
export const a11yFocusDemos: Record<string, Feature> = {
  'DATE-A16-F11': {
    title: 'Escape closes and returns focus',
    behaviour:
      'Open it, press Escape or pick a day: focus goes back where restoreFocus says. The log shows why it closed.',
    props: { display: 'popup', now },
    controls: [
      {
        name: 'restoreFocus',
        label: 'Return focus to',
        type: 'select',
        default: 'trigger',
        options: [
          { value: 'trigger', label: 'the calendar button' },
          { value: 'opener', label: 'whatever opened it' },
          { value: 'none', label: 'nowhere' },
        ],
      },
      {
        name: 'closeOnSelect',
        label: 'Close on select',
        type: 'checkbox',
        default: true,
      },
    ],
    setup: (h) => {
      h.el.addEventListener('war-open-change', (event) => {
        const { open, reason } = (event as CustomEvent).detail;
        h.log(open ? 'opened' : `closed: ${reason}`);
      });
      h.button('Open from this button', () => h.el.show());
    },
    script: "picker.restoreFocus = 'opener';",
  },
  'DATE-A16-F13': {
    title: 'Validation error exposure',
    behaviour:
      'Submit with no date: the message is announced, the field is aria-invalid and points to it, and focus goes to the picker.',
    props: {
      display: 'popup',
      defaultValue: undefined,
      label: 'Departure date',
      now,
    },
    controls: [
      { name: 'required', label: 'Required', type: 'checkbox', default: true },
      {
        name: 'errorMessage',
        label: 'Custom error message',
        type: 'text',
        default: '',
      },
    ],
    setup: (h) => {
      inForm(h);
      h.button('read attributes', () => {
        const input = h.el.shadowRoot?.querySelector('input');
        h.log(
          `aria-invalid ${input?.getAttribute('aria-invalid') ?? 'false'}, aria-errormessage ${input?.getAttribute('aria-errormessage') ?? 'none'}`,
        );
      });
    },
  },
  'DATE-A16-F15': {
    title: 'Visible focus indicators',
    behaviour:
      'Tab into the grid: the ring stays apart from the selected day. Change its width and offset, or show it after a click too.',
    props: { now },
    controls: [
      {
        name: 'focusRingWidth',
        label: 'Ring width (px)',
        type: 'number',
        default: 2,
        min: 2,
        max: 6,
      },
      {
        name: 'focusRingOffset',
        label: 'Ring offset (px)',
        type: 'number',
        default: 1,
        min: 0,
        max: 4,
      },
      {
        name: 'focusVisibleOnly',
        label: 'Ring for the keyboard only',
        type: 'checkbox',
        default: true,
      },
    ],
    setup: (h) => {
      h.button('red ring', () => {
        h.el.style.setProperty('--war-dtp-focus-color', 'rgb(179, 38, 30)');
      });
      h.button('check contrast', () => readRing(h));
    },
    script:
      "picker.style.setProperty('--war-dtp-focus-color', 'rgb(179, 38, 30)');",
  },
};
