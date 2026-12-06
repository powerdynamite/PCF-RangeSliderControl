/** Pure range helpers, unit tested in tests/range.test.ts. */

export interface RangeConfig {
    min: number;
    max: number;
    step: number;
}

/** Makes the configuration safe: min < max, step > 0 and not larger than the range. */
export function normalizeConfig(min: number | null | undefined, max: number | null | undefined, step: number | null | undefined): RangeConfig {
    let lo = Number.isFinite(min as number) ? (min as number) : 0;
    let hi = Number.isFinite(max as number) ? (max as number) : 100;
    if (hi < lo) [lo, hi] = [hi, lo];
    if (hi === lo) hi = lo + 1;
    let s = Number.isFinite(step as number) && (step as number) > 0 ? (step as number) : 1;
    if (s > hi - lo) s = hi - lo;
    return { min: lo, max: hi, step: s };
}

/** Number of decimals needed to show values on this step grid (0.25 -> 2). */
export function decimalsFor(cfg: RangeConfig): number {
    const count = (n: number) => {
        const s = String(n);
        if (s.includes("e-")) return Number(s.split("e-")[1]);
        return s.includes(".") ? s.split(".")[1].length : 0;
    };
    return Math.min(10, Math.max(count(cfg.step), count(cfg.min)));
}

/** Snaps a value to the nearest step (counted from min) and keeps it inside the range. */
export function snap(value: number, cfg: RangeConfig): number {
    const steps = Math.round((value - cfg.min) / cfg.step);
    const v = cfg.min + steps * cfg.step;
    const clamped = Math.min(cfg.max, Math.max(cfg.min, v));
    const f = Math.pow(10, decimalsFor(cfg));
    return Math.round(clamped * f) / f;
}

/**
 * Turns the stored field values into the handles' positions.
 * Empty fields start at the ends of the range; the handles never cross.
 */
export function initialRange(lower: number | null, upper: number | null, cfg: RangeConfig): [number, number] {
    let lo = snap(lower ?? cfg.min, cfg);
    let hi = snap(upper ?? cfg.max, cfg);
    if (lo > hi) [lo, hi] = [hi, lo];
    return [lo, hi];
}

/** Moves one handle without letting it pass the other. */
export function moveHandle(range: [number, number], which: 0 | 1, value: number, cfg: RangeConfig): [number, number] {
    const v = snap(value, cfg);
    return which === 0 ? [Math.min(v, range[1]), range[1]] : [range[0], Math.max(v, range[0])];
}

/** Positions (0-100 %) of tick marks: every step when there are at most 20, otherwise 10 even divisions. */
export function tickPositions(cfg: RangeConfig): number[] {
    const n = Math.round((cfg.max - cfg.min) / cfg.step);
    const count = n >= 1 && n <= 20 ? n : 10;
    return Array.from({ length: count + 1 }, (_, i) => (i * 100) / count);
}

export function percentOf(value: number, cfg: RangeConfig): number {
    return ((value - cfg.min) / (cfg.max - cfg.min)) * 100;
}
