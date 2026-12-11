import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F19',
  'Controlled field contract',
  'getFieldContract() returns version, name, value, error and handlers.',
  {
    options: numbered,
    attributes: [['name', 'field']],
    state: (el) =>
      JSON.stringify(
        (
          el as unknown as {
            getFieldContract(): {
              version: number;
              name: string;
              value: unknown;
              error: string;
            };
          }
        ).getFieldContract(),
      ),
  },
);
