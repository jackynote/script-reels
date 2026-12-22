import assert from "node:assert/strict";
import { test } from "node:test";
import { ICON_NAMES, ICONS, isIconName } from "../src/icons.ts";

test("every icon name is kebab-case and points to a Lucide icon", () => {
  assert.ok(ICON_NAMES.length > 50);
  for (const name of ICON_NAMES) {
    assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/, name);
    assert.ok(ICONS[name], `${name} has no component`);
  }
});

test("isIconName only accepts names in the icon set", () => {
  assert.equal(isIconName("server"), true);
  assert.equal(isIconName("Server"), false);
  assert.equal(isIconName("toString"), false);
  assert.equal(isIconName(undefined), false);
});
