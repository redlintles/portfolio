import fs from "node:fs";
import {
  validateCertification,
  validateCertificationTranslations,
  validateContribution,
  validateContributionAssets,
  validateContributionTranslations,
  validateCourse,
  validateCourseAssets,
  validateProject,
  validateProjectAssets,
  validateProjectTranslations,
} from "../lib/validation.mjs";

/** Walk locale objects without treating arrays as translated leaf strings. */
function shape(value, prefix = "") {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.keys(value)
    .flatMap((key) => shape(value[key], `${prefix}.${key}`))
    .sort();
}

const locales = Object.fromEntries(
  ["pt-BR", "en", "es"].map((language) => [
    language,
    JSON.parse(fs.readFileSync(`locale/${language}.json`, "utf8")),
  ]),
);
const expected = JSON.stringify(shape(locales["pt-BR"]));
for (const locale of Object.values(locales)) {
  if (JSON.stringify(shape(locale)) !== expected) throw new Error("Locale structures must match");
}
const slugs = new Set();
for (const file of fs.readdirSync("projects").filter((file) => file.endsWith(".json"))) {
  const project = JSON.parse(fs.readFileSync(`projects/${file}`, "utf8"));
  validateProject(project);
  if (slugs.has(project.slug)) throw new Error(`Duplicate slug: ${project.slug}`);
  slugs.add(project.slug);
  validateProjectTranslations(project, locales);
  validateProjectAssets(project, "public");
}
const certificationSlugs = new Set();
const certificationFiles = fs.existsSync("certifications")
  ? fs.readdirSync("certifications").filter((file) => file.endsWith(".json"))
  : [];
for (const file of certificationFiles) {
  const certification = JSON.parse(fs.readFileSync(`certifications/${file}`, "utf8"));
  validateCertification(certification);
  if (certificationSlugs.has(certification.slug)) {
    throw new Error(`Duplicate certification slug: ${certification.slug}`);
  }
  certificationSlugs.add(certification.slug);
  validateCertificationTranslations(certification, locales);
}
const courseSlugs = new Set();
const courseFiles = fs.existsSync("courses")
  ? fs.readdirSync("courses").filter((file) => file.endsWith(".json"))
  : [];
for (const file of courseFiles) {
  const course = JSON.parse(fs.readFileSync(`courses/${file}`, "utf8"));
  validateCourse(course);
  if (courseSlugs.has(course.slug)) throw new Error(`Duplicate course slug: ${course.slug}`);
  courseSlugs.add(course.slug);
  validateCourseAssets(course, "public");
}
const contributionSlugs = new Set();
const contributionFiles = fs.existsSync("contributions")
  ? fs.readdirSync("contributions").filter((file) => file.endsWith(".json"))
  : [];
for (const file of contributionFiles) {
  const contribution = JSON.parse(fs.readFileSync(`contributions/${file}`, "utf8"));
  validateContribution(contribution);
  if (contributionSlugs.has(contribution.slug)) {
    throw new Error(`Duplicate contribution slug: ${contribution.slug}`);
  }
  contributionSlugs.add(contribution.slug);
  validateContributionTranslations(contribution, locales);
  validateContributionAssets(contribution, "public");
}
console.log(
  `Validated ${slugs.size} projects, ${certificationSlugs.size} certifications, ` +
    `${courseSlugs.size} courses, ${contributionSlugs.size} contributions and ` +
    `${Object.keys(locales).length} languages.`,
);
