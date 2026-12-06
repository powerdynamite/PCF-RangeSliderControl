import { test } from "node:test";
import assert from "node:assert/strict";
import { formatNumber, parseNumber, roundTo, type NumberFormat } from "../RangeSlider/number.ts";

const en: NumberFormat = { decimalSeparator: ".", groupSeparator: ",", groupSizes: [3] };
const de: NumberFormat = { decimalSeparator: ",", groupSeparator: ".", groupSizes: [3] };
const fr: NumberFormat = { decimalSeparator: ",", groupSeparator: " ", groupSizes: [3] };
const inIN: NumberFormat = { decimalSeparator: ".", groupSeparator: ",", groupSizes: [3, 2] };

test("formats with grouping and decimals", () => {
    assert.equal(formatNumber(1234567.891, 2, en, true), "1,234,567.89");
    assert.equal(formatNumber(1234567.891, 2, en, false), "1234567.89");
    assert.equal(formatNumber(1234567.5, 1, de, true), "1.234.567,5");
    assert.equal(formatNumber(1234567, 0, fr, true), "1 234 567");
    assert.equal(formatNumber(1234567, 0, inIN, true), "12,34,567");
    assert.equal(formatNumber(-1234.5, 2, en, true), "-1,234.50");
    assert.equal(formatNumber(0, 0, en, true), "0");
    assert.equal(formatNumber(-0.001, 2, en, true), "0.00");
    assert.equal(formatNumber(999, 0, en, true), "999");
});

test("rounds half up without float drift", () => {
    assert.equal(roundTo(1.005, 2), 1.01);
    assert.equal(roundTo(2.345, 2), 2.35);
});

test("parses the user's format", () => {
    assert.deepEqual(parseNumber("1,234.5", en), { ok: true, value: 1234.5 });
    assert.deepEqual(parseNumber("1.234,5", de), { ok: true, value: 1234.5 });
    assert.deepEqual(parseNumber("1 234,5", fr), { ok: true, value: 1234.5 });
    assert.deepEqual(parseNumber("1.5", fr), { ok: true, value: 1.5 });
    assert.deepEqual(parseNumber("-12", en), { ok: true, value: -12 });
    assert.deepEqual(parseNumber(".5", en), { ok: true, value: 0.5 });
    assert.deepEqual(parseNumber("  ", en), { ok: true, value: null });
});

test("rejects text that isn't a number", () => {
    for (const t of ["abc", "1.2.3", "12kg", "--1", "1e5", "Infinity"]) {
        assert.deepEqual(parseNumber(t, en), { ok: false }, t);
    }
});
