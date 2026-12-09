import page from '../../../../dotnet/samples/Shared/Integrations.razor?raw';
import type { Example, Framework } from './examples.js';

/** The part of the real sample page that belongs to one component. */
export function razorSection(name: string): string {
  const start = page.indexOf(`<section aria-label="${name}">`);
  const end = page.indexOf('</section>', start);
  if (start < 0 || end < 0) throw new Error(`No sample section: ${name}`);
  return page
    .slice(start, end + '</section>'.length)
    .replaceAll('\n    ', '\n');
}

/**
 * Blazor cannot run on this static site, so the page shows the code of the
 * sample that does run, and says how. Nothing here imitates Blazor.
 */
export function blazorSampleExample(spec: {
  featureId: string;
  component: string;
  section: string;
  element: string;
  binding: string;
}): Example {
  const razor = razorSection(spec.section);
  const note = (framework: string) =>
    `<!-- This example is about Blazor: see the Blazor tab, not ${framework}. -->`;
  const sources: Record<Framework, string> = {
    html: note('HTML'),
    react: note('React'),
    angular: note('Angular'),
    vue: note('Vue'),
    blazor: razor,
  };
  const summary = `${spec.component} binds ${spec.binding} in Blazor Server and WebAssembly.`;
  return {
    featureId: spec.featureId,
    title: 'Blazor integration',
    description: summary,
    expectedBehavior: `In the sample app the model follows the component (${spec.binding}).`,
    status: 'experimental',
    element: spec.element,
    controls: [],
    sources,
    async render(target) {
      await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const text = doc.createElement('p');
      text.textContent =
        'Blazor needs .NET, so it does not run on this page. Run `dotnet run --project dotnet/samples/BlazorServer` (or BlazorWasm) and open /integrations. The code below is that page.';
      const code = doc.createElement('pre');
      code.tabIndex = 0;
      code.textContent = razor;
      const label = doc.createElement('p');
      label.textContent = `Below is the plain <${spec.element}> custom element the wrapper renders. It is not Blazor.`;
      const element = doc.createElement(spec.element);
      element.setAttribute('label', spec.section);
      target.replaceChildren(text, code, label, element);
    },
  };
}
