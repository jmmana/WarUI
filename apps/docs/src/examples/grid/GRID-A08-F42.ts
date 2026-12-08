import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst guide = c.demo.output('Resize guide', 'idle', 'Deferred resize');\nlet pending: number | undefined;\nconst slider = c.demo.input('Name width guide', { type: 'range', min: '80', max: '400', value: '170' }, (v) => {\n  pending = Number(v);\n  guide.textContent = `guide at ${pending}px, column still ${c.layout.get('name').width}px`;\n});\nc.demo.button('Commit resize', () => {\n  if (pending !== undefined) c.layout.resize('name', pending, 'pointer');\n  pending = undefined;\n  guide.textContent = 'committed';\n});\nc.demo.button('Cancel resize', () => {\n  pending = undefined;\n  slider.value = String(c.layout.get('name').width);\n  guide.textContent = 'cancelled';\n});";

export default {
  featureId: 'GRID-A08-F42',
  title: 'Guide-based deferred resizing',
  description:
    'This combines the three deferred resize and guide proposals. A drag previews a constrained edge while existing geometry stays committed, then applies one resize on release.',
  expectedBehavior:
    'During drag the guide moves while committed widths and heights stay unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'resizeCommitMode',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'showResizeGuide',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onResizeCommit',
      description: 'Specified surface; shown here with the headless kit.',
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
    const c = mountColumnDemo(target);
    const guide = c.demo.output('Resize guide', 'idle', 'Deferred resize');
    let pending: number | undefined;
    const slider = c.demo.input(
      'Name width guide',
      { type: 'range', min: '80', max: '400', value: '170' },
      (v) => {
        pending = Number(v);
        guide.textContent = `guide at ${pending}px, column still ${c.layout.get('name').width}px`;
      },
    );
    c.demo.button('Commit resize', () => {
      if (pending !== undefined) c.layout.resize('name', pending, 'pointer');
      pending = undefined;
      guide.textContent = 'committed';
    });
    c.demo.button('Cancel resize', () => {
      pending = undefined;
      slider.value = String(c.layout.get('name').width);
      guide.textContent = 'cancelled';
    });
  },
} satisfies Example;
