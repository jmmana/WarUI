import { defineFeatures } from '../../base/features.js';

/** Optional copy button features, loaded when one of their properties is set; `copy-button/full` loads all. */
export const COPY_BUTTON_FEATURES = defineFeatures({
  confirm: {
    props: { confirm: false },
    load: () => import('./features/confirm.js'),
  },
  beforeCopy: {
    props: { beforeCopy: undefined },
    load: () => import('./features/before-copy.js'),
  },
  clear: {
    props: { clearAfter: 0 },
    load: () => import('./features/clear.js'),
  },
  toast: {
    props: { toast: undefined },
    load: () => import('./features/toast.js'),
  },
  theme: {
    props: {
      brand: '',
      palette: undefined,
      customPalette: undefined,
      fontScale: undefined,
      tokens: undefined,
    },
    load: () => import('./features/theme.js'),
  },
  adorn: {
    props: {
      overlay: false,
      revealOnHover: false,
      adornment: false,
      for: undefined,
    },
    load: () => import('./features/adorn.js'),
  },
});
