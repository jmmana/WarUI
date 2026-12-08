import type { Example } from './examples.js';
import { alertExample, check, choice } from './alert-example.js';
import type { Attribute } from './element-example.js';

interface Feature {
  title: string;
  text: string;
  message: string;
  attrs: readonly Attribute[];
  markup?: string;
  controls?: Example['controls'];
  configure?: Parameters<typeof alertExample>[0]['configure'];
}

const long =
  'This message is intentionally long so that clamping, truncation and expansion can be seen. It keeps going for several sentences to exceed any small line limit and demonstrate the behaviour.';
const img =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="gray"/></svg>';

const features: Feature[] = [
  {
    title: 'Title and description',
    text: 'The heading and description fill two text regions with a clear hierarchy.',
    message: 'Extra body text in the default slot.',
    attrs: [
      ['heading', 'Deployment finished'],
      ['description', 'Version 2.4 is live.'],
    ],
  },
  {
    title: 'Rich HTML and component content',
    text: 'Links and lists inside the alert stay interactive and spaced.',
    message: 'Read the notes:',
    attrs: [['severity', 'info']],
    markup:
      ' <a href="#notes">release notes</a><ul><li>Faster start</li><li>New theme</li></ul>',
  },
  {
    title: 'Supporting media',
    text: 'An image is placed at the chosen position and the text reflows.',
    message: 'Your report is ready.',
    attrs: [
      ['media', img],
      ['media-alt', ''],
      ['media-position', 'start'],
    ],
    controls: [
      choice('position', 'Media position', 'start', [
        'start',
        'end',
        'top',
        'bottom',
      ]),
    ],
    configure: (alert, _t, v) =>
      alert.setAttribute('media-position', String(v.position)),
  },
  {
    title: 'Close button presence',
    text: 'Toggle closable and closeButton; clicking close emits the close event.',
    message: 'You can dismiss this alert.',
    attrs: [['closable', true]],
    controls: [
      check('closable', 'Closable', true),
      check('closeButton', 'Show close button', true),
    ],
    configure: (alert, _t, v) => {
      alert.toggleAttribute('closable', Boolean(v.closable));
      alert.setAttribute('close-button', String(v.closeButton));
    },
  },
  {
    title: 'Action area',
    text: 'Buttons placed in the actions slot stay aligned.',
    message: 'A new version is available.',
    attrs: [['severity', 'info']],
    markup:
      '<war-button slot="actions">Update</war-button><war-button slot="actions">Later</war-button>',
  },
  {
    title: 'Compact single-line mode',
    text: 'Single-line mode keeps the content on one line with an ellipsis.',
    message: long,
    attrs: [
      ['single-line', true],
      ['compact', true],
    ],
    controls: [check('singleLine', 'Single line', true)],
    configure: (alert, _t, v) =>
      alert.toggleAttribute('single-line', Boolean(v.singleLine)),
  },
  {
    title: 'Expandable long content',
    text: 'Long content is clamped and expands with Show more.',
    message: long,
    attrs: [
      ['max-lines', '2'],
      ['expandable', true],
    ],
    controls: [choice('lines', 'Max lines', '2', ['1', '2', '3'])],
    configure: (alert, _t, v) =>
      alert.setAttribute('max-lines', String(v.lines)),
  },
  {
    title: 'Timestamp and meta',
    text: 'Timestamp and meta text appear in a secondary style.',
    message: 'Backup completed.',
    attrs: [
      ['timestamp', '2026-12-07 09:30'],
      ['meta', 'Nightly job'],
    ],
  },
  {
    title: 'Inline code and shortcuts',
    text: 'Code and kbd markup get monospace styling.',
    message: 'Run ',
    attrs: [['severity', 'info']],
    markup: '<code>pnpm test</code> or press <kbd>Ctrl</kbd> + <kbd>K</kbd>.',
  },
  {
    title: 'Skeleton loading placeholder',
    text: 'Loading swaps the text for a skeleton of similar height.',
    message: 'Loaded content.',
    attrs: [['loading', true]],
    controls: [check('loading', 'Loading', true)],
    configure: (alert, _t, v) =>
      alert.toggleAttribute('loading', Boolean(v.loading)),
  },
  {
    title: 'Multi-message list',
    text: 'An array of messages renders as a list inside one alert.',
    message: 'Please fix:',
    attrs: [['severity', 'warning']],
    configure: (alert) => {
      alert.messages = [
        'Name is required',
        'Email is invalid',
        'Password is too short',
      ];
    },
  },
  {
    title: 'Content prioritisation',
    text: 'Secondary content is collapsed until the details toggle is opened.',
    message: 'Disk almost full.',
    attrs: [['priority', 'primary']],
    markup:
      '<span slot="secondary"> 12 GB free of 512 GB. Clean up old backups.</span>',
    controls: [
      choice('priority', 'Priority', 'primary', ['all', 'primary', 'auto']),
    ],
    configure: (alert, _t, v) =>
      alert.setAttribute('priority', String(v.priority)),
  },
];

export function alertContentExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const f = features[index];
  if (!f || featureId !== `ALER-A02-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown alert content feature: ${featureId}`);
  return alertExample({
    featureId,
    title: f.title,
    description: f.text,
    expectedBehavior: f.text,
    controls: f.controls ?? [],
    message: f.message,
    attributes: f.attrs,
    markup: f.markup,
    configure: f.configure,
  });
}
