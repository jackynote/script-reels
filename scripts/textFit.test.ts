import assert from "node:assert/strict";
import { test } from "node:test";
import { boxTextFit, textWidth } from "../src/lib/textFit.ts";

const box = { icon: true, boxW: 620, boxH: 150 };

test("nhãn ngắn giữ nguyên cỡ chuẩn", () => {
  const f = boxTextFit({ ...box, label: "Agent", sub: "Coding agent" });
  assert.equal(f.scale, 1);
  assert.equal(f.labelSize, 48);
  assert.equal(f.labelWrap, false);
});

test("nhãn dài thu nhỏ để nằm một dòng trong khung", () => {
  const f = boxTextFit({ ...box, label: "Cloud Cost Report", sub: "Xem chi phí cloud" });
  assert.ok(f.scale < 1 && !f.labelWrap && !f.overflow);
  assert.ok(textWidth("Cloud Cost Report", f.labelSize, "sans800") <= f.textWidth);
});

test("nhãn rất dài xuống hai dòng, quá mức thì báo tràn", () => {
  const two = boxTextFit({ ...box, label: "Hệ thống thanh toán liên ngân hàng", sub: "Xử lý lệnh" });
  assert.ok(two.labelWrap && !two.overflow);
  const over = boxTextFit({ ...box, label: "Một nhãn cực kỳ dài không thể nào nhét vừa trong một hộp sơ đồ nhỏ", sub: "Dòng phụ" });
  assert.ok(over.overflow);
});
