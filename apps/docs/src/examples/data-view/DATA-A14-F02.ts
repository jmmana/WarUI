import { check } from '../../lib/element-example.js';
import type { Example, Framework } from '../../lib/examples.js';
import type { PlaygroundValues } from '../../lib/data-view-playground.js';
import { getPlaygroundSource } from '../../lib/data-view-source.js';
import playground from './DATA-A14-F01.js';

const controls = [
  ...playground.controls,
  check('onlyChanged', 'Show only non-default options', true),
];

const sourcesFor = (values: PlaygroundValues) => {
  const of = (frame: Framework) => getPlaygroundSource(frame, values);
  return {
    html: of('html'),
    react: of('react'),
    angular: of('angular'),
    vue: of('vue'),
    blazor: of('blazor'),
  };
};

const example: Example = {
  ...playground,
  featureId: 'DATA-A14-F02',
  title: 'Source that follows the controls',
  description:
    'The source tab writes the code of the list the controls show, for each framework.',
  expectedBehavior:
    'Changing a control changes the source. With only non-default options on, the values the list has by itself are left out.',
  openCriteria: [
    {
      index: 1,
      reason:
        'The HTML source is executed and compared by a test; the React, Angular, Vue and Blazor sources are not executed.',
    },
    {
      index: 4,
      reason: 'No check compiles the framework sources in CI.',
    },
  ],
  controls,
  sources: sourcesFor(
    Object.fromEntries(
      controls.map((control) => [control.name, control.default]),
    ),
  ),
  sourcesFor,
};

export default example;
