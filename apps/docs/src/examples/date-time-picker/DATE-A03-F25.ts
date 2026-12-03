import {
  pickerExample,
  pressSegment,
  select,
  text,
  typeSegments,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F25',
  title: 'Screen reader announcements for typed entry',
  description:
    'Segment changes, commits and errors are announced through a live region.',
  expectedBehavior:
    'The mirror shows each announcement as it is issued for segment changes, commit, parse errors and clearing. Minimal verbosity drops the segment names; custom templates replace the defaults.',
  controls: [
    select('announceVerbosity', 'announceVerbosity', 'full', [
      'minimal',
      'full',
    ]),
    text('commit', 'commit template', 'Date set to {text}'),
    select('liveRegionPoliteness', 'liveRegionPoliteness', 'polite', [
      'polite',
      'assertive',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'announce',
      type: 'boolean',
      description: 'Enable the live region.',
    },
    {
      kind: 'Property',
      name: 'announcementMessages',
      type: 'Partial<Record<kind, string>>',
      description: 'Templates with {name}, {value}, {text}.',
    },
    {
      kind: 'Property',
      name: 'liveRegionPoliteness',
      type: "'polite' | 'assertive'",
      description: 'aria-live value.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['announce', true],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    inputMode: 'segments',
    format: 'MM/dd/yyyy',
    announce: true,
    announceVerbosity: v.announceVerbosity,
    liveRegionPoliteness: v.liveRegionPoliteness,
    announcementMessages: { commit: String(v.commit) },
  }),
  setup(h, v) {
    const mirror = h.doc.createElement('p');
    mirror.setAttribute('aria-label', 'Live region mirror');
    mirror.style.display = 'block';
    h.toolbar.append(mirror);
    h.el.addEventListener('war-announce', (e) => {
      mirror.textContent = (
        e as CustomEvent<{ message: string }>
      ).detail.message;
    });
    h.button('Type 03142025', () => {
      typeSegments(h.el, '03142025');
      h.el.commit();
    });
    h.button('Ctrl+Backspace (clear all)', () => {
      pressSegment(h.el, 'month', 'Backspace', { ctrlKey: true });
    });
  },
});
