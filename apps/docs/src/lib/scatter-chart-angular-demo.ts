/** Angular demo of the scatter chart. Loaded on demand: it needs the built Angular wrapper. */
export async function setupAngular(
  element: HTMLElement,
  data: unknown[],
  log: (line: string) => void,
) {
  await import('@angular/compiler');
  const [
    { WarScatterChart: AngularChart },
    { Component, provideZonelessChangeDetection, signal },
    { createApplication },
  ] = await Promise.all([
    import('@warlockcode/warui-angular'),
    import('@angular/core'),
    import('@angular/platform-browser'),
  ]);
  class Host {
    readonly data = signal(data);
    readonly clicked = signal('nothing clicked');
    click(event: CustomEvent<{ key?: string }>) {
      this.clicked.set(`clicked ${event.detail.key}`);
      log(`Angular output itemClick: ${event.detail.key}`);
    }
  }
  const selector = `scatter-host-${Math.random().toString(36).slice(2, 7)}`;
  Component({
    selector,
    standalone: true,
    imports: [AngularChart],
    template: `<war-scatter-chart-angular label="Angular scatter" [data]="data()" [table]="'toggle'" (itemClick)="click($event)" /><p>State: {{ clicked() }}</p>`,
  })(Host);
  const host = element.ownerDocument.createElement(selector);
  element.replaceWith(host);
  const app = await createApplication({
    providers: [provideZonelessChangeDetection()],
  });
  app.bootstrap(Host, host);
  app.tick();
}
