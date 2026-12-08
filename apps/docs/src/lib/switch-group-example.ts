import type { Example } from './examples.js';
import {
  actionButton,
  switchExample,
  switchSource,
  type LiveSwitch,
} from './switch-example.js';
import type { Attribute } from './element-example.js';

interface Row {
  label: string;
  name: string;
  attrs?: readonly Attribute[];
  id?: string;
}
interface Feature {
  title: string;
  text: string;
  api: string;
  rows: Row[];
  extra?: (switches: LiveSwitch[], target: HTMLElement) => void;
}

const settings: Row[] = [
  { label: 'Email', name: 'email' },
  { label: 'SMS', name: 'sms' },
  { label: 'Push', name: 'push' },
];

const features: Feature[] = [
  {
    title: 'Switch group with legend',
    text: 'Switches share a group and a fieldset legend names the set.',
    api: 'group, legend',
    rows: settings,
  },
  {
    title: 'Master switch and children',
    text: 'The master follows its children, shows mixed, and drives them all.',
    api: 'master, children',
    rows: [
      { label: 'All notifications', name: 'all', attrs: [['master', true]] },
      ...settings,
    ],
  },
  {
    title: 'Dependent switches',
    text: 'The child switch is disabled and off until its parent is on.',
    api: 'dependsOn, rules',
    rows: [
      { label: 'Sync', name: 'sync', id: 'dep-parent' },
      {
        label: 'Sync over mobile data',
        name: 'mobile',
        attrs: [['depends-on', 'dep-parent']],
      },
    ],
  },
  {
    title: 'Mutually exclusive switches',
    text: 'Turning one exclusive switch on turns the others off.',
    api: 'exclusive',
    rows: ['Light', 'Dark', 'Auto'].map((label) => ({
      label,
      name: label,
      attrs: [['exclusive', true]] as Attribute[],
    })),
  },
  {
    title: 'Select all and clear all',
    text: 'Bulk actions skip locked switches.',
    api: 'selectAll(), clearAll()',
    rows: [
      ...settings,
      {
        label: 'Security alerts',
        name: 'sec',
        attrs: [
          ['locked', true],
          ['lock-reason', 'Required by policy'],
        ],
      },
    ],
    extra: (list, t) => {
      actionButton(t, 'Select all', () => list[0]?.selectAll());
      actionButton(t, 'Clear all', () => list[0]?.clearAll());
    },
  },
  {
    title: 'Presets and profiles',
    text: 'Apply a named profile to the whole group.',
    api: 'presets',
    rows: settings,
    extra: (list, t) => {
      list[0]!.presets = {
        Quiet: { email: true, sms: false, push: false },
        Loud: { email: true, sms: true, push: true },
      };
      for (const name of ['Quiet', 'Loud'])
        actionButton(t, name, () => list[0]?.applyPreset(name));
    },
  },
  {
    title: 'Search and filter settings',
    text: 'Type to hide switches that do not match.',
    api: 'filter',
    rows: [...settings, { label: 'Dark mode', name: 'dark' }],
    extra: (list, t) => {
      const input = t.ownerDocument.createElement('input');
      input.type = 'search';
      input.placeholder = 'Filter settings';
      input.addEventListener('input', () => {
        list[0]!.filter = input.value;
      });
      t.prepend(input);
    },
  },
  {
    title: 'Changed-from-default indicator',
    text: 'A marker appears when a switch differs from its default.',
    api: 'showModified',
    rows: settings.map((r) => ({
      ...r,
      attrs: [['show-modified', true]] as Attribute[],
    })),
  },
  {
    title: 'Locked and managed settings',
    text: 'A locked switch cannot change and explains why.',
    api: 'locked, lockReason',
    rows: [
      {
        label: 'Telemetry',
        name: 'tel',
        attrs: [
          ['locked', true],
          ['lock-reason', 'Managed by your administrator'],
        ],
      },
      ...settings,
    ],
  },
  {
    title: 'Scheduled and timed toggles',
    text: 'The switch turns itself off 3 seconds after it is turned on.',
    api: 'schedule, autoOff',
    rows: [
      { label: 'Guest Wi-Fi', name: 'wifi', attrs: [['auto-off', '3000']] },
    ],
    extra: (list, t) => {
      actionButton(t, 'Schedule on in 3s', () => {
        list[0]!.schedule = new Date(Date.now() + 3000).toISOString();
      });
    },
  },
  {
    title: 'Save and apply patterns',
    text: 'The state is saved to localStorage and restored; apply() sets many at once.',
    api: 'autosave, apply()',
    rows: settings.map((r) => ({
      ...r,
      attrs: [['autosave', `war-switch-demo-${r.name}`]] as Attribute[],
    })),
    extra: (list, t) => {
      actionButton(t, 'Apply { email, push }', () =>
        list[0]?.apply({ email: true, sms: false, push: true }),
      );
    },
  },
  {
    title: 'Switch list virtualisation',
    text: 'Only a window of a long list is rendered; scroll to move the window.',
    api: 'virtual',
    rows: [],
    extra: () => {},
  },
];

export function switchGroupExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `SWIT-A04-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown switch group feature: ${featureId}`);
  return switchExample(
    {
      featureId,
      title: feature.title,
      description: feature.text,
      expectedBehavior: feature.text,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const set = doc.createElement('fieldset');
        const legend = doc.createElement('legend');
        legend.textContent = 'Notifications';
        set.append(legend);
        target.append(set);
        const list: LiveSwitch[] = [];
        const add = (row: Row) => {
          const el = doc.createElement('war-switch') as LiveSwitch;
          el.textContent = row.label;
          el.setAttribute('group', 'demo');
          el.setAttribute('group-label', 'Notifications');
          el.setAttribute('name', row.name);
          if (row.id) el.id = row.id;
          for (const [key, value] of row.attrs ?? [])
            el.setAttribute(key, value === true ? '' : String(value));
          set.append(el);
          list.push(el);
          return el;
        };
        if (feature.rows.length) feature.rows.forEach(add);
        else {
          const box = doc.createElement('div');
          box.style.cssText = 'height:8rem;overflow:auto';
          const total = 1000;
          const window = 8;
          const render = () => {
            const start = Math.floor(box.scrollTop / 24);
            box.replaceChildren(
              ...Array.from({ length: window }, (_, i) => {
                const el = doc.createElement('war-switch');
                el.textContent = `Item ${start + i + 1} of ${total}`;
                return el;
              }),
            );
          };
          box.addEventListener('scroll', render);
          render();
          set.append(box);
        }
        feature.extra?.(list, target);
      },
    },
    (frame) =>
      switchSource(frame, 'Email', [
        ['group', 'demo'],
        ...(features[index]?.rows[0]?.attrs ?? []),
      ]),
  );
}
