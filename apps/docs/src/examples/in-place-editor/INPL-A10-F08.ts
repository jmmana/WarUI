import {
  warInPlaceEditorExample,
  inPlaceEditorInteract,
} from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A10-F08',
  'Typed API and events',
  'Ships complete types for properties, events, methods, slots, parts and tokens, with event detail types and generic data types, and generated editor hints for each framework. Types are tested.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, {});
      await s.updateComplete;
      demo.button('Try it', async () => {
        const details: Array<{ value: unknown; previous: unknown }> = [];
        s.addEventListener('war-change', (event) =>
          details.push(
            (event as CustomEvent<{ value: unknown; previous: unknown }>)
              .detail,
          ),
        );
        await inPlaceEditorInteract(s, 'Grace');
        const keys = Object.keys(s.getSnapshot()).sort();
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, {});
const details: Array<{ value: unknown; previous: unknown }> = [];
s.addEventListener('war-change', (event) => details.push((event as CustomEvent<{ value: unknown; previous: unknown }>).detail));
await inPlaceEditorInteract(s, 'Grace');
const keys = Object.keys(s.getSnapshot()).sort();`,
  },
);
