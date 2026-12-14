import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A13-F19',
  title: 'Type-Level Tests for the Props API',
  description:
    'war-button-types.test.ts pins the property types with expectTypeOf and @ts-expect-error, so a breaking type change fails the build.',
  tag: 'war-button',
  markup: '<war-button icon-only icon="plus" aria-label="Add"></war-button>',
  code: "expectTypeOf<WarButton['iconOnly']>().toEqualTypeOf<boolean>();\n// @ts-expect-error iconOnly is a boolean\nconst bad: WarButton['iconOnly'] = 'yes';",
  actions: [
    [
      'Read runtime types',
      (element) =>
        JSON.stringify({
          iconOnly: typeof (element as unknown as { iconOnly: unknown })
            .iconOnly,
          loading: typeof (element as unknown as { loading: unknown }).loading,
        }),
    ],
  ],
});
