import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  validateContribution,
  validateContributionAssets,
  validateContributionTranslations,
} from "../lib/validation.mjs";

const LANGUAGES = ["pt-BR", "en", "es"];

/** Valid contribution built fresh for each case so mutations stay local. */
function contributionFixture() {
  return {
    slug: "example-repo-12",
    title: "Add an example feature",
    number: 12,
    url: "https://github.com/owner/example-repo/pull/12",
    status: "merged",
    date: "2026-11-21",
    description: "contributions.items.example-repo-12",
    repository: { name: "owner/example-repo", url: "https://github.com/owner/example-repo" },
    icon: "/images/courses/linux.svg",
    fork_url: "https://github.com/me/example-repo",
  };
}

/** Minimal locales holding the fixture's description in every language. */
function localeFixture(text = "Adds a feature.") {
  return Object.fromEntries(
    LANGUAGES.map((language) => [
      language,
      { contributions: { items: { "example-repo-12": text } } },
    ]),
  );
}

test("a complete contribution is accepted, with or without a fork, in every status", () => {
  validateContribution(contributionFixture());
  validateContribution({ ...contributionFixture(), fork_url: "" });
  const { fork_url: _fork, ...withoutFork } = contributionFixture();
  validateContribution(withoutFork);
  for (const status of ["open", "draft", "merged", "closed"]) {
    validateContribution({ ...contributionFixture(), status });
  }
  validateContribution({
    ...contributionFixture(),
    url: "https://gitlab.com/owner/example-repo/-/merge_requests/12",
    repository: { name: "owner/example-repo", url: "https://gitlab.com/owner/example-repo" },
  });
});

test("slug, title, number, status, date and description are checked", () => {
  for (const [change, message] of [
    [{ slug: "Bad Slug" }, /slug/],
    [{ title: " " }, /title/],
    [{ number: 0 }, /number/],
    [{ number: 1.5 }, /number/],
    [{ number: "12" }, /number/],
    [{ status: "approved" }, /status/],
    [{ date: "2026-02-30" }, /date/],
    [{ date: undefined }, /date/],
    [{ description: "Plain text" }, /locale key/],
  ]) {
    assert.throws(() => validateContribution({ ...contributionFixture(), ...change }), message);
  }
});

test("links must be HTTPS and the PR must belong to its repository and number", () => {
  const repository = contributionFixture().repository;
  for (const [change, message] of [
    [{ url: "http://github.com/owner/example-repo/pull/12" }, /HTTPS/],
    [{ url: "https://github.com/owner/other-repo/pull/12" }, /outside its repository/],
    [{ url: "https://github.com/owner/example-repo-fork/pull/12" }, /outside its repository/],
    [{ url: "https://github.com/owner/example-repo/pull/13" }, /number/],
    [{ repository: { ...repository, url: "javascript:alert(1)" } }, /repository\.url/],
    [{ repository: { ...repository, name: "" } }, /repository\.name/],
    [{ repository: undefined }, /repository/],
    [{ fork_url: "http://github.com/me/example-repo" }, /fork_url/],
  ]) {
    assert.throws(() => validateContribution({ ...contributionFixture(), ...change }), message);
  }
});

test("the icon is optional, must stay inside public/ and must exist", () => {
  const { icon: _icon, ...withoutIcon } = contributionFixture();
  validateContribution(withoutIcon);
  validateContributionAssets(withoutIcon, "public");
  validateContributionAssets(contributionFixture(), "public");
  for (const icon of [
    "images/courses/linux.svg",
    "/images/../../secret.png",
    "/images/courses/linux.txt",
    "https://example.com/icon.png",
  ]) {
    assert.throws(() => validateContribution({ ...contributionFixture(), icon }), /icon/);
  }
  assert.throws(
    () =>
      validateContributionAssets(
        { ...contributionFixture(), icon: "/images/contributions/none.png" },
        "public",
      ),
    /Missing image file/,
  );
});

test("the description must be translated in every language", () => {
  validateContributionTranslations(contributionFixture(), localeFixture());
  assert.throws(
    () => validateContributionTranslations(contributionFixture(), localeFixture(" ")),
    /Missing translation/,
  );
  const locales = localeFixture();
  delete locales.es.contributions.items["example-repo-12"];
  assert.throws(() => validateContributionTranslations(contributionFixture(), locales), /\(es\)/);
});

test("every contribution in contributions/ is valid, unique and translated", () => {
  // A missing folder means no contributions, as in the loader and in scripts/validate.mjs.
  if (!fs.existsSync("contributions")) return;
  const locales = Object.fromEntries(
    LANGUAGES.map((language) => [
      language,
      JSON.parse(fs.readFileSync(`locale/${language}.json`, "utf8")),
    ]),
  );
  const slugs = new Set();
  for (const file of fs.readdirSync("contributions").filter((name) => name.endsWith(".json"))) {
    const contribution = JSON.parse(fs.readFileSync(`contributions/${file}`, "utf8"));
    validateContribution(contribution);
    validateContributionTranslations(contribution, locales);
    validateContributionAssets(contribution, "public");
    assert.equal(slugs.has(contribution.slug), false, `Duplicate slug: ${contribution.slug}`);
    slugs.add(contribution.slug);
  }
});

test("every language translates the labels used by the section", () => {
  for (const language of LANGUAGES) {
    const copy = JSON.parse(fs.readFileSync(`locale/${language}.json`, "utf8"));
    for (const key of ["contributionsLabel", "contributionsTitle", "contributionsBody"]) {
      assert.ok(copy[key].trim(), `${language}: ${key}`);
    }
    const text = copy.contributions;
    for (const key of ["pr", "repository", "fork", "openPr"]) assert.ok(text[key].trim());
    for (const templates of [text.count, text.mergedCount]) {
      for (const form of ["one", "other"]) assert.ok(templates[form].includes("{count}"));
    }
    for (const status of ["open", "draft", "merged", "closed"]) assert.ok(text.status[status]);
  }
});
