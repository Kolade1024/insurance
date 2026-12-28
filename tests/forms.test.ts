import assert from "node:assert/strict";
import { test } from "node:test";
import { cvType } from "../lib/cv-type.ts";
import { forms, kinds, validate, type Kind } from "../lib/forms.ts";

const good: Record<Kind, Record<string, string>> = {
  quote: { products: "term-life", age: "30 to 39" },
  contact: { subject: "Careers", message: "Hello" },
  "agent-request": { postal: "k1a 0b1" },
  "job-application": { role: "General application", intro: "Hello" },
  "agent-interest": { licensed: "No", experience: "None yet" },
};
const person = { name: "Test Person", email: "Test@Example.com", phone: "+1 (416) 555-0123", country: "CA", region: "Ontario", consent: "yes" };
const data = (values: Record<string, string>) => {
  const form = new FormData();
  for (const [k, v] of Object.entries(values)) form.append(k, v);
  return form;
};
const errorsFor = (kind: Kind, change: Record<string, string> = {}) => Object.keys(validate(kind, data({ ...person, ...good[kind], ...change })).errors);

for (const kind of kinds) {
  test(`${kind}: complete answers pass`, () => assert.deepEqual(errorsFor(kind), []));
  test(`${kind}: every required answer is enforced`, () => {
    const { errors } = validate(kind, new FormData());
    const required = [...forms[kind].about, ...forms[kind].contact].filter((f) => f.required && f.type !== "file").map((f) => f.name);
    for (const name of [...required, "country", "consent"]) assert.ok(errors[name], `${name} should be required`);
  });
}

test("email is stored in lower case and malformed ones are refused", () => {
  assert.equal(validate("contact", data({ ...person, ...good.contact })).clean.email, "test@example.com");
  for (const email of ["nope", "a@b", "a b@c.com", "a@b.com,c@d.com", "x@y.com\nBcc: z@z.com"]) assert.deepEqual(errorsFor("contact", { email }), ["email"], email);
});
test("names can't carry links", () => assert.deepEqual(errorsFor("contact", { name: "Win at https://spam.example" }), ["name"]));
test("region must belong to the country", () => assert.deepEqual(errorsFor("contact", { region: "Texas" }), ["region"]));
test("phone is optional only on the contact form", () => {
  assert.deepEqual(errorsFor("contact", { phone: "" }), []);
  assert.deepEqual(errorsFor("quote", { phone: "" }), ["phone"]);
});
test("postal code must match the country", () => {
  assert.deepEqual(errorsFor("agent-request", { postal: "90210" }), ["postal"]);
  assert.deepEqual(errorsFor("agent-request", { country: "US", region: "Texas", postal: "73301" }), []);
});
test("made-up options and overlong answers are refused", () => {
  assert.deepEqual(errorsFor("quote", { age: "200" }), ["age"]);
  assert.deepEqual(errorsFor("quote", { products: "boats" }), ["products"]);
  assert.deepEqual(errorsFor("contact", { message: "x".repeat(3001) }), ["message"]);
});
test("a CV is judged by its contents, not just its name", () => {
  const bytes = (s: string) => new Uint8Array(Buffer.from(s, "latin1"));
  assert.equal(cvType("cv.pdf", bytes("%PDF-1.7")), "pdf");
  assert.equal(cvType("cv.docx", bytes("PK\x03\x04....word/document.xml")), "docx");
  assert.equal(cvType("cv.pdf", bytes("MZ\x90")), null);
  assert.equal(cvType("cv.exe", bytes("%PDF-1.7")), null);
  assert.equal(cvType("cv.docx", bytes("PK\x03\x04....xl/workbook.xml")), null);
});
