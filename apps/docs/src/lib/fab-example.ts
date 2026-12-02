import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-fab',
  names: {
    html: 'war-fab',
    react: 'WarFab',
    angular: 'war-fab-angular',
    vue: 'WarFab',
    blazor: 'WarFab',
  },
});

export { check, choice };
export const fabSource = source;
export const fabExample = example;
/** Creates a `war-fab`; the text content is the slotted custom content (empty for icon FABs). */
export const fab = create;
