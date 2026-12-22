/** The key-binding name of a keyboard event, such as `ctrl+shift+a`. */
export function keyChord(event: KeyboardEvent): string {
  return [
    event.ctrlKey || event.metaKey ? 'ctrl+' : '',
    event.altKey ? 'alt+' : '',
    event.shiftKey ? 'shift+' : '',
    event.key.toLowerCase(),
  ].join('');
}

/** The horizontal arrow keys that move forward and back in the text direction. */
export function sideArrows(rtl: boolean): { forward: string; back: string } {
  return {
    forward: rtl ? 'ArrowLeft' : 'ArrowRight',
    back: rtl ? 'ArrowRight' : 'ArrowLeft',
  };
}
