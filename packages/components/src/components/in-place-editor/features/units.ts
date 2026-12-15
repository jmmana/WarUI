/** units: unit conversion of a number editor; loaded when `units` is set or `convertTo()` is called. */
import { inPlaceEditorConvertUnit } from '../in-place-editor-model.js';
import type { WarInPlaceEditor } from '../war-in-place-editor.js';

/** Converts the editor's number from one unit to another. */
export function convertTo(
  h: WarInPlaceEditor,
  unit: string,
  from: string,
): number {
  return inPlaceEditorConvertUnit(Number(h.value), from, unit, h.unitFactors);
}
