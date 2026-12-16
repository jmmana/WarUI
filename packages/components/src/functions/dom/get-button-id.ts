import { getButtonRuntime } from './get-button-runtime.js';
import { idCounter } from '../../components/button/button-host.js';

/** Returns the id prefix of a button's internal parts (tooltips, description). */
export function getButtonId(host: Element): string {
  return (getButtonRuntime(host).id ??= `war-btn-tip-${++idCounter.next}`);
}
