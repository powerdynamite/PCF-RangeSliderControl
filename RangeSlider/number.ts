/**
 * Locale-aware number formatting and parsing, without any dependency on React or PCF,
 * so it can be unit tested on its own (see tests/number.test.ts).
 */

export interface NumberFormat {
    decimalSeparator: string;
    groupSeparator: string;
    /** Digits per group, from the right. [3] for 1,234,567; [3, 2] for the Indian 12,34,567. */
    groupSizes: number[];
}

export const DEFAULT_FORMAT: NumberFormat = { decimalSeparator: ".", groupSeparator: ",", groupSizes: [3] };

export function roundTo(value: number, decimals: number): number {
    const f = Math.pow(10, decimals);
    return Math.round((value + Number.EPSILON) * f) / f;
}

function groupDigits(digits: string, sep: string, sizes: number[]): string {
    const sz = sizes.filter((s) => s > 0);
    if (!sep || sz.length === 0) return digits;
    const parts: string[] = [];
    let end = digits.length;
    let i = 0;
    while (end > 0) {
        const size = sz[Math.min(i, sz.length - 1)];
        parts.unshift(digits.slice(Math.max(0, end - size), end));
        end -= size;
        i++;
    }
    return parts.join(sep);
}

/** Formats a number for display. `grouping` adds thousands separators. */
export function formatNumber(value: number, decimals: number, fmt: NumberFormat, grouping: boolean): string {
    const fixed = roundTo(value, decimals).toFixed(decimals);
    const negative = fixed.startsWith("-") && /[1-9]/.test(fixed);
    const [intPart, fracPart] = fixed.replace("-", "").split(".");
    const intText = grouping ? groupDigits(intPart, fmt.groupSeparator, fmt.groupSizes) : intPart;
    return (negative ? "-" : "") + intText + (fracPart ? fmt.decimalSeparator + fracPart : "");
}

export type ParseResult = { ok: true; value: number | null } | { ok: false };

/**
 * Parses what the user typed. Accepts the user's decimal separator, ignores group separators and
 * spaces, and also accepts "." as a decimal separator when it isn't the group separator.
 * An empty string means "no value" (null).
 */
export function parseNumber(text: string, fmt: NumberFormat): ParseResult {
    let t = text.replace(/[\s\u00a0\u202f]/g, "");
    if (t === "") return { ok: true, value: null };
    if (fmt.groupSeparator && fmt.groupSeparator.trim() !== "") t = t.split(fmt.groupSeparator).join("");
    if (fmt.decimalSeparator !== ".") t = t.split(fmt.decimalSeparator).join(".");
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return { ok: false };
    const n = Number(t);
    return Number.isFinite(n) ? { ok: true, value: n } : { ok: false };
}
