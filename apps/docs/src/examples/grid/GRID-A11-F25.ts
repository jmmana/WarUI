import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let say = (_: string) => {};\nconst { selection, demo } = mountSelectDemo(target, {\n  keyboard: true,\n  selection: { announce: (message) => say(message), onSelectionChanging: (change) => change.next.length <= 5 },\n});\nconst region = demo.output('Announcement', 'Select rows');\nsay = (message) => (region.textContent = message);\ndemo.button('Select 3', () => selection.set(['1', '2', '3']));\ndemo.button('Select 8', () => selection.set(['1', '2', '3', '4', '5', '6', '7', '8']));";

export default {
  featureId: 'GRID-A11-F25',
  title: 'Screen reader announcements for selection and navigation',
  description:
    'A built-in polite live region announces selection changes, range results, page changes and vetoed actions, using customizable and localizable message templates. Announcements are throttled to avoid noise. This gives non-visual users confirmation that visual users get from highlighting.',
  expectedBehavior: 'Selecting, clearing and refused changes are announced.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'announce',
      description:
        'Receives selection and veto messages for a polite live region.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let say = (_: string) => {};
    const { selection, demo } = mountSelectDemo(target, {
      keyboard: true,
      selection: {
        announce: (message) => say(message),
        onSelectionChanging: (change) => change.next.length <= 5,
      },
    });
    const region = demo.output('Announcement', 'Select rows');
    say = (message) => (region.textContent = message);
    demo.button('Select 3', () => selection.set(['1', '2', '3']));
    demo.button('Select 8', () =>
      selection.set(['1', '2', '3', '4', '5', '6', '7', '8']),
    );
  },
} satisfies Example;
