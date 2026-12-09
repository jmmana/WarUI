import { currencyDemo } from '../../lib/currency-input-demo.js';

export default currencyDemo(
  'CURR-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows its output.',
  {
    fields: [
      [
        ['locale', 'en-US'],
        ['value', '10'],
      ],
    ],
    setup: ([f], target) => {
      const host = target.ownerDocument.createElement('div');
      f!.replaceWith(host);
      void (async () => {
        await import('@angular/compiler');
        const [
          { WarCurrencyInput },
          { Component, provideZonelessChangeDetection, signal },
          { createApplication },
        ] = await Promise.all([
          import('@warlockcode/warui-angular'),
          import('@angular/core'),
          import('@angular/platform-browser'),
        ]);
        class Host {
          readonly value = signal<number | null>(10);
          changed(event: CustomEvent<{ value: number | null }>) {
            this.value.set(event.detail.value);
          }
        }
        const selector = `war-currency-host-${Math.random().toString(36).slice(2, 7)}`;
        Component({
          selector,
          standalone: true,
          imports: [WarCurrencyInput],
          template: `<war-currency-input-angular label="Angular amount" [value]="value()" (change)="changed($any($event))" /><p>Angular signal: {{ value() }}</p>`,
        })(Host);
        const root = host.ownerDocument.createElement(selector);
        host.append(root);
        const app = await createApplication({
          providers: [provideZonelessChangeDetection()],
        });
        app.bootstrap(Host, root);
      })();
    },
    check: {
      run: async () => {
        for (
          let n = 0;
          n < 100 && !document.body.textContent!.includes('Angular signal: 10');
          n++
        )
          await new Promise((r) => setTimeout(r, 20));
        return document.body.textContent!;
      },
      expect: 'Angular signal: 10',
    },
  },
);
