import { defineFeature } from './features.js';
import {
  createCellEditing,
  type CellEditing,
  type CellEditingOptions,
} from './cell-editing.js';

/** Methods the editing feature adds to a grid. */
export type EditingFeatureApi = Pick<
  CellEditing,
  | 'startEditing'
  | 'stopEditing'
  | 'isEditing'
  | 'getEditingCell'
  | 'isCellEditable'
  | 'setColumnEditable'
  | 'setEditorValue'
  | 'getEditorLabel'
>;

/**
 * Registers inline cell editing. Importing this module is what puts the
 * editing code in a bundle; grids without it have no editing methods.
 */
export function editingFeature(options: CellEditingOptions<object> = {}) {
  let editing: CellEditing | undefined;
  return defineFeature<'editing', EditingFeatureApi>({
    id: 'editing',
    install(grid) {
      const instance = createCellEditing(
        grid,
        options as CellEditingOptions<never>,
      );
      editing = instance;
      return {
        startEditing: instance.startEditing,
        stopEditing: instance.stopEditing,
        isEditing: instance.isEditing,
        getEditingCell: instance.getEditingCell,
        isCellEditable: instance.isCellEditable,
        setColumnEditable: instance.setColumnEditable,
        setEditorValue: instance.setEditorValue,
        getEditorLabel: instance.getEditorLabel,
      };
    },
    dispose: () => editing?.dispose(),
  });
}
