import {
  choice,
  dividerReferenceStates,
  formatDividerDiagnostics,
  mountDivider,
  panel,
  reliabilityExample,
} from '../../lib/divider-reliability-example.js';

export default reliabilityExample(
  'DIVI-A09-F12',
  'Visual regression and diagnostics',
  'A gallery shows every reference state. A local diagnostics panel lists timings and warnings; it sends nothing and is off unless enabled.',
  'referenceStates / diagnostics()',
  'The panel is plain text in an output element and the state selector is a native select, so both are keyboard operable.',
  [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
  (target, { theme }) => {
    const gallery = target.ownerDocument.createElement('div');
    gallery.style.display = 'grid';
    gallery.style.gap = 'var(--war-space-sm)';
    target.append(gallery);
    const views = dividerReferenceStates.map((state) =>
      mountDivider(gallery, {
        ...state.props,
        theme: String(theme),
        diagnose: true,
      } as never),
    );
    const output = panel(target, 'Diagnostics');
    void Promise.all(views.map((view) => view.updateComplete)).then(() => {
      output.value = `${views.length} states\n${formatDividerDiagnostics(views[0]!.diagnostics())}`;
    });
  },
  '<war-divider label="Section" diagnose></war-divider>\n<script>console.log(d.diagnostics());</script>',
);
