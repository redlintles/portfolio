import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  validateCertification,
  validateCertificationTranslations,
} from "../lib/validation.mjs";

/** Score-based certification built fresh for each case so mutations stay local. */
function scoreFixture() {
  return {
    slug: "example-score",
    name: "Example Exam",
    issuer: "Example Issuer",
    status: "obtained",
    date: "2026-11-16",
    result: {
      type: "score",
      value: 835,
      max: 990,
      items: [
        { label: "Listening", value: 460, max: 495 },
        { label: "Reading", value: 375, max: 495 },
      ],
    },
    verification_url: "",
  };
}

/** Real dictionaries with one translated part name added under certifications.items. */
function localeFixture() {
  return Object.fromEntries(
    ["pt-BR", "en", "es"].map((language) => {
      const copy = JSON.parse(fs.readFileSync(`locale/${language}.json`, "utf8"));
      copy.certifications.items.theory = "Theory";
      return [language, copy];
    }),
  );
}

test("score, pass_fail and none results are accepted", () => {
  validateCertification(scoreFixture());
  validateCertification({
    ...scoreFixture(),
    result: {
      type: "pass_fail",
      passed: true,
      items: [
        { label: "Exam 101", passed: true },
        { label_key: "certifications.items.theory", passed: true },
      ],
    },
  });
  validateCertification({
    slug: "example-planned",
    name: "Planned Exam",
    issuer: "Example Issuer",
    status: "planned",
    result: { type: "none" },
  });
});

test("scores must stay between zero and a positive maximum", () => {
  for (const change of [{ value: 1000 }, { value: -1 }, { max: 0 }, { value: "835" }]) {
    const certification = scoreFixture();
    Object.assign(certification.result, change);
    assert.throws(() => validateCertification(certification));
  }
  const certification = scoreFixture();
  certification.result.items[0].value = 500;
  assert.throws(() => validateCertification(certification), /items\[0\]\.value/);
});

test("result type must agree with the certification status", () => {
  assert.throws(
    () => validateCertification({ ...scoreFixture(), result: { type: "none" } }),
    /Only obtained/,
  );
  assert.throws(
    () => validateCertification({ ...scoreFixture(), status: "planned" }),
    /Only obtained/,
  );
  assert.throws(() => validateCertification({ ...scoreFixture(), result: { type: "level" } }));
});

test("items need exactly one label form and the fields of their result type", () => {
  for (const item of [
    { value: 1, max: 2 },
    { label: "A", label_key: "certifications.items.theory", value: 1, max: 2 },
    { label_key: "projects.textforge.name", value: 1, max: 2 },
    { label: "A", passed: true },
  ]) {
    const certification = scoreFixture();
    certification.result.items = [item];
    assert.throws(() => validateCertification(certification));
  }
});

test("dates, links and obtained status are checked", () => {
  for (const change of [
    { date: "2026-02-30" },
    { date: "16/11/2026" },
    { date: undefined },
    { verification_url: "http://example.com" },
    { verification_url: "javascript:alert(1)" },
  ]) {
    assert.throws(() => validateCertification({ ...scoreFixture(), ...change }));
  }
  validateCertification({ ...scoreFixture(), verification_url: "https://example.com/verify" });
});

test("translated part names must exist in every language", () => {
  const certification = scoreFixture();
  certification.result.items[0] = { label_key: "certifications.items.theory", value: 1, max: 2 };
  validateCertificationTranslations(certification, localeFixture());
  certification.result.items[0].label_key = "certifications.items.missing";
  assert.throws(() => validateCertificationTranslations(certification, localeFixture()));
});

test("certification files in the repository are valid", () => {
  if (!fs.existsSync("certifications")) return;
  for (const file of fs.readdirSync("certifications").filter((name) => name.endsWith(".json"))) {
    const certification = JSON.parse(fs.readFileSync(`certifications/${file}`, "utf8"));
    validateCertification(certification);
    validateCertificationTranslations(certification, localeFixture());
  }
});
