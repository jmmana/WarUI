import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** A page of its own, because the browser restores only after leaving a page. */
function createRestoreFrame(doc: Document): HTMLIFrameElement {
  const frame = doc.createElement('iframe');
  frame.title = 'Submit, then Back';
  frame.src = `${base}/demo/multi-select-restore/`;
  frame.style.inlineSize = '100%';
  frame.style.blockSize = '22rem';
  return frame;
}

export default warMultiSelectExample(
  'MULT-A15-F20',
  'Browser State Restoration and Autofill',
  'Change the selection in the frame, press Submit, then Back: the selection returns. With restoreState off, the default (Japan) returns instead.',
  [['name', 'country']],
  {
    after: createRestoreFrame,
  },
);
