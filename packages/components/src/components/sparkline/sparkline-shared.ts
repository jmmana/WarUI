/** Module state shared by the sparkline behavior classes. */
export const shared: { totalRenders: number; ids: number; resizer: ResizeObserver | undefined } = { totalRenders: 0, ids: 0, resizer: undefined };
