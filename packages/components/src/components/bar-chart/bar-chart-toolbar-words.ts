/** Words, glyphs, default tools and menu shape of the `war-bar-chart` toolbar. */
import type {
  WarBarChartMenuItem,
  WarBarChartMenuTarget,
  WarBarChartTool,
} from './bar-chart-toolbar-types.js';

export type Source = 'toolbar' | 'contextMenu' | 'shortcut' | 'api';

export const DEFAULT_TOOLS: (WarBarChartTool | 'separator')[] = [
  'zoomIn',
  'zoomOut',
  'reset',
  'export',
  'orientation',
  'dataTable',
];

export const TOOL_GLYPHS: Record<string, string> = {
  zoomIn: '+',
  zoomOut: '−',
  zoomSelect: '⬚',
  pan: '✥',
  reset: '⟲',
  export: '⤓',
  orientation: '⇄',
  dataTable: '▦',
  fullscreen: '⛶',
  more: '⋯',
};

export const ENGLISH_WORDS = {
  toolbar: 'Chart tools',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomSelect: 'Select area to zoom',
  pan: 'Pan',
  reset: 'Reset view',
  export: 'Export',
  orientationH: 'Show as horizontal bars',
  orientationV: 'Show as columns',
  dataTable: 'Show data table',
  hideTable: 'Hide data table',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit fullscreen',
  more: 'More tools',
  menu: 'Chart menu',
  shortcuts: 'Keyboard shortcuts',
};
export type Words = Record<keyof typeof ENGLISH_WORDS, string>;
export const DICTIONARIES: Record<string, Words> = {
  en: ENGLISH_WORDS,
  es: {
    toolbar: 'Herramientas del gráfico',
    zoomIn: 'Ampliar',
    zoomOut: 'Reducir',
    zoomSelect: 'Seleccionar zona para ampliar',
    pan: 'Desplazar',
    reset: 'Restablecer vista',
    export: 'Exportar',
    orientationH: 'Ver como barras horizontales',
    orientationV: 'Ver como columnas',
    dataTable: 'Ver tabla de datos',
    hideTable: 'Ocultar tabla de datos',
    fullscreen: 'Pantalla completa',
    exitFullscreen: 'Salir de pantalla completa',
    more: 'Más herramientas',
    menu: 'Menú del gráfico',
    shortcuts: 'Atajos de teclado',
  },
};

export const TOOL_KEYS: Record<string, string> = {
  zoomIn: '+',
  zoomOut: '-',
  reset: '0',
  export: 'e',
  orientation: 'o',
  dataTable: 't',
  fullscreen: 'f',
};

export interface Menu {
  x: number;
  y: number;
  items: WarBarChartMenuItem[];
  title: string;
  target: WarBarChartMenuTarget;
  open?: string;
  from: 'context' | 'tool';
}
