/** The texts only the language rules say. */
import { registerMessages } from '../../base/messages.js';

/** The English texts of the language rules. */
export const languageMessages = {
  dashMore: 'More actions',
  dashPanelOpened: '{title} opened',
  dashPanelClosed: '{title} closed',
  dashReset: 'Layout reset',
  dashRestored: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# panel restored', other: '# panels restored' },
  },
  dashHiddenCount: {
    type: 'plural' as const,
    argument: 'count',
    variants: { one: '# hidden panel', other: '# hidden panels' },
  },
  dashArrowHelp: 'Arrow keys follow the screen. Columns count from the left.',
  dashArrowHelpRtl:
    'Arrow keys follow the screen. Columns count from the right.',
  dashArrowHelpLogical:
    'Right arrow moves toward the end, left arrow toward the start.',
  dashSizeCells: '{w} × {h}',
  dashSizePx: '{w} × {h} px',
  dashSizePercent: '{w} × {h}',
  dashSizeSet: '{title}: size {size}',
  dashTipShortcut: '{text} ({keys})',
  dashKeyShift: 'Shift',
  dashKeyCtrl: 'Ctrl',
  dashKeyEnter: 'Enter',
  dashKeyEscape: 'Escape',
  dashHandle_n: 'Resize {title} toward the top',
  dashHandle_s: 'Resize {title} toward the bottom',
  dashHandle_e: 'Resize {title} toward the end',
  dashHandle_w: 'Resize {title} toward the start',
  dashHandle_ne: 'Resize {title} toward the top end',
  dashHandle_nw: 'Resize {title} toward the top start',
  dashHandle_se: 'Resize {title} toward the bottom end',
  dashHandle_sw: 'Resize {title} toward the bottom start',
};
registerMessages('dashboard-layout', 'en', languageMessages);

registerMessages('dashboard-layout', 'es', {
  dashMore: 'Más acciones',
  dashPanelOpened: '{title} abierto',
  dashPanelClosed: '{title} cerrado',
  dashReset: 'Diseño restablecido',
  dashRestored: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# panel restaurado', other: '# paneles restaurados' },
  },
  dashHiddenCount: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# panel oculto', other: '# paneles ocultos' },
  },
  dashArrowHelp:
    'Las flechas siguen la pantalla. Las columnas se cuentan desde la izquierda.',
  dashArrowHelpRtl:
    'Las flechas siguen la pantalla. Las columnas se cuentan desde la derecha.',
  dashArrowHelpLogical:
    'La flecha derecha mueve hacia el final y la izquierda hacia el inicio.',
  dashSizeCells: '{w} × {h}',
  dashSizePx: '{w} × {h} px',
  dashSizePercent: '{w} × {h}',
  dashSizeSet: '{title}: tamaño {size}',
  dashTipShortcut: '{text} ({keys})',
  dashKeyShift: 'Mayús',
  dashKeyCtrl: 'Ctrl',
  dashKeyEnter: 'Intro',
  dashKeyEscape: 'Escape',
  dashHandle_n: 'Cambiar tamaño de {title} hacia arriba',
  dashHandle_s: 'Cambiar tamaño de {title} hacia abajo',
  dashHandle_e: 'Cambiar tamaño de {title} hacia el final',
  dashHandle_w: 'Cambiar tamaño de {title} hacia el inicio',
  dashHandle_ne: 'Cambiar tamaño de {title} hacia arriba al final',
  dashHandle_nw: 'Cambiar tamaño de {title} hacia arriba al inicio',
  dashHandle_se: 'Cambiar tamaño de {title} hacia abajo al final',
  dashHandle_sw: 'Cambiar tamaño de {title} hacia abajo al inicio',
});
