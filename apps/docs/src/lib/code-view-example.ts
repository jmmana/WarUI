import type { WarCodeView } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example, Framework } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-code-view',
  names: {
    html: 'war-code-view',
    react: 'WarCodeView',
    angular: 'war-code-view-angular',
    vue: 'WarCodeView',
    blazor: 'WarCodeView',
  },
});

export { check, choice } from './element-example.js';

/** Fixed samples: the viewer never executes, fetches or injects any of them as HTML. */
export const samples = {
  oneLine:
    "select c.nombre, sum(v.total) as total from clientes c join ventas v on v.cliente_id = c.id where v.fecha >= '2026-01-01' group by c.nombre order by total desc",
  reference: `SELECT
    c.nombre,
    SUM(v.total) AS total
FROM clientes c
JOIN ventas v
    ON v.cliente_id = c.id
WHERE
    v.fecha >= '2026-01-01'
GROUP BY
    c.nombre
ORDER BY
    total DESC`,
  broken: "SELECT id, FROM (SELECT 1 WHERE name = 'ana",
  multi:
    "WITH a AS (SELECT 1 AS x) SELECT x FROM a UNION ALL SELECT 2; INSERT INTO t (a, b) VALUES (1, 'x'); UPDATE t SET a = 2 WHERE id = 3",
  hostile:
    "SELECT '<img src=x onerror=alert(1)>' AS a, '‮evil' AS b -- <script>alert(1)</script>",
};

interface CodeViewDemo extends Omit<
  Example,
  'element' | 'status' | 'sources' | 'render'
> {
  code: string;
  attributes?: readonly Attribute[];
  /** Extra setup after the element is created (properties, listeners, scripted streams). */
  configure?: (
    view: WarCodeView,
    target: HTMLElement,
    values: Parameters<Example['render']>[1],
  ) => void | Promise<void>;
  sample?: (componentSource: string, frame: Framework) => string;
}

export function codeViewExample({
  code,
  attributes = [],
  configure,
  sample,
  ...demo
}: CodeViewDemo): Example {
  return example(
    {
      ...demo,
      render(target, values) {
        const view = target.ownerDocument.createElement(
          'war-code-view',
        ) as WarCodeView;
        view.setAttribute('language', 'sql');
        view.code = code;
        for (const [name, value] of attributes)
          view.setAttribute(name, value === true ? '' : value);
        target.append(view);
        return configure?.(view, target, values);
      },
    },
    (frame) => {
      const snippet = source(frame, '', [
        ['language', 'sql'],
        ...attributes,
      ]).replace('></', ` code="${code.replace(/"/g, '&quot;')}"></`);
      return sample ? sample(snippet, frame) : snippet;
    },
  );
}

/**
 * Shows the last events of the viewer next to it, so a demo proves the behaviour it describes.
 * The log is plain text in an `output` element; event details are never parsed as markup.
 */
export function logEvents(
  view: HTMLElement,
  target: HTMLElement,
  names: readonly string[],
  summarize: (name: string, detail: unknown) => string = (n, d) =>
    `${n}: ${JSON.stringify(d).slice(0, 160)}`,
): HTMLElement {
  const out = target.ownerDocument.createElement('output');
  out.setAttribute('role', 'status');
  out.textContent = 'Waiting for events.';
  const lines: string[] = [];
  for (const name of names)
    view.addEventListener(name, (e) => {
      lines.push(summarize(name, (e as CustomEvent).detail));
      out.textContent = lines.slice(-4).join(' | ');
    });
  target.append(out);
  return out;
}
