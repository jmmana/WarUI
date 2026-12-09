import { chartExamples, type ChartDemo } from './chart-demo.js';
import {
  hierarchyDemos,
  hierarchyShared,
  nextTree,
  tree,
} from './hierarchy-demos.js';
import { titles } from './sunburst-titles.js';

const own: Record<string, ChartDemo> = {
  ...hierarchyShared,
  ...Object.fromEntries(
    Object.entries(titles).flatMap(([id, title]) =>
      id < 'A07' && hierarchyDemos[title] ? [[id, hierarchyDemos[title]]] : [],
    ),
  ),
};

export const sunburstExamples = chartExamples(
  {
    prefix: 'SUNB',
    tag: 'war-sunburst',
    name: 'WarSunburst',
    load: () => import('@warlockcode/warui/components/sunburst/war-sunburst'),
    titles,
    base: { data: tree },
    next: { data: nextTree },
    labelled: (words) => ({
      data: words.map((label, i) => ({ label, value: 90 - i * 18 })),
    }),
    large: (count) => ({
      data: Array.from({ length: count }, (_, i) => ({
        label: `Item ${i + 1}`,
        value: count - i,
      })),
      labels: 'none',
      height: 500,
    }),
  },
  own,
);
