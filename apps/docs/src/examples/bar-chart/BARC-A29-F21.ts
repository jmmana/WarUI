import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F21',
  title: 'Zero runtime dependencies and SBOM',
  description:
    'buildInfo lists runtime dependencies (none), build-time ones and the SBOM location.',
  expectedBehavior: 'The runtime dependency list is empty.',
  code: '  // WarBarChart.buildInfo.dependencies === []',
  props: {
    setup(chart: HTMLElement, target: HTMLElement) {
      const info = (
        chart.constructor as unknown as {
          buildInfo: {
            dependencies: string[];
            devDependencies: string[];
            sbomUrl: string;
          };
        }
      ).buildInfo;
      const list = target.ownerDocument.createElement('ul');
      const items = info.dependencies.length
        ? info.dependencies
        : ['No runtime dependencies'];
      for (const text of items)
        list.append(
          Object.assign(target.ownerDocument.createElement('li'), {
            textContent: text,
          }),
        );
      for (const text of info.devDependencies)
        list.append(
          Object.assign(target.ownerDocument.createElement('li'), {
            textContent: `${text} (build-time only)`,
          }),
        );
      target.append(list);
    },
  },
});
