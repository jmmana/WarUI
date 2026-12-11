import { selectCountRequests, selectGenerateSource } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F24',
  'Zero mandatory telemetry verification',
  'Counts network calls while the select works.',
  {
    attributes: [['label', 'Zero mandatory telemetry verification']],
    options: ['One', 'Two', 'Three'],
    setup: (_element, target) => {
      void selectCountRequests(() => {
        selectGenerateSource({ multiple: true }, ['a']);
      })
        .then((n) => `${n} network requests`)
        .then((text) => {
          const out = document.createElement('p');
          out.textContent = text;
          target.append(out);
        });
    },
  },
);
