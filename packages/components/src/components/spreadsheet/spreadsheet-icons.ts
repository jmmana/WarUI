/** The toolbar glyphs: shared icon data where it exists, one path on the 24 px grid. */
import { renderSvgPath } from '../../functions/icon/render-svg-path.js';
import { downloadIcon } from '../icon/icons/download.js';
import { filterIcon } from '../icon/icons/filter.js';
import { searchIcon } from '../icon/icons/search.js';
import { uploadIcon } from '../icon/icons/upload.js';

const TABLE = 'M4 5h16v14H4Z';

const PATHS = {
  undo: 'M9 6 4 11l5 5M4 11h10a6 6 0 0 1 0 12',
  redo: 'm15 6 5 5-5 5M20 11H10a6 6 0 0 0 0 12',
  bold: 'M7 5h6a3.5 3.5 0 0 1 0 7H7V5Zm0 7h7a3.5 3.5 0 0 1 0 7H7v-7Z',
  italic: 'M11 5h7M6 19h7M14.5 5l-5 14',
  textColor: 'm6 16 6-12 6 12M8.5 12h7M4 21h16',
  fillColor: 'm5 12 7-7 6 6-7 7-6-6Zm2-7 3 2M20 15v3M4 21h16',
  borders: `${TABLE}M12 5v14M4 12h16`,
  wrap: 'M4 6h16M4 12h13a3 3 0 0 1 0 6h-4m2-2.5-2.5 2.5 2.5 2.5M4 18h5',
  merge: `${TABLE}M7 12h4m-2-2 2 2-2 2M17 12h-4m2-2-2 2 2 2`,
  moreDecimals: 'M4 17h.5M9 8h3v9H9ZM18 9v8M14 13h8',
  fewerDecimals: 'M4 17h.5M9 8h3v9H9ZM15 13h7',
  format: 'M9 4 7 20M17 4l-2 16M5 9h15M4 15h15',
  sortAscending: 'M7 5v14m-3-3 3 3 3-3M13 7h3M13 12h5M13 17h7',
  sortDescending: 'M7 5v14m-3-3 3 3 3-3M13 7h7M13 12h5M13 17h3',
  filter: filterIcon.path,
  rules: `${TABLE}M4 10h16M8 14.5l1.5 1.5 3-3`,
  find: searchIcon.path,
  insertRow: 'M4 4h16v7H4ZM12 14v7M8.5 17.5h7',
  insertColumn: 'M4 4h7v16H4ZM14 12h7M17.5 8.5v7',
  deleteRows: 'M4 4h16v7H4ZM9 15l6 6M15 15l-6 6',
  deleteColumns: 'M4 4h7v16H4ZM15 9l6 6M21 9l-6 6',
  hideRows: 'M4 5h16M4 19h16M4 12h3M10.5 12h3M17 12h3',
  hideColumns: 'M5 4v16M19 4v16M12 4v3M12 10.5v3M12 17v3',
  showAll:
    'M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6ZM12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z',
  freeze: `${TABLE}M4 10h16M10 5v14M5 6l3 3M9 6 6 9`,
  importFile: uploadIcon.path,
  exportCsv: downloadIcon.path,
  exportXlsx: downloadIcon.path,
  more: 'M5 12h.01M12 12h.01M19 12h.01',
} as const;

export type SpreadsheetIcon = keyof typeof PATHS;

/** Renders the glyph of a command; it is decoration beside the button's name. */
export const renderToolbarIcon = (name: SpreadsheetIcon) =>
  renderSvgPath(PATHS[name]);
