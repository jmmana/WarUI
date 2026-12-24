/** Counts the requests the page starts while the monitor is on. */
export function watchRequests(onRequest: (address: string) => void): () => void {
  const fetchBefore = window.fetch;
  const openBefore = XMLHttpRequest.prototype.open;
  const beaconBefore = navigator.sendBeacon;
  window.fetch = (...args) => {
    onRequest(args[0] instanceof Request ? args[0].url : String(args[0]));
    return fetchBefore.apply(window, args);
  };
  XMLHttpRequest.prototype.open = function open(
    this: XMLHttpRequest,
    ...args: unknown[]
  ) {
    onRequest(String(args[1]));
    openBefore.apply(this, args as Parameters<XMLHttpRequest['open']>);
  } as XMLHttpRequest['open'];
  navigator.sendBeacon = (address, data) => {
    onRequest(String(address));
    return beaconBefore.call(navigator, address, data);
  };
  return () => {
    window.fetch = fetchBefore;
    XMLHttpRequest.prototype.open = openBefore;
    navigator.sendBeacon = beaconBefore;
  };
}

/** The libraries the data view loads at run time, with their licences. */
export const DATA_VIEW_DEPENDENCIES = [
  { name: 'lit', licence: 'BSD-3-Clause' },
  { name: '@floating-ui/dom', licence: 'MIT' },
  { name: '@warlockcode/warui-core', licence: 'Apache-2.0' },
  { name: '@warlockcode/warui-themes', licence: 'Apache-2.0' },
] as const;
