import { test } from "node:test";
import assert from "node:assert/strict";
import { decimalsFor, initialRange, moveHandle, normalizeConfig, snap, tickPositions } from "../RangeSlider/range.ts";

test("normalizes bad configuration", () => {
    assert.deepEqual(normalizeConfig(null, null, null), { min: 0, max: 100, step: 1 });
    assert.deepEqual(normalizeConfig(100, 0, 10), { min: 0, max: 100, step: 10 });
    assert.deepEqual(normalizeConfig(5, 5, 0), { min: 5, max: 6, step: 1 });
    assert.deepEqual(normalizeConfig(0, 10, 50), { min: 0, max: 10, step: 10 });
    assert.deepEqual(normalizeConfig(0, 10, -1), { min: 0, max: 10, step: 1 });
});

test("snaps to the step grid from min", () => {
    const cfg = normalizeConfig(3, 103, 5);
    assert.equal(snap(10, cfg), 8);
    assert.equal(snap(11, cfg), 13);
    assert.equal(snap(-50, cfg), 3);
    assert.equal(snap(500, cfg), 103);
    const dec = normalizeConfig(0, 1, 0.1);
    assert.equal(snap(0.30000000000000004, dec), 0.3);
    assert.equal(decimalsFor(dec), 1);
    assert.equal(decimalsFor(normalizeConfig(0, 10, 0.25)), 2);
    assert.equal(decimalsFor(normalizeConfig(0, 1, 1e-7)), 7);
});

test("empty fields start at the ends and handles never cross", () => {
    const cfg = normalizeConfig(0, 100, 10);
    assert.deepEqual(initialRange(null, null, cfg), [0, 100]);
    assert.deepEqual(initialRange(80, 20, cfg), [20, 80]);
    assert.deepEqual(moveHandle([20, 80], 0, 95, cfg), [80, 80]);
    assert.deepEqual(moveHandle([20, 80], 1, 5, cfg), [20, 20]);
    assert.deepEqual(moveHandle([20, 80], 1, 57, cfg), [20, 60]);
});

test("tick marks: per step up to 20, else 10 divisions", () => {
    assert.equal(tickPositions(normalizeConfig(0, 100, 10)).length, 11);
    assert.equal(tickPositions(normalizeConfig(0, 100, 1)).length, 11);
    assert.deepEqual(tickPositions(normalizeConfig(0, 4, 1)), [0, 25, 50, 75, 100]);
});
