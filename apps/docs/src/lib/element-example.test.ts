import { expect, test } from 'vitest';
import { check, choice, defineElementExample } from './element-example.ts';

test('element-example builds per-framework sources, controls and elements', () => {
  const { source, create, example } = defineElementExample({
    tag: 'war-divider',
    names: {
      html: 'war-divider',
      react: 'WarDivider',
      angular: 'war-divider-angular',
      vue: 'WarDivider',
      blazor: 'WarDivider',
    },
  });
  const attrs = [
    ['tone', 'info'],
    ['vertical-line', true],
  ] as const;
  expect(source('html', 'x', attrs)).toBe(
    '<war-divider tone="info" vertical-line>x</war-divider>',
  );
  expect(source('react', 'x', attrs)).toBe(
    '<WarDivider tone="info" verticalLine>x</WarDivider>',
  );
  expect(source('angular', 'x', attrs)).toBe(
    '<war-divider-angular tone="info" [verticalLine]="true">x</war-divider-angular>',
  );
  expect(source('blazor', 'x', attrs)).toBe(
    '<WarDivider Tone="info" VerticalLine="true">x</WarDivider>',
  );
  const doc = {
    createElement: (tag: string) => {
      const attributes: Record<string, string> = {};
      return {
        tag,
        textContent: '',
        attributes,
        setAttribute: (name: string, value: string) => {
          attributes[name] = value;
        },
      };
    },
  } as unknown as Document;
  expect(create(doc, 'hi', attrs)).toMatchObject({
    tag: 'war-divider',
    textContent: 'hi',
    attributes: { tone: 'info', 'vertical-line': '' },
  });
  const demo = example(
    {
      featureId: 'f',
      title: 't',
      description: 'd',
      expectedBehavior: 'e',
      controls: [],
      render: () => undefined,
    },
    (frame) => source(frame, 'x'),
  );
  expect(demo).toMatchObject({ element: 'war-divider', status: 'stable' });
  expect(demo.sources.vue).toBe('<WarDivider>x</WarDivider>');
  expect(choice('tone', 'Tone', 'info', ['info', 'danger'])).toEqual({
    name: 'tone',
    label: 'Tone',
    type: 'select',
    default: 'info',
    options: [
      { value: 'info', label: 'info' },
      { value: 'danger', label: 'danger' },
    ],
  });
  expect(check('dashed', 'Dashed')).toEqual({
    name: 'dashed',
    label: 'Dashed',
    type: 'checkbox',
    default: false,
  });
});
