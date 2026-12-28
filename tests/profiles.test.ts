import assert from "node:assert/strict";
import { test } from "node:test";
import { validate } from "../lib/forms.ts";
import { cleanProfile, helpsIn, isJpeg, type PublicAgent } from "../lib/profiles.ts";

const good = { name: "Test  Agent", bio: "I help families.\r\nAsk me anything.", languages: "English, French, English," };
const clean = (change: Record<string, string> = {}, helps: string[] = []) => {
  const form = new FormData();
  for (const [k, v] of Object.entries({ ...good, ...change })) form.set(k, v);
  for (const h of helps) form.append("helps", h);
  return cleanProfile(form);
};

test("a profile is tidied up", () => {
  const { profile, error } = clean({}, ["term-life", "made-up"]);
  assert.equal(error, null);
  assert.deepEqual(profile, { name: "Test Agent", bio: "I help families.\nAsk me anything.", languages: ["English", "French"], helps: ["term-life"] });
});
test("missing details, links and contact details are refused", () => {
  const wrong: Record<string, string>[] = [{ name: "" }, { name: "www.x.com" }, { bio: "" }, { bio: "x".repeat(601) }, { bio: "Call 416 555 0100" }, { bio: "me@example.com" }, { bio: "See https://x.com" }, { languages: " , " }, { languages: "<b>" }, { languages: "Aa,Bb,Cc,Dd,Ee,Ff,Gg,Hh,Ii" }];
  for (const change of wrong)
    assert.ok(clean(change).error, JSON.stringify(change));
  assert.equal(clean({ bio: "Helping since 2009, and 24/7 for 1,500 families.", languages: "Yorùbá, Français, Chinese (Mandarin)" }).error, null);
});
test("only JPEG photos pass", () => {
  assert.ok(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])));
  assert.ok(!isJpeg(new TextEncoder().encode("<svg onload=alert(1)>")));
  assert.ok(!isJpeg(new Uint8Array()));
});
test("an agent can only be asked for where they are licensed", () => {
  const agent: PublicAgent = { id: 7, name: "A", bio: "", languages: [], helps: [], photo: null, places: [{ country: "CA", region: "Ontario" }] };
  assert.equal(helpsIn([agent], "CA", "Ontario").length, 1);
  assert.equal(helpsIn([agent], "US", "Ontario").length, 0);
  const form = new FormData();
  form.set("agent", "7");
  assert.ok(validate("agent-request", form).errors.agent);
  assert.ok(!validate("agent-request", form, { agent: [{ value: "7", label: "A" }] }).errors.agent);
  assert.ok(!validate("agent-request", new FormData()).errors.agent);
});
