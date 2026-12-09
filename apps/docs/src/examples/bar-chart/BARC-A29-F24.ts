import { barChartExample, note } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F24',
  title: 'Isolation in Shadow DOM and Sandboxed Iframes',
  description: 'The chart is isolated in shadow DOM.',
  expectedBehavior: 'Hostile page CSS does not repaint the bars.',
  code: "  setup: (_, target) => {\n    const css = target.ownerDocument.createElement('style');\n    css.textContent = '.isolation-demo path { fill: red !important; display: none }';\n    target.classList.add('isolation-demo');\n    const box = target.ownerDocument.createElement('div');\n    box.append(css);\n    target.prepend(box);\n    note(target, `Page rule \"${css.textContent}\" stops at the shadow root.`);\n  },",
  props: {
    setup: (_, target) => {
      const css = target.ownerDocument.createElement('style');
      css.textContent =
        '.isolation-demo path { fill: red !important; display: none }';
      target.classList.add('isolation-demo');
      const box = target.ownerDocument.createElement('div');
      box.append(css);
      target.prepend(box);
      note(target, `Page rule "${css.textContent}" stops at the shadow root.`);
    },
  },
});
