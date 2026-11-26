import fs from "node:fs";
import path from "node:path";
import {
  ASSET_FOLDER,
  IMAGE_EXTENSION,
  VIDEO_EXTENSION,
  isImageAssetName,
  isVideoAssetName,
} from "./assets.mjs";

/** Accept complete HTTPS URLs without embedded credentials. */
function safeHttps(value) {
  if (typeof value !== "string" || !value.startsWith("https://")) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Local assets use root-relative paths without protocol-relative or backslash syntax. */
function safeLocalAsset(value) {
  return typeof value === "string" && /^\/(?!\/)/.test(value) && !value.includes("\\");
}

/** Raster images embedded as Base64; SVG Data URLs are excluded because they can carry scripts. */
function safeDataImage(value) {
  return (
    typeof value === "string" &&
    /^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=\r\n]+$/.test(value)
  );
}

/** Permit root-relative local images, HTTPS images, and raster image Data URLs. */
export function safeImage(value) {
  return safeLocalAsset(value) || safeHttps(value) || safeDataImage(value);
}

/** Project screenshots: a file name inside `public/assets/`, an HTTPS URL or a Data URL. */
export function safeProjectImage(value) {
  return isImageAssetName(value) || safeHttps(value) || safeDataImage(value);
}

/**
 * Videos play in a native `<video>` element, so the link must be a video file: a file name
 * inside `public/assets/` or an HTTPS URL whose path ends in a playable extension.
 * Pages such as YouTube links cannot play there and are rejected.
 */
export function safeVideo(value) {
  if (isVideoAssetName(value)) return true;
  return safeHttps(value) && VIDEO_EXTENSION.test(new URL(value).pathname);
}

