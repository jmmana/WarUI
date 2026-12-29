/* The optional code of the map, and the properties that ask for it. */
import { defineFeatures } from '../../base/features.js';

/** Loaded when the application uses them. */
export const geoMapFeatures = defineFeatures({
  // On unless turned off: the core asks for these after reading the props.
  keyboard: { props: {}, load: () => import('./features/keyboard.js') },
  bindings: {
    props: { interactionOptions: undefined },
    load: () => import('./features/bindings.js'),
  },
  strings: {
    props: {
      locale: '',
      a11yMessages: undefined,
      unitSystem: undefined,
      formatAnnouncement: undefined,
      onMissingTranslation: undefined,
    },
    load: () => import('./features/strings.js'),
  },
  announcements: {
    props: { a11y: undefined },
    load: () => import('./features/announcements.js'),
  },
  zoom: { props: {}, load: () => import('./features/zoom.js') },
  tooltip: { props: {}, load: () => import('./features/tooltip.js') },
  legend: { props: {}, load: () => import('./features/legend.js') },
  projection: {
    props: { projection: '', tileUrl: '' },
    load: () => import('./features/projection.js'),
  },
  selection: {
    props: { selectionMode: 'none', selected: [] },
    load: () => import('./features/selection.js'),
  },
  drill: {
    props: { drill: false, path: [] },
    load: () => import('./features/drill.js'),
  },
  layers: {
    props: { points: undefined, flows: undefined },
    load: () => import('./features/layers.js'),
  },
  tiles: {
    props: { tileUrl: '' },
    load: () => import('./features/tiles.js'),
  },
  table: {
    props: { table: 'toggle', isTableOpen: false },
    load: () => import('./features/table.js'),
  },
});
