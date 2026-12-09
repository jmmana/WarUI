import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F01',
  'Zero-dependency standard Custom Element (`<war-resizable-box>`) & custom tag registration',
  'Ships `<war-resizable-box>` as a standards-compliant Autonomous Custom Element (`HTMLElement`) with zero runtime framework dependencies, idempotent `customElements.',
  {
    setup: async (demo) => {
      const { log, button, stage, doc } = demo;
      button('Create with plain JavaScript', () => {
        const b = doc.createElement('war-resizable-box');
        b.setAttribute('width', '240');
        b.setAttribute('height', '90');
        b.textContent = 'Created in code';
        b.addEventListener('war-resize-end', (e) =>
          log(
            'end ' +
              JSON.stringify((e as CustomEvent<object>).detail).slice(0, 60),
          ),
        );
        stage.append(b);
        log(`<${b.localName}> ${size(b)}`);
      });
    },
    code: "button('Create with plain JavaScript', () => { const b = doc.createElement('war-resizable-box'); b.setAttribute('width', '240'); b.setAttribute('height', '90'); b.textContent = 'Created in code'; b.addEventListener('war-resize-end', (e) => log('end ' + JSON.stringify((e as CustomEvent<object>).detail).slice(0, 60))); stage.append(b); log(`<${b.localName}> ${size(b)}`); });",
  },
);