/** Require an asset location and a project-scoped locale key for every media entry. */
function validateMedia(items, field, slug, validLink) {
  if (!Array.isArray(items)) throw new Error(`${field} must be an array`);
  for (const [index, item] of items.entries()) {
    const location = `${field}[${index}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`${location} must contain link and description`);
    }
    if (!validLink(item.link)) throw new Error(`Invalid media link: ${location}.link`);
    validateLocaleKey(item.description, slug, `${location}.description`);
  }
}

/** Keep project content keys inside the matching translation namespace. */
function validateLocaleKey(value, slug, field) {
  const prefix = `projects.${slug}.`;
  if (
    typeof value !== "string" ||
    !value.startsWith(prefix) ||
    !value.slice(prefix.length).trim()
  ) {
    throw new Error(`Expected locale key: ${field}`);
  }
}

/** The optional story is a list of sections, each with a title and a body locale key. */
function validateStory(story, slug) {
  if (story === undefined) return;
  if (!Array.isArray(story)) throw new Error("story must be an array");
  for (const [index, section] of story.entries()) {
    const location = `story[${index}]`;
    if (!section || typeof section !== "object" || Array.isArray(section)) {
      throw new Error(`${location} must contain title and body`);
    }
    validateLocaleKey(section.title, slug, `${location}.title`);
    validateLocaleKey(section.body, slug, `${location}.body`);
  }
}

/** Fail before export when project metadata or media collections are malformed. */
export function validateProject(project) {
  if (!project || typeof project !== "object" || Array.isArray(project)) {
    throw new Error("Project must be an object");
  }
  if (typeof project.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
    throw new Error("Invalid slug");
  }
  if (!["Primary", "Secondary"].includes(project.type)) throw new Error("Invalid project type");
  for (const key of ["project_name", "description", "successes", "failures"]) {
    validateLocaleKey(project[key], project.slug, key);
  }
  if (
    !Array.isArray(project.technologies) ||
    !project.technologies.every((item) => typeof item === "string")
  )
    throw new Error("Invalid technologies");
  if ("video_link" in project) throw new Error("Replace video_link with the video_links array");
  validateMedia(project.image_links, "image_links", project.slug, safeProjectImage);
  validateMedia(project.video_links, "video_links", project.slug, safeVideo);
  if (project.illustration_link !== undefined && !safeImage(project.illustration_link)) {
    throw new Error("Invalid illustration URL");
  }
  validateStory(project.story, project.slug);
  for (const key of ["github_repo", "project_link"]) {
    const value = project[key];
    if (value !== undefined && value !== "" && !safeHttps(value)) {
      throw new Error(`Expected HTTPS URL: ${key}`);
    }
  }
  if (!project.github_repo) throw new Error("Missing GitHub repository");
}

/** Validate translated text, including every media caption, in each supported language. */
export function validateProjectTranslations(project, locales) {
  const fields = [
    ...["project_name", "description", "successes", "failures"].map((field) => ({
      key: project[field],
      allowEmpty: field === "failures",
    })),
    ...project.image_links.map((asset) => ({ key: asset.description, allowEmpty: false })),
    ...project.video_links.map((asset) => ({ key: asset.description, allowEmpty: false })),
    ...(project.story ?? []).flatMap((section) => [
      { key: section.title, allowEmpty: false },
      { key: section.body, allowEmpty: false },
    ]),
  ];
  for (const [language, copy] of Object.entries(locales)) {
    for (const { key, allowEmpty } of fields) {
      let value = copy;
      for (const part of key.split(".")) {
        value =
          value && typeof value === "object" && Object.hasOwn(value, part)
            ? value[part]
            : undefined;
      }
      if (typeof value !== "string" || (!allowEmpty && !value.trim())) {
        throw new Error(`Missing translation (${language}): ${key}`);
      }
    }
  }
}

/** Fail when an image or video file name has no matching file in `public/assets/`. */
export function validateProjectAssets(project, publicDirectory) {
  const entries = [
    ...project.image_links.map((item, index) => ({ item, field: `image_links[${index}]` })),
    ...project.video_links.map((item, index) => ({ item, field: `video_links[${index}]` })),
  ];
  for (const { item, field } of entries) {
    if (item.link.startsWith("https://") || item.link.startsWith("data:")) continue;
    const file = path.join(publicDirectory, ASSET_FOLDER, item.link);
    if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      throw new Error(`Missing asset file: ${field}.link -> public/${ASSET_FOLDER}/${item.link}`);
    }
  }
}

/** Lifecycle of a certification; only obtained ones carry a result. */
const CERTIFICATION_STATUSES = ["obtained", "in_progress", "planned"];
/** Ways an exam reports its outcome; add a type here and in the card to support another. */
const RESULT_TYPES = ["score", "pass_fail", "none"];

/** Accept real calendar dates written as YYYY-MM-DD. */
function isIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** A score needs a positive maximum and a value between zero and that maximum. */
function validateScore(item, field) {
  if (typeof item.max !== "number" || !Number.isFinite(item.max) || item.max <= 0) {
    throw new Error(`Expected positive number: ${field}.max`);
  }
  if (
    typeof item.value !== "number" ||
    !Number.isFinite(item.value) ||
    item.value < 0 ||
    item.value > item.max
  ) {
    throw new Error(`Expected number between 0 and max: ${field}.value`);
  }
}

/**
 * Each breakdown item names its part with exactly one of `label_key` (translated text under
 * `certifications.items.`) or `label` (official name kept as is, such as an exam code).
 */
function validateResultItem(item, field, type) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    throw new Error(`${field} must be an object`);
  }
  const hasKey = item.label_key !== undefined;
  const hasLabel = item.label !== undefined;
  if (hasKey === hasLabel) throw new Error(`${field} needs exactly one of label or label_key`);
  if (hasLabel && (typeof item.label !== "string" || !item.label.trim())) {
    throw new Error(`Expected text: ${field}.label`);
  }
  if (
    hasKey &&
    (typeof item.label_key !== "string" ||
      !/^certifications\.items\.[A-Za-z0-9_]+$/.test(item.label_key))
  ) {
    throw new Error(`Expected locale key under certifications.items: ${field}.label_key`);
  }
  if (type === "score") validateScore(item, field);
  if (type === "pass_fail" && typeof item.passed !== "boolean") {
    throw new Error(`Expected boolean: ${field}.passed`);
  }
}

/** Fail before export when a certification file is malformed or contradicts its status. */
export function validateCertification(certification) {
  if (!certification || typeof certification !== "object" || Array.isArray(certification)) {
    throw new Error("Certification must be an object");
  }
  const { slug, result } = certification;
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Invalid certification slug");
  }
  for (const key of ["name", "issuer"]) {
    if (typeof certification[key] !== "string" || !certification[key].trim()) {
      throw new Error(`Expected text: ${slug}.${key}`);
    }
  }
  if (!CERTIFICATION_STATUSES.includes(certification.status)) {
    throw new Error(`Invalid status: ${slug}.status`);
  }
  if (certification.date !== undefined && !isIsoDate(certification.date)) {
    throw new Error(`Expected YYYY-MM-DD date: ${slug}.date`);
  }
  if (certification.status === "obtained" && certification.date === undefined) {
    throw new Error(`Obtained certifications need a date: ${slug}.date`);
  }
  const url = certification.verification_url;
  if (url !== undefined && url !== "" && !safeHttps(url)) {
    throw new Error(`Expected HTTPS URL: ${slug}.verification_url`);
  }
  if (!result || typeof result !== "object" || !RESULT_TYPES.includes(result.type)) {
    throw new Error(`Invalid result type: ${slug}.result.type`);
  }
  if ((certification.status === "obtained") === (result.type === "none")) {
    throw new Error(`Only obtained certifications carry a result: ${slug}.result`);
  }
  if (result.type === "score") validateScore(result, `${slug}.result`);
  if (result.type === "pass_fail" && typeof result.passed !== "boolean") {
    throw new Error(`Expected boolean: ${slug}.result.passed`);
  }
  if (result.type === "none") {
    if (result.items !== undefined) throw new Error(`Unexpected items: ${slug}.result.items`);
    return;
  }
  if (result.items === undefined) return;
  if (!Array.isArray(result.items)) throw new Error(`Expected array: ${slug}.result.items`);
  for (const [index, item] of result.items.entries()) {
    validateResultItem(item, `${slug}.result.items[${index}]`, result.type);
  }
}

/** Every `label_key` used by a certification must resolve to text in each language. */
export function validateCertificationTranslations(certification, locales) {
  const keys = (certification.result.items ?? [])
    .map((item) => item.label_key)
    .filter((key) => key !== undefined);
  for (const [language, copy] of Object.entries(locales)) {
    for (const key of keys) {
      let value = copy;
      for (const part of key.split(".")) {
        value =
          value && typeof value === "object" && Object.hasOwn(value, part)
            ? value[part]
            : undefined;
      }
      if (typeof value !== "string" || !value.trim()) {
        throw new Error(`Missing translation (${language}): ${key}`);
      }
    }
  }
}

/** Progress of a course; the card shows the translated name of each status. */
const COURSE_STATUSES = ["completed", "in_progress"];
/** Languages a course can be taught in; each has a translated name under `courses.languages`. */
const COURSE_LANGUAGES = ["pt-BR", "en", "es"];

/**
 * Course illustrations and contribution icons are root-relative image paths inside `public/`, such as
 * `/images/courses/linux.svg`. `..` segments are rejected so the path stays inside `public/`.
 */
function safeCourseImage(value) {
  return safeLocalAsset(value) && IMAGE_EXTENSION.test(value) && !value.split("/").includes("..");
}

/** Fail before export when a course file is malformed. */
export function validateCourse(course) {
  if (!course || typeof course !== "object" || Array.isArray(course)) {
    throw new Error("Course must be an object");
  }
  const { slug } = course;
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Invalid course slug");
  }
  for (const key of ["name", "platform", "instructor"]) {
    if (typeof course[key] !== "string" || !course[key].trim()) {
      throw new Error(`Expected text: ${slug}.${key}`);
    }
  }
  if (!safeHttps(course.url)) throw new Error(`Expected HTTPS URL: ${slug}.url`);
  const hours = course.duration_hours;
  if (typeof hours !== "number" || !Number.isFinite(hours) || hours <= 0) {
    throw new Error(`Expected positive number: ${slug}.duration_hours`);
  }
  if (!COURSE_STATUSES.includes(course.status)) throw new Error(`Invalid status: ${slug}.status`);
  if (!COURSE_LANGUAGES.includes(course.language)) {
    throw new Error(`Invalid language: ${slug}.language`);
  }
  if (!safeCourseImage(course.image)) {
    throw new Error(`Expected image path inside public/: ${slug}.image`);
  }
}

/** Fail when a course illustration has no matching file in `public/`. */
export function validateCourseAssets(course, publicDirectory) {
  const file = path.join(publicDirectory, course.image);
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Missing image file: ${course.slug}.image -> public${course.image}`);
  }
}

