import { backToTopDemo, backToTopExample, backToTopSource, actionButton } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F10',
    title: 'Print and export hiding',
    description: 'Hide the button during print and host export operations.',
    expectedBehavior: 'Print hides it; use the export toggle to simulate host exports.',
    controls: [],
    render(target) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40']]);
      let exporting = false;
      root.append(actionButton(target.ownerDocument, 'Toggle export state', () => {
        exporting = !exporting;
        button.setExporting(exporting);
      }));
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['print-hidden', 'true']]),
);
