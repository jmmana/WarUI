import type { Example } from './examples.js';
import type { Attribute } from './element-example.js';
import {
  actionButton,
  liveSwitch,
  switchExample,
  switchSource,
  type LiveSwitch,
} from './switch-example.js';

interface Feature {
  title: string;
  text: string;
  label: string;
  attrs: readonly Attribute[];
  setup?: (el: LiveSwitch, target: HTMLElement) => void;
}

const out = (target: HTMLElement): HTMLElement => {
  const o = target.ownerDocument.createElement('pre');
  target.append(o);
  return o;
};
const extra = (
  target: HTMLElement,
  label: string,
  attrs: Record<string, string>,
) => {
  const el = target.ownerDocument.createElement('war-switch') as LiveSwitch;
  el.textContent = label;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  target.append(el);
  return el;
};

const features: Feature[] = [
  {
    title: 'Native form participation',
    text: 'The switch submits with its form, using the mapped value, true/false or on/off.',
    label: 'Newsletter',
    attrs: [
      ['name', 'newsletter'],
      ['submit-as', 'onoff'],
    ],
    setup: (el, t) => {
      const form = t.ownerDocument.createElement('form');
      el.replaceWith(form);
      form.append(el);
      const o = out(t);
      actionButton(t, 'Submit (inspect FormData)', () => {
        o.textContent = JSON.stringify([...new FormData(form).entries()]);
      });
      for (const mode of ['mapped', 'boolean', 'onoff'])
        actionButton(t, `submitAs ${mode}`, () => {
          el.submitAs = mode;
        });
    },
  },
  {
    title: 'Dark mode and theme switch',
    text: 'The theme pattern cycles light, dark and system.',
    label: 'Theme',
    attrs: [['pattern', 'theme']],
    setup: (el, t) => {
      const o = out(t);
      el.addEventListener('war-change', (e) => {
        o.textContent = `theme = ${(e as CustomEvent<{ value: string }>).detail.value}`;
      });
    },
  },
  {
    title: 'Consent and preference switches',
    text: 'The consent pattern submits granted or denied for each purpose.',
    label: 'Analytics cookies',
    attrs: [
      ['pattern', 'consent'],
      ['name', 'analytics'],
      ['reason', 'Helps us improve the product.'],
      ['show-reason', true],
    ],
    setup: (_el, t) => {
      extra(t, 'Marketing emails', { pattern: 'consent', name: 'marketing' });
    },
  },
  {
    title: 'Feature flag management',
    text: 'The flags pattern maps on and off to enabled and disabled, with a change marker.',
    label: 'New checkout',
    attrs: [
      ['pattern', 'flags'],
      ['show-modified', true],
    ],
    setup: (_el, t) => {
      extra(t, 'Beta search', { pattern: 'flags', 'show-modified': '' });
    },
  },
  {
    title: 'Permission and role switches',
    text: 'The permissions pattern maps to allow and deny; locked rows explain why.',
    label: 'Can edit',
    attrs: [['pattern', 'permissions']],
    setup: (_el, t) => {
      extra(t, 'Can delete', {
        pattern: 'permissions',
        locked: '',
        'lock-reason': 'Only owners can delete.',
      });
    },
  },
  {
    title: 'Device and connection switches',
    text: 'The device pattern maps to connected and disconnected, with a busy state while connecting.',
    label: 'Bluetooth',
    attrs: [['pattern', 'device']],
    setup: (el) => {
      el.beforeChange = () =>
        new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 800));
    },
  },
  {
    title: 'Live updates from the server',
    text: 'applyRemote() applies a server value and the conflict policy decides what a local edit does.',
    label: 'Shared setting',
    attrs: [['conflict', 'ask']],
    setup: (el, t) => {
      const o = out(t);
      el.addEventListener('war-conflict', (e) => {
        o.textContent = `conflict: ${JSON.stringify((e as CustomEvent).detail)}`;
      });
      actionButton(t, 'Server says on', () => el.applyRemote(true));
      actionButton(t, 'Server says off', () => el.applyRemote(false));
      actionButton(t, 'Take server', () => el.resolveConflict(true));
      actionButton(t, 'Keep mine', () => el.resolveConflict(false));
    },
  },
  {
    title: 'Audit and history of changes',
    text: 'Changes are recorded locally and undo() reverts the last one.',
    label: 'Maintenance mode',
    attrs: [['track-history', true]],
    setup: (el, t) => {
      const o = out(t);
      const show = () => {
        o.textContent = el.history
          .map(
            (h) =>
              `${new Date(h.at).toISOString()} ${h.from} -> ${h.to} (${h.cause})`,
          )
          .join('\n');
      };
      el.addEventListener('war-change', () => queueMicrotask(show));
      actionButton(t, 'undo()', () => {
        el.undo();
        show();
      });
    },
  },
  {
    title: 'Switch inside tables and grids',
    text: 'The cell variant shrinks to a table cell; bulkToggle() flips the whole column.',
    label: 'Row',
    attrs: [
      ['variant', 'cell'],
      ['group', 'col'],
    ],
    setup: (el, t) => {
      const table = t.ownerDocument.createElement('table');
      const rows = ['Alice', 'Bob', 'Carol'].map((name) => {
        const row = table.insertRow();
        row.insertCell().textContent = name;
        const sw = t.ownerDocument.createElement('war-switch') as LiveSwitch;
        sw.setAttribute('variant', 'cell');
        sw.setAttribute('group', 'col');
        sw.textContent = name;
        row.insertCell().append(sw);
        return sw;
      });
      el.replaceWith(table);
      actionButton(t, 'bulkToggle()', () => rows[0]?.bulkToggle());
    },
  },
  {
    title: 'Events and imperative API',
    text: 'Listen to change, focus and invalid, and drive the switch with focus(), toggle() and setChecked().',
    label: 'Alerts',
    attrs: [['required', true]],
    setup: (el, t) => {
      const o = out(t);
      for (const name of ['war-change', 'focusin', 'invalid'])
        el.addEventListener(name, () => {
          o.textContent += `${name}\n`;
        });
      actionButton(t, 'focus()', () => el.focus());
      actionButton(t, 'toggle()', () => el.toggle());
      actionButton(t, 'reportValidity()', () => el.reportValidity());
    },
  },
  {
    title: 'Analytics-free usage hooks',
    text: 'Local counters and a war-interaction event; nothing leaves the page.',
    label: 'Compact view',
    attrs: [],
    setup: (el, t) => {
      const o = out(t);
      const show = () => {
        o.textContent = JSON.stringify(el.getStats());
      };
      el.addEventListener('war-interaction', show);
      actionButton(t, 'getStats()', show);
    },
  },
  {
    title: 'Testing and debugging helpers',
    text: 'Testing mode adds a stable data-testid and disables animation; getState() returns a snapshot.',
    label: 'Debug',
    attrs: [
      ['testing', true],
      ['name', 'debug'],
    ],
    setup: (el, t) => {
      const o = out(t);
      actionButton(t, 'getState()', () => {
        o.textContent = JSON.stringify(el.getState(), null, 2);
      });
    },
  },
];

export function switchUsecaseExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const f = features[index];
  if (!f || featureId !== `SWIT-A05-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown switch use-case feature: ${featureId}`);
  return switchExample(
    {
      featureId,
      title: f.title,
      description: f.text,
      expectedBehavior: f.text,
      controls: [],
      render(target) {
        liveSwitch(target, f.label, f.attrs, (el) => f.setup?.(el, target));
      },
    },
    (frame) => switchSource(frame, f.label, f.attrs),
  );
}
