import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import * as ssr from '../../../../../packages/components/src/components/button/button-ssr.js';
export default buttonExample(
  {
    featureId: 'BUTT-A12-F15',
    title: 'Partial hydration islands',
    description:
      'Islands hydrate on load, idle, first interaction or visibility; untouched islands stay static.',
    expectedBehavior:
      'Only the load island hydrates at first; the interaction island hydrates on its first pointer press.',
    controls: [
      choice('strategy', 'Second island strategy', 'interaction', [
        'interaction',
        'idle',
        'load',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      const first = button(doc, 'Load island');
      first.setAttribute('data-war-island', 'load');
      const second = button(doc, 'Later island');
      second.setAttribute('data-war-island', String(values.strategy));
      const hydrated: string[] = [];
      const controller = ssr.warButtonHydrateIslands(target, (element) => {
        hydrated.push(element.textContent ?? '');
        output.textContent = `Hydrated: ${hydrated.join(', ')}`;
      });
      target.append(first, second, output);
      output.textContent = `Hydrated: ${[...controller.hydrated].length}`;
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nwarButtonHydrateIslands(document, (el) => import('./hydrate.js').then((m) => m.hydrate(el)));",
);
