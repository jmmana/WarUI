import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F08',
  'Typed API and events',
  'Events carry the WarInputGroupChangeDetail type.',
  {
    attributes: [['label', 'Typed']],
    setup: ({ g, log }) => {
      g.addEventListener('war-change', (event) => {
        const { value, part, source, values } = (
          event as CustomEvent<{
            value: string;
            part: string;
            source: 'user' | 'api' | 'reset';
            values: Record<string, string>;
          }>
        ).detail;
        log(
          `value: ${typeof value}, part: ${part}, source: ${source}, values: ${JSON.stringify(values)}`,
        );
      });
    },
    code: "g.addEventListener('war-change', (event) => { const { value, part, source, values } = (event as CustomEvent<{ value: string; part: string; source: 'user' | 'api' | 'reset'; values: Record<string, string> }>).detail; log(`value: ${typeof value}, part: ${part}, source: ${source}, values: ${JSON.stringify(values)}`); });",
  },
);
