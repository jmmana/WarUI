/** FIFO queue of prompts sent while the assistant is busy. */
export function createSendQueue<T = string>() {
  const items: T[] = [];
  return {
    push: (item: T) => items.push(item),
    shift: () => items.shift(),
    clear: () => items.splice(0),
    remove: (index: number) => items.splice(index, 1),
    get length() {
      return items.length;
    },
    peek: () => [...items],
  };
}
