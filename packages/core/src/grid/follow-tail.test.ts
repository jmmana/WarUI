import { describe, expect, it } from 'vitest';
import { GridTailFollower } from './follow-tail.js';

describe('tail follower', () => {
  it('keeps the latest row visible while following', () => {
    const f = new GridTailFollower(100, 30, 300);
    f.append(10);
    expect(f.scrollTop).toBe(f.maxTop);
  });
  it('locks when scrolled away and preserves the anchor on prepend', () => {
    const changes: boolean[] = [];
    const f = new GridTailFollower(100, 30, 300, (x) => changes.push(x));
    f.userScroll(1000);
    expect(f.following).toBe(false);
    f.append(5);
    expect(f.scrollTop).toBe(1000);
    f.prepend(4);
    expect(f.scrollTop).toBe(1120);
    expect(changes).toEqual([false]);
  });
  it('jump to latest resumes follow', () => {
    const f = new GridTailFollower(100, 30, 300);
    f.userScroll(0);
    f.jumpToLatest();
    expect(f.following).toBe(true);
    expect(f.scrollTop).toBe(f.maxTop);
  });
});
