import test from "node:test";
import assert from "node:assert/strict";
import { parseNumber, validDecimal, budgetState } from "../lib/shopping-math.ts";
test("quantidade digitada com vírgula ou ponto", () => {
  for (const value of ["0,500", "0.500", "1,500", "1.5", "1,5", "2"]) assert.equal(validDecimal(value, 3), true);
  assert.equal(parseNumber("0,500"), 0.5);
  assert.equal(parseNumber("1,500"), 1.5);
  assert.equal(Math.round(parseNumber("1.5") * parseNumber("39,90") * 100), 5985);
  assert.equal(validDecimal("1,2345", 3), false);
  assert.equal(validDecimal("-1", 3), false);
  assert.equal(validDecimal("1e2", 3), false);
});
test("orçamento abaixo, no limite e acima sem bloquear", () => {
  assert.deepEqual(budgetState(50, 100), { reached: false, exceeded: false, difference: 50 });
  assert.deepEqual(budgetState(.1+.2, .3), { reached: true, exceeded: false, difference: 0 });
  assert.deepEqual(budgetState(109.6, 100), { reached: true, exceeded: true, difference: 9.6 });
  assert.deepEqual(budgetState(10, null), { reached: false, exceeded: false, difference: 0 });
});
