import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F13',
  'Focus is not hidden by sticky bars',
  'Press the button: the field scrolls into view with room above for a sticky header.',
  {
    attributes: [['style', '--war-textbox-scroll-margin: 5rem']],
    setup: (field) => {
      const box = field.ownerDocument.createElement('div');
      box.style.cssText = 'height: 12rem; overflow: auto';
      const bar = field.ownerDocument.createElement('div');
      bar.textContent = 'Sticky header';
      bar.style.cssText =
        'position: sticky; top: 0; height: 3rem; background: Canvas; z-index: 1';
      const gap = () => {
        const d = field.ownerDocument.createElement('div');
        d.style.height = '16rem';
        return d;
      };
      field.replaceWith(box);
      box.append(bar, gap(), field, gap());
      const go = field.ownerDocument.createElement('button');
      go.type = 'button';
      go.textContent = 'Focus the field';
      go.addEventListener('click', () => field.focus());
      box.before(go);
    },
  },
);
