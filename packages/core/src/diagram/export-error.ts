/** Thrown when a diagram cannot be exported. */
export class DiagramExportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DiagramExportError';
  }
}
