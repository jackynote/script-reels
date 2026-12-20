import assert from "node:assert/strict";
import { test } from "node:test";
import { boxTextFit, textWidth } from "../src/lib/textFit.ts";

const box = { icon: true, boxW: 620, boxH: 150 };

test("a short label keeps the standard size", () => {
  const f = boxTextFit({ ...box, label: "Agent", sub: "Coding agent" });
  assert.equal(f.scale, 1);
  assert.equal(f.labelSize, 48);
  assert.equal(f.labelWrap, false);
});

test("a long label shrinks to fit on one line", () => {
  const f = boxTextFit({ ...box, label: "Cloud Cost Report", sub: "View cloud spend" });
  assert.ok(f.scale < 1 && !f.labelWrap && !f.overflow);
  assert.ok(textWidth("Cloud Cost Report", f.labelSize, "sans800") <= f.textWidth);
});

test("a very long label wraps to two lines, and too long reports overflow", () => {
  const two = boxTextFit({ ...box, label: "Interbank payment settlement system", sub: "Processes orders" });
  assert.ok(two.labelWrap && !two.overflow);
  const over = boxTextFit({ ...box, label: "An extremely long label that cannot possibly fit inside one small diagram box", sub: "Subline" });
  assert.ok(over.overflow);
});
