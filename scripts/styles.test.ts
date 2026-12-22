import assert from "node:assert/strict";
import { test } from "node:test";
import { styleProblems } from "../src/styles/check.ts";
import { STYLES } from "../src/styles/index.ts";

for (const [name, preset] of Object.entries(STYLES)) {
  test(`style "${name}" is readable and valid (src/styles/${name}.ts)`, () => {
    assert.deepEqual(styleProblems(preset), []);
  });
}
