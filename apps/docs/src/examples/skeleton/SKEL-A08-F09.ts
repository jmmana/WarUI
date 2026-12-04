import {
  choice,
  readout,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

const API: Record<string, readonly string[]> = {
  Props: [
    'loading: boolean',
    "variant: SkeletonVariant ('text' | 'rect' | 'circle' | 'card' | 'list-item')",
    'lines: number',
    'width: string | undefined',
    'height: string | undefined',
    "animation: SkeletonAnimation ('wave' | 'pulse' | 'none')",
  ],
  Methods: [
    'isLoading(): boolean',
    'setLoading(value: boolean): boolean',
    'getVariant(): SkeletonVariant',
    'getLineCount(): number',
    'getPlaceholderCount(): number',
  ],
  'CSS Parts': [
    'placeholder',
    'item',
    'line',
    'media',
    'content',
    'label',
    'announcement',
  ],
  'CSS Tokens': [
    '--war-skeleton-color',
    '--war-skeleton-highlight',
    '--war-skeleton-radius',
    '--war-skeleton-gap',
    '--war-skeleton-animation-duration',
  ],
};

export default skeletonExample(
  {
    featureId: 'SKEL-A08-F09',
    title: 'TypeScript API and manifest explorer',
    description:
      'Lists the typed public members of <war-skeleton> as published in custom-elements.json.',
    expectedBehavior:
      'Each category shows the exact TypeScript signatures of the public API.',
    controls: [choice('category', 'Category', 'Props', Object.keys(API))],
    render(target, values) {
      const doc = target.ownerDocument;
      const list = doc.createElement('ul');
      for (const entry of API[String(values.category)] ?? []) {
        const item = doc.createElement('li');
        const code = doc.createElement('code');
        code.textContent = entry;
        item.append(code);
        list.append(item);
      }
      target.append(
        stack(doc, readout(doc, `Showing ${String(values.category)}`), list),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['variant', 'card']]),
);
