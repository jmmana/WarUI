import { signal, inject, DestroyRef, type Provider } from '@angular/core';
import type { WarAppBar, WarAppBarCrumb } from '@warlockcode/warui';

export interface AppBarPageMeta {
  pageTitle?: string;
  breadcrumbs?: readonly WarAppBarCrumb[];
  saveStatus?: WarAppBar['saveStatus'];
}
/** Structural subset of ActivatedRoute; no router dependency is required. */
export interface AppBarRoute {
  data: {
    subscribe(next: (data: AppBarPageMeta) => void): { unsubscribe(): void };
  };
}

/** Provide once at the shell; pass the routed child's DestroyRef to scoped updates. */
export class WarAppBarService {
  private readonly title = signal('');
  private readonly crumbs = signal<readonly WarAppBarCrumb[]>([]);
  private readonly status = signal<WarAppBar['saveStatus']>('');
  private readonly selection = signal(false);
  readonly pageTitle = this.title.asReadonly();
  readonly breadcrumbs = this.crumbs.asReadonly();
  readonly saveStatus = this.status.asReadonly();
  readonly selectionMode = this.selection.asReadonly();
  private count = 0;
  private bar?: WarAppBar;
  private owner?: DestroyRef;
  private revision = 0;
  private routeCleanup?: () => void;

  attach(bar: WarAppBar, destroyRef?: DestroyRef): () => void {
    this.bar = bar;
    this.sync();
    const detach = () => {
      if (this.bar === bar) this.bar = undefined;
    };
    destroyRef?.onDestroy(detach);
    return detach;
  }

  private scope(owner?: DestroyRef): void {
    if (!owner || this.owner === owner) return;
    this.reset();
    this.owner = owner;
    const revision = this.revision;
    owner.onDestroy(() => {
      if (this.revision === revision) this.reset();
    });
  }

  setPageMeta(meta: AppBarPageMeta, owner?: DestroyRef): void {
    this.scope(owner);
    this.title.set(meta.pageTitle ?? '');
    this.crumbs.set(meta.breadcrumbs ?? []);
    this.status.set(meta.saveStatus ?? '');
    this.sync();
  }

  setSelection(count: number, owner?: DestroyRef): void {
    this.scope(owner);
    this.count = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
    this.selection.set(this.count > 0);
    this.sync();
  }

  /** Bind the active child's ActivatedRoute.data and DestroyRef on route activation. */
  connectRoute(route: AppBarRoute, owner: DestroyRef): () => void {
    this.reset();
    this.scope(owner);
    const revision = this.revision;
    const subscription = route.data.subscribe((data) => {
      if (revision === this.revision) this.setPageMeta(data, owner);
    });
    const cleanup = () => subscription.unsubscribe();
    this.routeCleanup = cleanup;
    const stop = () => {
      if (revision === this.revision) this.reset();
      else cleanup();
    };
    owner.onDestroy(stop);
    return stop;
  }

  reset(): void {
    this.revision++;
    this.routeCleanup?.();
    this.routeCleanup = undefined;
    this.owner = undefined;
    this.title.set('');
    this.crumbs.set([]);
    this.status.set('');
    this.count = 0;
    this.selection.set(false);
    this.sync();
  }

  private sync(): void {
    if (!this.bar) return;
    this.bar.setPageMeta({
      pageTitle: this.pageTitle(),
      breadcrumbs: this.breadcrumbs(),
      saveStatus: this.saveStatus(),
    });
    this.bar.selectionMode = this.selectionMode();
    this.bar.selectedCount = this.count;
  }
}

export function provideWarAppBar(): Provider[] {
  return [
    {
      provide: WarAppBarService,
      useFactory: () => {
        const service = new WarAppBarService();
        inject(DestroyRef).onDestroy(() => service.reset());
        return service;
      },
    },
  ];
}
