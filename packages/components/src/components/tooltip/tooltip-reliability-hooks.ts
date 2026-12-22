import { env } from './tooltip-reliability-registry.js';
import { type ReliabilityHost, getReliabilityInternals } from './tooltip-reliability-internals.js';
import { resolveFeature } from './tooltip-reliability-loading.js';

/** Runs the syncHooks step of the reliability state. @exception default-path */
export function syncHooks(host: ReliabilityHost): void {
  const internals = getReliabilityInternals(host);
    const base = host.host.getAttribute('data-testid') || 'war-tooltip';
    const seen = new Set<string>();
    for (const element of host.host.renderRoot.querySelectorAll('[part]')) {
      const names = (element.getAttribute('part') ?? '')
        .split(/\s+/)
        .filter(Boolean);
      const name = names[names.length - 1];
      if (!name) continue;
      const id = `${base}-${name}`;
      if (host.hooks && !seen.has(id)) {
        seen.add(id);
        host.setAttr(element, 'data-testid', id);
        internals.hookIds.add(element);
      } else if (internals.hookIds.has(element)) {
        host.setAttr(element, 'data-testid', null);
        internals.hookIds.delete(element);
      }
    }
  }

/** Runs the syncPanel step of the reliability state. @exception default-path */
export function syncPanel(host: ReliabilityHost): void {
  const internals = getReliabilityInternals(host);
    const wanted =
      host.host.diagnosticsPanel === true && !env.production && internals.connected;
    if (!wanted) {
      internals.panel?.element.remove();
      internals.panel = undefined;
      return;
    }
    const module = resolveFeature(host, 'diagnostics', true);
    if (!module?.buildDiagnosticsPanel) return;
    if (!internals.panel) {
      internals.panel = module.buildDiagnosticsPanel(
        host.host.ownerDocument,
        {
          title: host.message('tooltipDiagnostics'),
          clear: host.message('tooltipDiagnosticsClear'),
          none: host.message('tooltipDiagnosticsNoWarnings'),
        },
        () => host.clearLog(),
      );
      (host.host.renderRoot as ParentNode).append(internals.panel.element);
    }
    const report = host.diagnostics();
    (internals.panel.update as (report: unknown) => void)({
      timings: report.timings,
      warnings: report.warnings,
    });
  }
