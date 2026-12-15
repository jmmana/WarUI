/**
 * WarToast with its queue feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarToast } from './war-toast.js';
import * as queue from './features/queue.js';

provideFeatures(WarToast, { queue });

export * from './war-toast.js';
