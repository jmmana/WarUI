// @vitest-environment node

import { expect, test } from 'vitest';
import { examples } from './examples.js';

test('A08 publishes twelve BackToTop framework integration demos', () => {
  const integration = examples.filter((example) =>
    example.featureId.startsWith('BACK-A08-'),
  );
  expect(integration).toHaveLength(12);
  expect(new Set(integration.map((example) => example.featureId)).size).toBe(
    12,
  );
  for (const example of integration) {
    expect(example.status).toBe('stable');
    expect(example.element).toBe('war-back-to-top');
    expect(example.api).toHaveLength(1);
    for (const source of Object.values(example.sources)) {
      expect(source.trim()).not.toBe('');
    }
  }

  const plain = integration.find((example) =>
    example.featureId.endsWith('F01'),
  );
  const react = integration.find((example) =>
    example.featureId.endsWith('F02'),
  );
  const angular = integration.find((example) =>
    example.featureId.endsWith('F03'),
  );
  const vue = integration.find((example) => example.featureId.endsWith('F04'));
  const blazor = integration.find((example) =>
    example.featureId.endsWith('F05'),
  );
  const lazy = integration.find((example) => example.featureId.endsWith('F11'));
  const testing = integration.find((example) =>
    example.featureId.endsWith('F12'),
  );
  expect(plain?.sources.html).toContain("addEventListener('war-scroll-end'");
  expect(react?.sources.react).toContain('onScrollEnd');
  expect(angular?.sources.angular).toContain('(scrollEnd)');
  expect(vue?.sources.vue).toContain('@scroll-end');
  expect(blazor?.sources.blazor).toContain('OnScrollEnd');
  expect(lazy?.sources.html).toContain('await import(');
  expect(testing?.sources.react).toContain('getByRole');
});
