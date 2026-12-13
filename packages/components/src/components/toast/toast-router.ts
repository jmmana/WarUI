import { createToaster } from './toast-store.js';

/** A router, seen only as "tell me when the path changes". */
export interface WarToastRouterAdapter {
  subscribe(listener: (path: string) => void): () => void;
}

interface HistoryLike {
  pushState: (...args: never[]) => void;
  replaceState: (...args: never[]) => void;
}

interface HistoryWindow {
  history: HistoryLike;
  location: { pathname: string };
  addEventListener(type: string, listener: () => void): void;
  removeEventListener(type: string, listener: () => void): void;
}

/** Ready-made adapters. Each one only wires a subscription; none imports its framework. */
export const routerAdapters = {
  /** History API: pushState, replaceState and popstate. */
  history(
    win: HistoryWindow = window,
  ): WarToastRouterAdapter {
    return {
      subscribe(listener) {
        const notify = () => listener(win.location.pathname);
        const push = win.history.pushState.bind(win.history);
        const replace = win.history.replaceState.bind(win.history);
        win.history.pushState = ((...args: never[]) => {
          push(...args);
          notify();
        });
        win.history.replaceState = ((...args: never[]) => {
          replace(...args);
          notify();
        });
        win.addEventListener('popstate', notify);
        return () => {
          win.history.pushState = push;
          win.history.replaceState = replace;
          win.removeEventListener('popstate', notify);
        };
      },
    };
  },
  /** react-router data routers: `router.subscribe(state => state.location.pathname)`. */
  reactRouter(router: {
    subscribe: (
      listener: (state: { location: { pathname: string } }) => void,
    ) => () => void;
  }): WarToastRouterAdapter {
    return {
      subscribe: (listener) =>
        router.subscribe((state) => listener(state.location.pathname)),
    };
  },
  /** Angular: pass `router.events` mapped to the URL after each NavigationEnd. */
  angular(router: {
    events: {
      subscribe: (
        next: (event: { url?: string; urlAfterRedirects?: string }) => void,
      ) => { unsubscribe(): void };
    };
  }): WarToastRouterAdapter {
    return {
      subscribe(listener) {
        const sub = router.events.subscribe((event) => {
          const url = event.urlAfterRedirects ?? event.url;
          if (url) listener(url);
        });
        return () => sub.unsubscribe();
      },
    };
  },
  /** vue-router: `router.afterEach` returns its own remover. */
  vueRouter(router: {
    afterEach: (guard: (to: { path: string }) => void) => () => void;
  }): WarToastRouterAdapter {
    return {
      subscribe: (listener) => router.afterEach((to) => listener(to.path)),
    };
  },
  /** Navigation API / View Transitions: listens to `navigate` events. */
  viewTransition(nav: {
    addEventListener(
      type: 'navigate',
      listener: (event: { destination: { url: string } }) => void,
    ): void;
    removeEventListener(
      type: 'navigate',
      listener: (event: { destination: { url: string } }) => void,
    ): void;
  }): WarToastRouterAdapter {
    return {
      subscribe(listener) {
        const handler = (event: { destination: { url: string } }) =>
          listener(new URL(event.destination.url).pathname);
        nav.addEventListener('navigate', handler);
        return () => nav.removeEventListener('navigate', handler);
      },
    };
  },
};

/**
 * Applies each toast's persistence policy on navigation: `persist: 'none'`
 * closes it, a `routeScope` the new path is outside of closes it, anything
 * else (the default, `navigation` or `session`) stays visible.
 */
export function connectRouter(
  adapter: WarToastRouterAdapter,
  options: { toasterId?: string } = {},
): () => void {
  const store = createToaster({ id: options.toasterId ?? 'default' });
  return adapter.subscribe((path) => {
    for (const toast of store.getAll()) {
      if (toast.state === 'exiting') continue;
      const outside =
        toast.routeScope !== undefined && !path.startsWith(toast.routeScope);
      if (toast.persist === 'none' || outside)
        store.dismiss(toast.id, { reason: 'api' });
    }
  });
}
