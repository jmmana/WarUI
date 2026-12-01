import type { LitElement } from 'lit';

/** Creates a light-DOM Lit host so controllers can be demonstrated in live examples. */
export async function createDemoHost(): Promise<LitElement> {
  const { LitElement: Base } = await import('lit');
  if (!customElements.get('war-demo-host')) {
    customElements.define(
      'war-demo-host',
      class extends Base {
        protected override createRenderRoot(): HTMLElement {
          return this;
        }
      },
    );
  }
  return document.createElement('war-demo-host') as LitElement;
}