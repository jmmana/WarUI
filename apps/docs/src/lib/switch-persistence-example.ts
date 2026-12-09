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
const listen = (el: HTMLElement, target: HTMLElement, names: string[]) => {
  const o = out(target);
  for (const n of names)
    el.addEventListener(`war-${n}`, () => {
      o.textContent += `war-${n}\n`;
    });
};

const features: Feature[] = [
  {
    title: 'Persist across visits',
    text: 'The state is stored under persistKey and restored on the next visit.',
    label: 'Remember me',
    attrs: [['persist-key', 'war-switch-demo-persist']],
    setup: (_el, t) => {
      actionButton(t, 'Clear stored value', () =>
        localStorage.removeItem('war-switch-demo-persist'),
      );
    },
  },
  {
    title: 'Sync across tabs and windows',
    text: 'With syncTabs, a change in another tab updates this switch.',
    label: 'Shared setting',
    attrs: [
      ['persist-key', 'war-switch-demo-sync'],
      ['sync-tabs', true],
    ],
    setup: (el, t) => {
      listen(el, t, ['tab-sync']);
      actionButton(t, 'Simulate other tab', () => {
        localStorage.setItem(
          'war-switch-demo-sync',
          JSON.stringify({ c: !el.checked, i: false, t: Date.now() }),
        );
        window.dispatchEvent(
          new StorageEvent('storage', { key: 'war-switch-demo-sync' }),
        );
      });
    },
  },
  {
    title: 'Offline and retry queue',
    text: 'Changes made while offline are queued and emitted as war-sync when back online.',
    label: 'Auto backup',
    attrs: [['offline-queue', true]],
    setup: (el, t) => {
      listen(el, t, ['sync']);
      const o = out(t);
      actionButton(t, 'Show queue', () => {
        o.textContent = `queued: ${el.queue.length}`;
      });
      actionButton(t, 'Flush queue (go online)', () => {
        o.textContent = `flushed: ${el.flushQueue()}`;
      });
    },
  },
  {
    title: 'Optimistic update with rollback',
    text: 'The switch flips at once; if the server rejects, it rolls back.',
    label: 'Public profile',
    attrs: [['optimistic', true]],
    setup: (el, t) => {
      listen(el, t, ['rollback']);
      el.beforeChange = () =>
        new Promise<boolean>((resolve) =>
          setTimeout(() => resolve(false), 800),
        );
    },
  },
  {
    title: 'Server rendering and hydration',
    text: 'Server markup renders first; hydration marks the element and keeps its state.',
    label: 'Notifications',
    attrs: [
      ['ssr', true],
      ['default-checked', true],
    ],
    setup: (el, t) => {
      listen(el, t, ['hydrated']);
    },
  },
  {
    title: 'Works without scripts',
    text: 'A native checkbox is the fallback; the element adopts its state and replaces it.',
    label: 'Newsletter',
    attrs: [
      ['progressive', true],
      ['name', 'newsletter'],
    ],
    setup: (el) => {
      const input = el.ownerDocument.createElement('input');
      input.type = 'checkbox';
      input.name = 'newsletter';
      input.checked = true;
      input.setAttribute('data-fallback', '');
      el.append(input);
    },
  },
  {
    title: 'Conflict resolution of stored state',
    text: 'conflictRule decides between the stored value, the default and the newest.',
    label: 'Compact mode',
    attrs: [
      ['persist-key', 'war-switch-demo-conflict'],
      ['default-checked', true],
      ['conflict-rule', 'newest'],
    ],
    setup: (el, t) => {
      for (const rule of ['stored', 'default', 'newest'])
        actionButton(t, rule, () => {
          el.conflictRule = rule;
        });
    },
  },
  {
    title: 'Many switches on one page',
    text: 'Optional parts render lazily on first hover or focus to keep long lists light.',
    label: 'Setting',
    attrs: [
      ['lazy-parts', true],
      ['help-text', 'Rendered on first interaction.'],
    ],
    setup: (_el, t) => {
      for (let i = 2; i <= 50; i += 1) {
        const sw = t.ownerDocument.createElement('war-switch');
        sw.textContent = `Setting ${i}`;
        sw.setAttribute('lazy-parts', '');
        sw.setAttribute('help-text', 'Rendered on first interaction.');
        t.append(sw);
      }
    },
  },
  {
    title: 'Print and static summary',
    text: 'The printed page shows the state as text instead of a track.',
    label: 'Two-factor',
    attrs: [['default-checked', true]],
    setup: (_el, t) => {
      actionButton(t, 'Print', () => t.ownerDocument.defaultView?.print());
    },
  },
  {
    title: 'Import and export of settings',
    text: 'exportState() returns plain data and importState() applies it back.',
    label: 'Email',
    attrs: [
      ['group', 'prefs'],
      ['name', 'email'],
    ],
    setup: (el, t) => {
      const sms = t.ownerDocument.createElement('war-switch') as LiveSwitch;
      sms.textContent = 'SMS';
      sms.setAttribute('group', 'prefs');
      sms.setAttribute('name', 'sms');
      t.append(sms);
      const o = out(t);
      actionButton(t, 'exportState()', () => {
        o.textContent = JSON.stringify(el.exportState());
      });
      actionButton(t, 'importState({email:on, sms:on})', () => {
        o.textContent = `applied ${el.importState({ email: 'on', sms: 'on' })}`;
      });
    },
  },
  {
    title: 'Safe defaults and fail-safe mode',
    text: 'If the stored value is corrupt or a hook throws, the switch falls back to failSafe.',
    label: 'Telemetry',
    attrs: [
      ['persist-key', 'war-switch-demo-failsafe'],
      ['fail-safe', 'off'],
    ],
    setup: (el, t) => {
      listen(el, t, ['failsafe']);
      actionButton(t, 'Corrupt stored value', () => {
        localStorage.setItem('war-switch-demo-failsafe', '{broken');
        el.remove();
      });
    },
  },
  {
    title: 'Time zone and locale of schedules',
    text: 'A schedule is shown for the chosen time zone and locale.',
    label: 'Scheduled switch',
    attrs: [
      ['schedule', '2030-06-01T15:30:00Z'],
      ['time-zone', 'Asia/Tokyo'],
      ['locale', 'en'],
    ],
    setup: (el, t) => {
      for (const [zone, locale] of [
        ['Asia/Tokyo', 'en'],
        ['America/Mexico_City', 'es'],
        ['UTC', 'de'],
      ])
        actionButton(t, `${zone} ${locale}`, () => {
          el.timeZone = zone!;
          el.locale = locale!;
        });
    },
  },
];

export function switchPersistenceExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const f = features[index];
  if (!f || featureId !== `SWIT-A06-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown switch persistence feature: ${featureId}`);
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
