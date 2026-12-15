/**
 * Diagram node transform handles (resize, rotate, marquee) and port controller.
 * Roadmap IDs: DIAG-A08-F01, DIAG-A08-F02, DIAG-A08-F03, DIAG-A08-F04,
 * DIAG-A08-F05, DIAG-A08-F06, DIAG-A08-F07, DIAG-A08-F08, DIAG-A09-F01,
 * DIAG-A09-F02, DIAG-A09-F03, DIAG-A09-F04, DIAG-A09-F05, DIAG-A09-F06.
 */
import type { DiagramPort } from '@warlockcode/warui-core/diagram/model';
import {
  DiagramTransformController,
  transformStyles,
} from '../transform-controller.js';
import type { WarDiagram } from '../war-diagram.js';

export const styles = transformStyles;

const controllers = new WeakMap<WarDiagram, DiagramTransformController>();

export function controllerFor(host: WarDiagram): DiagramTransformController {
  let ctrl = controllers.get(host);
  if (!ctrl) {
    ctrl = new DiagramTransformController(host as never);
    controllers.set(host, ctrl);
  }
  ctrl.options = host.transformOptions ?? {};
  return ctrl;
}

export function render(host: WarDiagram) {
  return controllerFor(host).render();
}

export function pointerDown(host: WarDiagram, event: PointerEvent): boolean {
  return controllerFor(host).pointerDown(event);
}

export function pointerMove(host: WarDiagram, event: PointerEvent): boolean {
  return controllerFor(host).pointerMove(event);
}

export function pointerUp(host: WarDiagram, event: PointerEvent): boolean {
  return controllerFor(host).pointerUp(event);
}

export function keyDown(host: WarDiagram, event: KeyboardEvent): boolean {
  return controllerFor(host).keyDown(event);
}

export function addPort(
  host: WarDiagram,
  nodeId: string,
  port: DiagramPort,
): boolean {
  const ctrl = controllerFor(host);
  ctrl.portController.options = host.transformOptions?.ports;
  return ctrl.portController.addPort(nodeId, port);
}

export function updatePort(
  host: WarDiagram,
  nodeId: string,
  portId: string,
  patch: Partial<Omit<DiagramPort, 'id'>>,
): boolean {
  const ctrl = controllerFor(host);
  ctrl.portController.options = host.transformOptions?.ports;
  return ctrl.portController.updatePort(nodeId, portId, patch);
}

export function removePort(
  host: WarDiagram,
  nodeId: string,
  portId: string,
): boolean {
  const ctrl = controllerFor(host);
  ctrl.portController.options = host.transformOptions?.ports;
  return ctrl.portController.removePort(nodeId, portId);
}
