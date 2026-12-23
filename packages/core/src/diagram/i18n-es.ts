import { DIAGRAM_OVERLAY_TEXTS } from './i18n-overlays.js';
import { DIAGRAM_TOOLBAR_TEXTS } from './i18n-toolbar.js';
import type { DiagramMessages } from './i18n.js';

/** Spanish chrome strings bundled with the component. */
export const SPANISH_DIAGRAM_MESSAGES: Readonly<DiagramMessages> = {
  ...DIAGRAM_TOOLBAR_TEXTS.es,
  ...DIAGRAM_OVERLAY_TEXTS.es,
  'toolbar.label': 'Controles de vista del diagrama',
  'toolbar.zoomOut': 'Alejar',
  'toolbar.zoomIn': 'Acercar',
  'toolbar.zoomPercent': 'Porcentaje de zoom',
  'toolbar.zoomPreset': 'Zoom predefinido',
  'toolbar.fit': 'Ajustar diagrama',
  'toolbar.fitSelection': 'Ajustar selección',
  'toolbar.addTable': 'Añadir tabla',
  'toolbar.autoLayout': 'Distribución automática',
  'toolbar.snap': 'Ajustar a la cuadrícula',
  'toolbar.export': 'Exportar',
  'toolbar.import': 'Importar JSON',
  'toolbar.undo': 'Deshacer',
  'toolbar.redo': 'Rehacer',
  'toolbar.back': 'Volver a la vista anterior',
  'toolbar.forward': 'Ir a la vista siguiente',
  'find.label': 'Buscar',
  'find.previous': 'Coincidencia anterior',
  'find.next': 'Coincidencia siguiente',
  'find.close': 'Cerrar la barra de búsqueda',
  'find.count': '{index} de {total}',
  'minimap.label': 'Vista general del diagrama',
  'selection.count': '{count, plural, =0 {Nada seleccionado} one {# elemento seleccionado} other {# elementos seleccionados}}',
  'selection.selected': '{count, plural, one {# seleccionado} other {# seleccionados}}',
  'selection.cleared': 'Selección borrada',
  'export.loadFailed': 'No se pudo cargar el código de exportación.',
  'import.loadFailed': 'No se pudo cargar el código de importación.',
  'nodes.count': '{count, plural, one {# nodo} other {# nodos}}',
  'zoom.value': 'Zoom {zoom}',
  'canvas.empty': 'El diagrama está vacío',
};
