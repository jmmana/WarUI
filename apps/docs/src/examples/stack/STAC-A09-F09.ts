import {
  apply,
  check,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F09',
    title: 'Interactive playground and code generator',
    description:
      'The playground builds the markup for the chosen properties in five frameworks.',
    expectedBehavior:
      'Changing a property updates both the stack and the generated code.',
    controls: [
      choice('axis', 'axis', 'column', ['column', 'row']),
      choice('gap', 'gap', 'md', ['sm', 'md', 'lg']),
      choice('align', 'align', 'stretch', [
        'stretch',
        'start',
        'center',
        'end',
      ]),
      check('wrap', 'wrap', false),
      check('divider', 'divider', false),
      check('surface', 'surface', false),
      choice('framework', 'Framework', 'html', [
        'html',
        'react',
        'angular',
        'vue',
        'blazor',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 3);
      apply(el, values, ['axis', 'gap', 'align', 'wrap', 'divider', 'surface']);
      const props = ['axis', 'gap', 'align']
        .map((n) => `${n}="${String(values[n])}"`)
        .concat(
          ['wrap', 'divider', 'surface'].filter((n) => values[n] === true),
        );
      const tag =
        {
          html: 'war-stack',
          react: 'WarStack',
          angular: 'war-stack',
          vue: 'WarStack',
          blazor: 'WarStack',
        }[String(values['framework'])] ?? 'war-stack';
      const out = readout(doc, `<${tag} ${props.join(' ')}>...</${tag}>`);
      out.style.whiteSpace = 'pre-wrap';
      target.append(el, out);
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
