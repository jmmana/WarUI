/** Private getters of WarDiagram. */
export interface DiagramHostGetters {
  readonly transformer: import("./transform-controller.js").DiagramTransformController | undefined;
  readonly highContrastActive: boolean;
}
