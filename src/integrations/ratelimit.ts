/** Minimum gap between outbound calls per platform. In-memory: move to Redis if you run several servers. */
export function createLimiter(minIntervalMs: number, now: () => number = Date.now) {
  const last = new Map<string, number>();
  return (platform: string): boolean => {
    const t = now(), prev = last.get(platform);
    if (prev !== undefined && t - prev < minIntervalMs) return false;
    last.set(platform, t);
    return true;
  };
}
