import { WarKitElement } from '../../base/war-kit-element.js';

/** Private state shared by every part of the image viewer. */
export abstract class ImageViewerBaseState extends WarKitElement {
  private metadataFor = '';


  private readonly pointers = new Map<number, [number, number]>();
}
