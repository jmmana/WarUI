import { stringsState } from '../../components/button/button-strings.js';
import { emitStringsChange } from './emit-strings-change.js';

/** Shows the key instead of the text so translators spot gaps. */
export function setButtonStringDebug(on: boolean): void {
  stringsState.debugKeys = on;
  emitStringsChange();
}
