import {
  check,
  choice,
  num,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';
import { skeletonSnippet } from '../../lib/skeleton-a09.js';
import type { Framework } from '../../lib/examples.js';

const FRAMEWORKS: [Framework, string][] = [
  ['html', 'HTML'],
  ['react', 'React'],
  ['angular', 'Angular'],
  ['vue', 'Vue'],
  ['blazor', 'Blazor'],
];

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F09',
    title: 'Interactive playground and code generator',
    description:
      'Tune the skeleton and copy matching code for five frameworks; defaults are left out.',
    expectedBehavior:
      'Generated snippets reflect every toggled prop and copy cleanly.',
    controls: [
      choice('variant', 'variant', 'card', ['text', 'rect', 'circle', 'card', 'list-item']),
      num('lines', 'lines', 3, 1, 20),
      choice('animation', 'animation', 'wave', ['wave', 'pulse', 'none']),
      choice('density', 'density', 'comfortable', ['compact', 'comfortable', 'spacious']),
      choice('theme', 'theme', 'light', ['light', 'dark']),
      check('loading', 'loading', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const props = {
        variant: String(values.variant),
        lines: Number(values.lines),
        animation: String(values.animation),
        density: String(values.density),
        loading: values.loading === true,
      };
      const region = doc.createElement('div');
      region.setAttribute('data-theme', String(values.theme));
      const el = skeleton(doc, [
        ['variant', props.variant],
        ['lines', String(props.lines)],
        ['animation', props.animation],
        ['density', props.density],
      ]);
      el.loading = props.loading;
      region.append(el);

      const list = doc.createElement('div');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', 'Framework');
      const code = doc.createElement('pre');
      code.setAttribute('role', 'tabpanel');
      code.tabIndex = 0;
      const status = doc.createElement('span');
      status.setAttribute('role', 'status');
      const tabs: HTMLButtonElement[] = [];
      const select = (index: number) => {
        const [frame, label] = FRAMEWORKS[index]!;
        tabs.forEach((tab, i) => {
          tab.setAttribute('aria-selected', String(i === index));
          tab.tabIndex = i === index ? 0 : -1;
        });
        code.setAttribute('aria-label', label);
        code.textContent = skeletonSnippet(frame, props);
      };
      FRAMEWORKS.forEach(([, label], index) => {
        const tab = doc.createElement('button');
        tab.type = 'button';
        tab.setAttribute('role', 'tab');
        tab.textContent = label;
        tab.addEventListener('click', () => select(index));
        tab.addEventListener('keydown', (event) => {
          const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
          if (!step) return;
          const next = (index + step + FRAMEWORKS.length) % FRAMEWORKS.length;
          select(next);
          tabs[next]!.focus();
        });
        tabs.push(tab);
        list.append(tab);
      });
      select(0);
      const copy = doc.createElement('button');
      copy.type = 'button';
      copy.textContent = 'Copy code';
      copy.addEventListener('click', () => {
        const text = code.textContent ?? '';
        const done = () => (status.textContent = 'Code copied');
        const clipboard = doc.defaultView?.navigator.clipboard;
        if (clipboard) void clipboard.writeText(text).then(done, () => (status.textContent = 'Copy failed'));
        else status.textContent = 'Copy not available';
      });
      target.append(stack(doc, region, list, code, copy, status));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['lines', '3'],
      ['loading', true],
    ]),
);
