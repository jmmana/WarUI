// @vitest-environment node

import { expect, test } from 'vitest';
import { examples } from './examples.js';

test('A08 publishes all twelve framework integration demos and source variants', () => {
  const integration = examples.filter((example) =>
    example.featureId.startsWith('DIVI-A08-'),
  );
  expect(integration).toHaveLength(12);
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
  const plain = integration.find((example) =>
    example.featureId.endsWith('F01'),
  );
  expect(plain?.sources.html).toContain(
    "addEventListener('war-divider-toggle'",
  );
  expect(react?.sources.react).toContain('onDividerToggle');
  expect(angular?.sources.angular).toContain('(dividerToggle)');
  expect(vue?.sources.vue).toContain('@divider-toggle');
  expect(blazor?.sources.blazor).toContain('OnDividerToggle');
});
