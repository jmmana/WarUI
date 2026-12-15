import { afterEach, expect, test, vi } from 'vitest';
import { html } from 'lit';
import { defineWarElement, WarElement } from '../index.js';
import '../locales/es.js';
import { LocalizeController } from './localize-controller.js';

class LocaleFixture extends WarElement {
  readonly locale = new LocalizeController(this);

  override render() {
    return html`<span dir=${this.locale.direction}
      >${this.locale.message('close')}</span
    >`;
  }
}

defineWarElement('locale-fixture', LocaleFixture);
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
});

test('observes document and element language and direction changes', async () => {
  const host = new LocaleFixture();
  document.body.append(host);
  await host.updateComplete;
  document.documentElement.lang = 'es';
  await vi.waitFor(() => {
    expect(host.shadowRoot?.textContent).toContain('Cerrar');
  });
  host.lang = 'en-US';
  host.dir = 'rtl';
  await vi.waitFor(() => {
    expect(host.shadowRoot?.textContent).toContain('Close');
    expect(host.shadowRoot?.querySelector('span')?.dir).toBe('rtl');
  });
});
