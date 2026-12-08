import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F07',
  'Focus and hover state coordination',
  'State attributes on the host follow what happens inside.',
  {
    attributes: [['label', 'Title']],
    setup: ({ g, stage, log, el, group }) => {
      const style = el(
        'style',
        'war-input-group:focus-within::part(addon){font-weight:700} war-input-group[data-filled]::part(group){border-style:dashed}',
      );
      stage.append(style);
      g.prefixText = 'T';
      const report = () =>
        log(
          [...g.attributes]
            .map((a) => a.name)
            .filter((n) => n.startsWith('data-'))
            .join(' '),
        );
      g.addEventListener('focusin', report);
      g.addEventListener('war-input', () => g.updateComplete.then(report));
    },
    code: "const style = el('style', 'war-input-group:focus-within::part(addon){font-weight:700} war-input-group[data-filled]::part(group){border-style:dashed}');\nstage.append(style);\ng.prefixText = 'T';\nconst report = () => log([...g.attributes].map((a) => a.name).filter((n) => n.startsWith('data-')).join(' '));\ng.addEventListener('focusin', report);\ng.addEventListener('war-input', () => g.updateComplete.then(report));",
  },
);
