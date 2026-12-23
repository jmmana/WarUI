import { WarOrgChart } from '../full.js';

export const orgData = [
  { id: 'ceo', name: 'Ada', title: 'CEO' },
  { id: 'cto', name: 'Grace', title: 'CTO', parent: 'ceo' },
  { id: 'cfo', name: 'Maria', title: 'CFO', parent: 'ceo' },
  { id: 'dev', name: 'Linus', title: 'Dev', parent: 'cto' },
  { id: 'ops', name: 'Ken', title: 'Ops', parent: 'cto' },
];

/** Mounts an org chart with the sample data and waits for its first render. */
export async function mountOrgChart(props: Partial<WarOrgChart> = {}) {
  const chart = new WarOrgChart();
  Object.assign(chart, { data: orgData, noAnimation: true }, props);
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