/** Situation of a pull request; the row shows the translated name of each status. */
const CONTRIBUTION_STATUSES = ["open", "draft", "merged", "closed"];

/** Resolve a dotted locale key to its text, or undefined when any part is missing. */
function localeText(copy, key) {
  let value = copy;
  for (const part of key.split(".")) {
    value =
      value && typeof value === "object" && Object.hasOwn(value, part) ? value[part] : undefined;
  }
  return typeof value === "string" ? value : undefined;
}

/** Fail before export when a contribution file is malformed. */
export function validateContribution(contribution) {
  if (!contribution || typeof contribution !== "object" || Array.isArray(contribution)) {
    throw new Error("Contribution must be an object");
  }
  const { slug, number, repository } = contribution;
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Invalid contribution slug");
  }
  if (typeof contribution.title !== "string" || !contribution.title.trim()) {
    throw new Error(`Expected text: ${slug}.title`);
  }
  if (!Number.isInteger(number) || number <= 0) {
    throw new Error(`Expected positive integer: ${slug}.number`);
  }
  if (!CONTRIBUTION_STATUSES.includes(contribution.status)) {
    throw new Error(`Invalid status: ${slug}.status`);
  }
  if (!isIsoDate(contribution.date)) throw new Error(`Expected YYYY-MM-DD date: ${slug}.date`);
  if (
    typeof contribution.description !== "string" ||
    !contribution.description.startsWith("contributions.items.")
  ) {
    throw new Error(`Expected locale key under contributions.items: ${slug}.description`);
  }
  if (!repository || typeof repository !== "object" || Array.isArray(repository)) {
    throw new Error(`Expected object: ${slug}.repository`);
  }
  if (typeof repository.name !== "string" || !repository.name.trim()) {
    throw new Error(`Expected text: ${slug}.repository.name`);
  }
  if (!safeHttps(repository.url)) throw new Error(`Expected HTTPS URL: ${slug}.repository.url`);
  if (!safeHttps(contribution.url)) throw new Error(`Expected HTTPS URL: ${slug}.url`);
  // The PR must live inside its repository and end with its own number, such as
  // https://github.com/owner/repo/pull/12 or https://gitlab.com/owner/repo/-/merge_requests/12.
  const repositoryPrefix = `${repository.url.replace(/\/+$/, "")}/`;
  if (!contribution.url.startsWith(repositoryPrefix)) {
    throw new Error(`Pull request outside its repository: ${slug}.url`);
  }
  if (!new URL(contribution.url).pathname.replace(/\/+$/, "").endsWith(`/${number}`)) {
    throw new Error(`Pull request link does not end with its number: ${slug}.url`);
  }
  if (contribution.icon !== undefined && !safeCourseImage(contribution.icon)) {
    throw new Error(`Expected image path inside public/: ${slug}.icon`);
  }
  const fork = contribution.fork_url;
  if (fork !== undefined && fork !== "" && !safeHttps(fork)) {
    throw new Error(`Expected HTTPS URL: ${slug}.fork_url`);
  }
}

/** The description of a contribution must resolve to text in each language. */
export function validateContributionTranslations(contribution, locales) {
  for (const [language, copy] of Object.entries(locales)) {
    if (!localeText(copy, contribution.description)?.trim()) {
      throw new Error(`Missing translation (${language}): ${contribution.description}`);
    }
  }
}

/** Fail when a contribution icon has no matching file in `public/`. */
export function validateContributionAssets(contribution, publicDirectory) {
  if (contribution.icon === undefined) return;
  const file = path.join(publicDirectory, contribution.icon);
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Missing image file: ${contribution.slug}.icon -> public${contribution.icon}`);
  }
}
