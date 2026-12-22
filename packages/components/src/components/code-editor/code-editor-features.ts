import { defineFeatures } from '../../base/features.js';

/** The optional parts of the editor and what loads each of them. */
export const codeEditorFeatures = defineFeatures({
  commands: { props: {}, load: () => import('./features/commands.js') },
  view: {
    props: {
      lineNumbers: false,
      highlightActiveLine: false,
      language: 'text',
      diagnostics: [],
    },
    load: () => import('./features/view.js'),
  },
  language: {
    props: { language: 'text', dialect: '' },
    load: () => import('./features/language.js'),
  },
  editing: { props: {}, load: () => import('./features/editing.js') },
  search: { props: {}, load: () => import('./features/search.js') },
  complete: {
    props: { completions: null },
    load: () => import('./features/complete.js'),
  },
  diagnostics: {
    props: { diagnostics: [] },
    load: () => import('./features/diagnostics.js'),
  },
  format: { props: {}, load: () => import('./features/format.js') },
});
