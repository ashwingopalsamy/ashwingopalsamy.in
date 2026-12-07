// The rolling list's pose: items in perspective; the current one is first, the rest recede, the last
// waits above. Shared by Roll.astro's server render and its script.
export const OP = [1, 0.42, 0.22, 0.1, 0.04];
export const LH = 1.16;

export interface Pose {
  k: number;
  transform: string;
  opacity: number;
}

/** the pose of slot k: -1 waits above, 0 is current, and each slot after it recedes one step further */
export function poseAt(k: number): Pose {
  let y: number;
  let s = 1;
  let rx = 0;
  let o: number;
  if (k === -1) {
    y = 0;
    o = 0.16;
  } else {
    let acc = 1;
    for (let j = 1; j <= k; j++) acc += (1 - 0.12 * j) * 0.96;
    y = k === 0 ? 1 : acc;
    s = 1 - 0.12 * k;
    rx = k * 16;
    o = OP[k] ?? 0;
  }
  return { k, transform: `translateY(${y * LH}em) rotateX(${rx}deg) scale(${s})`, opacity: o };
}

export function pose(i: number, ri: number, n: number): Pose {
  let k = (((i - ri) % n) + n) % n;
  if (k === n - 1) k = -1;
  return poseAt(k);
}
