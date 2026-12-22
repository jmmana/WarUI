/**
 * WarForm with every feature loaded synchronously: for preloading and for
 * tests that want no asynchronous step. The JSON Schema adapter is included.
 */
import { provideFeatures } from '../../base/features.js';
import { WarForm } from './war-form.js';
import * as engine from './features/engine.js';
import * as errors from './features/errors.js';
import * as layout from './features/layout.js';
import * as schema from './features/schema.js';

provideFeatures(WarForm, { engine, errors, layout, schema });

export * from './war-form.js';
export { createJsonSchemaValidator } from './json-schema.js';
