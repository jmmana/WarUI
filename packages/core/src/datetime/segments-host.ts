import type { SegmentEditor } from './segments.js';
import { type SegmentEditorOptions } from './segments-pattern.js';

/** Private members of SegmentEditor that the extracted functions use. */
export interface SegmentEditorInternals {
  buffer: string;
  letters: string;
  options: SegmentEditorOptions;
}

/** The SegmentEditor instance seen with its internals. */
export type SegmentEditorHost = Pick<SegmentEditor, keyof SegmentEditor> & SegmentEditorInternals;

/** Returns the instance typed with its internals. */
export function getSegmentEditorHost(model: SegmentEditor): SegmentEditorHost {
  return model as unknown as SegmentEditorHost;
}
