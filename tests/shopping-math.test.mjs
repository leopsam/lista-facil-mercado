import test from "node:test";
import assert from "node:assert/strict";
import { parseNumber, packageTotal, totalWeight, totalPackages } from "../lib/shopping-math.ts";

test("decimal brasileiro, preço por quilo e unidades", () => {
  assert.equal(parseNumber("1,5"), 1.5);
  assert.equal(parseNumber("R$ 1.234,56"), 1234.56);
  assert.equal(parseNumber("2.500"), 2.5);
  assert.equal(parseNumber("Infinity"), 0);
  assert.equal(parseNumber("-1"), 0);
  assert.equal(packageTotal(1.5, 39.9, ""), 59.85);
  assert.equal(packageTotal(3, 4.99, ""), 14.97);
  assert.equal(packageTotal(0.25, 13.99, ""), 3.5);
});
test("três embalagens mantêm preços independentes e somam corretamente", () => {
  const packages = [
    { weightKg: 2.5, totalPrice: packageTotal(2.5, 12.49, "") },
    { weightKg: 3, totalPrice: packageTotal(3, 14.29, "") },
    { weightKg: 2.7, totalPrice: packageTotal(2.7, 0, "35,50") },
  ];
  assert.equal(totalWeight(packages), 8.2);
  assert.equal(totalPackages(packages), 109.60);
  assert.equal(packageTotal(.7, 99, "0"), 0);
  assert.equal(totalWeight([{weightKg:.001},{weightKg:.7}]), .701);
});
