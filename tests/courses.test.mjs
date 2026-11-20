import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateCourse, validateCourseAssets } from "../lib/validation.mjs";

/** Valid course built fresh for each case so mutations stay local. */
function courseFixture() {
  return {
    slug: "example-course",
    name: "Example Course",
    url: "https://www.udemy.com/course/example/",
    platform: "Udemy",
    instructor: "Example Instructor",
    duration_hours: 42.5,
    language: "en",
    status: "completed",
    image: "/images/courses/linux.svg",
  };
}

test("a complete course is accepted, in either status and any supported language", () => {
  validateCourse(courseFixture());
  validateCourse({ ...courseFixture(), status: "in_progress", language: "pt-BR" });
  validateCourse({ ...courseFixture(), duration_hours: 12 });
});

test("text fields must be present and not blank", () => {
  for (const key of ["name", "platform", "instructor"]) {
    assert.throws(() => validateCourse({ ...courseFixture(), [key]: " " }), /Expected text/);
    assert.throws(() => validateCourse({ ...courseFixture(), [key]: undefined }), /Expected text/);
  }
});

test("slug, link, duration, status and language are checked", () => {
  assert.throws(() => validateCourse({ ...courseFixture(), slug: "Bad Slug" }), /slug/);
  assert.throws(
    () => validateCourse({ ...courseFixture(), url: "http://udemy.com/course/x" }),
    /HTTPS/,
  );
  for (const duration_hours of [0, -3, "40", Number.NaN]) {
    assert.throws(
      () => validateCourse({ ...courseFixture(), duration_hours }),
      /positive number/,
    );
  }
  assert.throws(() => validateCourse({ ...courseFixture(), status: "done" }), /status/);
  assert.throws(() => validateCourse({ ...courseFixture(), language: "fr" }), /language/);
});

test("the image must be a local image path that stays inside public/", () => {
  for (const image of [
    "images/courses/linux.svg",
    "//example.com/x.svg",
    "/images/../../secret.svg",
    "/images/courses/linux.txt",
    "https://example.com/x.png",
  ]) {
    assert.throws(() => validateCourse({ ...courseFixture(), image }), /image/);
  }
});

test("a missing illustration file is reported", () => {
  validateCourseAssets(courseFixture(), "public");
  assert.throws(
    () => validateCourseAssets({ ...courseFixture(), image: "/images/courses/none.svg" }, "public"),
    /Missing image file/,
  );
});

test("every course in courses/ is valid, unique and has its illustration", () => {
  // A missing folder means no courses, as in the loader and in scripts/validate.mjs.
  if (!fs.existsSync("courses")) return;
  const files = fs.readdirSync("courses").filter((file) => file.endsWith(".json"));
  const slugs = new Set();
  for (const file of files) {
    const course = JSON.parse(fs.readFileSync(`courses/${file}`, "utf8"));
    validateCourse(course);
    validateCourseAssets(course, "public");
    assert.equal(slugs.has(course.slug), false, `Duplicate slug: ${course.slug}`);
    slugs.add(course.slug);
  }
});

test("every language translates the course labels used by the cards", () => {
  for (const language of ["pt-BR", "en", "es"]) {
    const { courses } = JSON.parse(fs.readFileSync(`locale/${language}.json`, "utf8"));
    for (const key of ["title", "summary", "hours", "open", "statusLabel"]) {
      assert.ok(courses[key].trim(), `${language}: courses.${key}`);
    }
    assert.ok(courses.summary.includes("{count}") && courses.summary.includes("{hours}"));
    assert.ok(courses.hours.includes("{hours}"));
    for (const status of ["completed", "in_progress"]) assert.ok(courses.status[status]);
    for (const name of ["pt-BR", "en", "es"]) assert.ok(courses.languages[name]);
  }
});
