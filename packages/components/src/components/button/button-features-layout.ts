import type { WarFeatures } from '../../base/features.js';

/** Lazy feature entries for the button size, shape, alignment and overflow. */
export const layoutFeatures: WarFeatures = {
  size: { props: ['size'], load: () => import('./features/size.js') },
  density: {
    props: ['density'],
    load: () => import('./features/density.js'),
  },
  shape: { props: ['shape'], load: () => import('./features/shape.js') },
  fullWidth: {
    props: { fullWidth: undefined, block: false },
    load: () => import('./features/full-width.js'),
  },
  contentAlign: {
    props: ['contentAlign'],
    load: () => import('./features/content-align.js'),
  },
  overflow: {
    props: ['overflow', 'maxLines', 'labelLines'],
    load: () => import('./features/overflow.js'),
  },
  responsive: {
    props: { responsive: 'viewport', containerName: undefined },
    load: () => import('./features/responsive.js'),
  },
  iconSize: {
    props: ['iconSize'],
    load: () => import('./features/icon-size.js'),
  },
  iconGap: {
    props: ['iconGap'],
    load: () => import('./features/icon-gap.js'),
  },
  fluid: { props: ['fluid'], load: () => import('./features/fluid.js') },
  selfAlign: {
    props: ['selfAlign'],
    load: () => import('./features/self-align.js'),
  },
  minWidth: {
    props: ['minWidth', 'maxWidth'],
    load: () => import('./features/min-width.js'),
  },
  textAlign: {
    props: ['textAlign'],
    load: () => import('./features/text-align.js'),
  },
  iconAlign: {
    props: { iconAlign: 'center' },
    load: () => import('./features/icon-align.js'),
  },
  mirrorIconsInRtl: {
    props: ['mirrorIconsInRtl'],
    load: () => import('./features/mirror-icons-in-rtl.js'),
  },
  hitArea: {
    props: ['hitArea', 'hitAreaPointer'],
    load: () => import('./features/hit-area.js'),
  },
  stableWidth: {
    props: ['stableWidth'],
    load: () => import('./features/stable-width.js'),
  },
  truncateTooltip: {
    props: ['truncateTooltip'],
    load: () => import('./features/truncate-tooltip.js'),
  },
};
