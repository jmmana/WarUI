import type { WarBreadcrumb } from '@warlockcode/warui';
import type { Example } from './examples.js';

type Config = Pick<
  Example,
  | 'featureId'
  | 'title'
  | 'description'
  | 'expectedBehavior'
  | 'controls'
  | 'api'
>;
export function breadcrumbExample(
  config: Config,
  items: readonly { label: string; href?: string }[],
  render: (
    trail: WarBreadcrumb,
    values: Parameters<Example['render']>[1],
  ) => void,
): Example {
  const json = JSON.stringify(items);
  return {
    ...config,
    element: 'war-breadcrumb',
    sources: {
      html: `<war-breadcrumb items="${json.replaceAll('"', '&quot;')}"></war-breadcrumb>`,
      react: `<WarBreadcrumb items={${json}} />`,
      angular: `<war-breadcrumb-angular [items]='${json}' />`,
      vue: `<WarBreadcrumb :items='${json}' />`,
      blazor: `<WarBreadcrumb Items='@System.Text.Json.JsonDocument.Parse(${JSON.stringify(json)}).RootElement' />`,
    },
    async render(target, values) {
      await import('@warlockcode/warui');
      const trail = target.ownerDocument.createElement('war-breadcrumb');
      render(trail, values);
      target.append(trail);
    },
  };
}
