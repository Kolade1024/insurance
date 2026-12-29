import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanSection, mergeContent, sections } from "../lib/content-fields.ts";
import { hashPassword, passwordMatches, passwordProblem } from "../lib/passwords.ts";
import { can, roles } from "../lib/roles.ts";

const section = (id: string) => sections.find((s) => s.id === id)!;

test("every section accepts its own defaults, and has a unique id", () => {
  for (const s of sections) assert.equal(cleanSection(s, s.defaults).error, null, s.id);
  assert.equal(new Set(sections.map((s) => s.id)).size, sections.length);
});
test("unknown fields and wrong types are dropped", () => {
  const { value } = cleanSection(section("contact"), { phone: { $gt: "" }, evil: "x", hours: " 9 to 5 " });
  assert.equal(value.phone, "");
  assert.equal(value.hours, "9 to 5");
  assert.ok(!("evil" in value));
  for (const input of [null, "text", 5, [], { licences: "no" }]) assert.doesNotThrow(() => cleanSection(section("licences"), input));
});
test("a licence needs every detail and a real, past check date", () => {
  const licence = { region: "Ontario", holder: "A", number: "1", regulator: "R", checkedOn: "2026-01-02" };
  const error = (change: object) => cleanSection(section("licences"), { licences: [{ ...licence, ...change }] }).error;
  assert.equal(error({}), null);
  for (const change of [{ number: "" }, { checkedOn: "" }, { checkedOn: "soon" }, { checkedOn: "2026-13-40" }, { checkedOn: "2999-01-01" }]) assert.ok(error(change), JSON.stringify(change));
});
test("empty list entries are dropped", () => assert.deepEqual(cleanSection(section("questions"), { questions: [{ q: " ", a: "" }] }).value.questions, []));
test("a product marked as not offered disappears", () => {
  assert.equal(mergeContent({}).products.length, 7);
  assert.ok(!mergeContent({ "product-health": { offered: "none" } }).products.some((p) => p.slug === "health"));
  assert.ok(cleanSection(section("product-health"), { ...section("product-health").defaults, offered: "toString" }).error);
});
test("passwords", async () => {
  const hash = await hashPassword("a long password");
  assert.ok(await passwordMatches("a long password", hash));
  for (const stored of [hash.slice(0, -2), "", null, ":"]) assert.ok(!(await passwordMatches("a long password", stored)));
  assert.ok(!(await passwordMatches("a long passworD", hash)));
  assert.ok(passwordProblem("short", "a@b.co") && passwordProblem("aaaaaaaaaaaa", "a@b.co") && passwordProblem("samuel-12345", "samuel@b.co"));
  assert.equal(passwordProblem("green tractor 88", "a@b.co"), null);
});
test("only admins manage people and licences; agents only reach their own area", () => {
  for (const p of ["people", "licences", "legal"] as const) assert.deepEqual(roles.filter((r) => can(r, p)), ["admin"]);
  assert.deepEqual(roles.filter((r) => can(r, "requests")), ["admin", "staff"]);
  for (const p of ["requests", "people", "content", "licences"] as const) assert.ok(!can("agent", p));
});
test("privacy and terms can be changed, and start with real text", () => {
  const { privacy, terms } = mergeContent({ terms: { intro: "New", clauses: [{ title: "A", text: "B" }] } });
  assert.ok(privacy.clauses.length > 4);
  assert.deepEqual(terms, { intro: "New", clauses: [{ title: "A", text: "B" }] });
  assert.ok(cleanSection(section("terms"), { intro: "x", clauses: [{ title: "Only a heading" }] }).error);
});
