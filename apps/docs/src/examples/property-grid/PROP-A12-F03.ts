import type { Example } from '../../lib/examples.js';
import {
  choice,
  renderValidationGrid,
  validationSources,
  field,
} from '../../lib/property-grid-validation-example.js';

const PRESETS: Record<string, string> = {
  hostname: '^[a-z0-9-]+$',
  semver: '^\\d+\\.\\d+\\.\\d+$',
  'hex color': '^#[0-9a-fA-F]{6}$',
};

const example: Example = {
  featureId: 'PROP-A12-F03',
  title: 'pattern',
  description:
    'A regular expression with words for people. Write ^ and $ to check the whole value; long input with a backtracking pattern is slow, so set maxLength.',
  expectedBehavior: 'Typing Web_01 shows the message of the pattern.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('preset', 'preset pattern', 'custom', [
      'custom',
      'hostname',
      'semver',
      'hex color',
    ]),
    field('pattern', 'pattern', '^[a-z0-9-]+$'),
    field('flags', 'flags', ''),
    field(
      'message',
      'message',
      'Use lowercase letters, digits and hyphens only.',
    ),
  ],
  sources: validationSources(
    "{ validation: {} } // { host: { validation: { pattern: '^[a-z0-9-]+$', patternMessage: '...' } } }",
  ),
  async render(target, values) {
    const pattern =
      PRESETS[String(values['preset'])] ?? String(values['pattern']);
    const { log } = await renderValidationGrid(target, {
      value: { host: 'web-01', version: '1.2.0' },
      descriptors: {
        host: {
          description: 'Lowercase letters, digits and hyphens.',
          validation: {
            pattern,
            patternFlags: String(values['flags']),
            patternMessage: String(values['message']),
          },
        },
        version: { validation: { pattern: /^\d+\.\d+\.\d+$/, maxLength: 20 } },
      },
    });
    try {
      new RegExp(pattern, String(values['flags']));
    } catch (error) {
      log(`Configuration: ${String(error)}`);
    }
  },
};

export default example;
