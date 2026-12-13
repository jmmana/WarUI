import { accordionExample } from '../../lib/accordion-example.js';
import { choice, check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A07-F15',
  title: 'Vertical writing-mode tolerance',
  expected:
    'Vertical-rl uses Left for next and Right for previous; vertical-lr reverses these. Horizontal-tb uses Down and Up. Logical sizing adapts without remounting.',
  controls: [
    choice('mode', 'Writing mode', 'vertical-rl', [
      'horizontal-tb',
      'vertical-rl',
      'vertical-lr',
    ]),
    choice('text', 'Text orientation', 'mixed', ['mixed', 'upright']),
    check('animation', 'Expand animation', true),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.writingModeAware = true;
    accordion.duration = values.animation ? 250 : 0;
    accordion.classList.add('writing-demo');
    const style = document.createElement('style');
    const mode = ['horizontal-tb', 'vertical-rl', 'vertical-lr'].includes(
      String(values.mode),
    )
      ? String(values.mode)
      : 'vertical-rl';
    const orientation = values.text === 'upright' ? 'upright' : 'mixed';
    style.textContent = `.writing-demo{writing-mode:${mode};text-orientation:${orientation};max-block-size:40rem;--war-accordion-duration:${values.animation ? 250 : 0}ms}`;
    accordion.append(style);
    accordion.items = ['第一章', '第二章', '第三章'].map((header, index) => ({
      id: `note-${index}`,
      header,
      content: '日本語の注釈と Latin text。',
    }));
    log(accordion.getWritingMode());
    button('Read computed writing mode', () => log(accordion.getWritingMode()));
  },
});
