import {
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

const sizes = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;

export default dividerExample(
  {
    featureId: 'DIVI-A01-F08',
    title: 'Margins and spacing',
    description:
      'Controls space around the divider with density-aware tokens. Collapsing margins are handled.',
    expectedBehavior:
      'The slider picks the space token around the line (0 = none … 5 = xl). The space grows on both sides of the line. It is padding, so it never collapses with neighbouring margins. Negative or unknown values fall back to sm.',
    controls: [
      { name: 'spacing', label: 'Spacing (0–5)', type: 'number', default: 3, min: 0, max: 5 },
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'spacing',
        type: "'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'",
        description:
          "Space token around the line, applied as padding on the block axis (inline axis when vertical). Defaults to 'sm'.",
      },
    ],
    render(target, { spacing }) {
      const doc = target.ownerDocument;
      const index = Math.min(Math.max(Math.round(Number(spacing)), 0), 5);
      target.append(
        stage(doc, divider(doc, [['spacing', sizes[index] ?? 'sm']])),
      );
    },
  },
  (frame) => dividerSource(frame, [['spacing', 'lg']]),
);
