import fs from "node:fs";
import path from "node:path";
import pt from "@/locale/pt-BR.json";
import en from "@/locale/en.json";
import es from "@/locale/es.json";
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
} from "./validation.mjs";

/** Supported languages are exported statically, without a translation service. */
export const languages = ["pt-BR", "en", "es"] as const;
export type Language = (typeof languages)[number];
/** Language served by addresses without a language prefix, such as `/` or `/projects/`. */
export const defaultLanguage: Language = "pt-BR";
export type Dictionary = typeof pt;
/** Asset location and localized caption shared by images and videos. */
export type ProjectMedia = {
  /** Images: file name in `public/assets/`, HTTPS URL or Data URL. Videos: path or HTTPS URL. */
  link: string;
  description: string;
};

/** One titled part of a project's long-form story; both fields are locale keys. */
export type ProjectStorySection = {
  title: string;
  /** Paragraphs are separated by a blank line (`\n\n`) in the translated text. */
  body: string;
};

/** Project metadata loaded from the projects directory. */
export type Project = {
  slug: string;
  type: "Primary" | "Secondary";
  project_name: string;
  description: string;
  technologies: string[];
  image_links: ProjectMedia[];
  /** Fallback artwork for projects without screenshots. */
  illustration_link?: string;
  video_links: ProjectMedia[];
  github_repo: string;
  successes: string;
  project_link?: string;
  failures: string;
  /** Optional long-form story shown below the outcomes on the detail page. */
  story?: ProjectStorySection[];
};

/** Reject unknown language segments instead of falling back silently. */
export function isLanguage(value: string): value is Language {
  return languages.some((language) => language === value);
}

/** Return a complete local dictionary with matching structure in each language. */
export function dictionary(language: Language): Dictionary {
  return { "pt-BR": pt, en, es }[language];
}

/**
 * Browser tab title and description shared by every page of one language. The home page uses
 * the default ("João Paulo · Software Developer"); inner pages set their own title, which the
 * template completes as "Projects · João Paulo".
 */
export function siteMetadata(language: Language) {
  const { meta, heroBody } = dictionary(language);
  return {
    title: { default: `${meta.name} · ${meta.role}`, template: `%s · ${meta.name}` },
    description: heroBody,
  };
}

/** Translated project name used as the title of its detail page; undefined for unknown slugs. */
export function projectTitle(language: Language, slug: string): string | undefined {
  const project = projects().find((item) => item.slug === slug);
  return project && translate(dictionary(language), project.project_name);
}

/** Resolve a locale key; plain content is intentionally disallowed by validation. */
export function translate(copy: Dictionary, key: string): string {
  let current: unknown = copy;
  for (const part of key.split(".")) {
    if (!current || typeof current !== "object") throw new Error(`Invalid locale key: ${key}`);
    current = (current as Record<string, unknown>)[part];
  }
  if (typeof current !== "string") throw new Error(`Missing translation: ${key}`);
  return current;
}

/** Read and validate each project at build time; filenames define no public routes. */
export function projects(): Project[] {
  const directory = path.join(process.cwd(), "projects");
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => {
      const project: unknown = JSON.parse(fs.readFileSync(path.join(directory, file), "utf8"));
      validateProject(project);
      validateProjectTranslations(project, { "pt-BR": pt, en, es });
      validateProjectAssets(project, path.join(process.cwd(), "public"));
      return project as Project;
    });
}

/** One part of a result, named by a locale key or by an official name kept as is. */
type ResultLabel = { label_key: string; label?: never } | { label: string; label_key?: never };
/** Numeric part of a score, such as Listening 460 of 495. */
export type ScoreItem = ResultLabel & { value: number; max: number };
/** Approved or not, such as one exam of a two-exam certification. */
export type PassFailItem = ResultLabel & { passed: boolean };

/** Exams graded with points: overall value and optional per-part scores. */
export type ScoreResult = { type: "score"; value: number; max: number; items?: ScoreItem[] };
/** Exams that only report approval, optionally per exam. */
export type PassFailResult = { type: "pass_fail"; passed: boolean; items?: PassFailItem[] };
/** Planned or ongoing certifications have no result yet. */
export type NoResult = { type: "none" };

/** Certification metadata loaded from the certifications directory. */
export type Certification = {
  slug: string;
  /** Official name, shown as is in every language. */
  name: string;
  issuer: string;
  status: "obtained" | "in_progress" | "planned";
  /** Exam date as YYYY-MM-DD; required for obtained certifications. */
  date?: string;
  /** The `type` field decides which fields exist and how the card displays them. */
  result: ScoreResult | PassFailResult | NoResult;
  /** Public page where third parties can confirm the result; empty hides the button. */
  verification_url?: string;
};

/** Read and validate each certification at build time; a missing directory means none. */
export function certifications(): Certification[] {
  const directory = path.join(process.cwd(), "certifications");
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => {
      const certification: unknown = JSON.parse(
        fs.readFileSync(path.join(directory, file), "utf8"),
      );
      validateCertification(certification);
      validateCertificationTranslations(certification, { "pt-BR": pt, en, es });
      return certification as Certification;
    });
}

/** Course metadata loaded from the courses directory. */
export type Course = {
  slug: string;
  /** Official course name, shown as is in every language. */
  name: string;
  /** HTTPS page of the course, opened by the "View course" button. */
  url: string;
  platform: string;
  instructor: string;
  /** Total length in hours; decimals such as 42.5 are allowed. */
  duration_hours: number;
  /** Language the course is taught in; its name is translated in the card. */
  language: Language;
  status: "completed" | "in_progress";
  /** Root-relative image inside `public/`, such as `/images/courses/linux.svg`. */
  image: string;
};

/**
 * Read and validate each course at build time; a missing directory means none.
 * Longer courses come first, and equal durations fall back to alphabetical order.
 */
export function courses(): Course[] {
  const directory = path.join(process.cwd(), "courses");
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const course: unknown = JSON.parse(fs.readFileSync(path.join(directory, file), "utf8"));
      validateCourse(course);
      validateCourseAssets(course, path.join(process.cwd(), "public"));
      return course as Course;
    })
    .sort((a, b) => b.duration_hours - a.duration_hours || a.name.localeCompare(b.name));
}

/** Repository that received a contribution. */
export type ContributionRepository = {
  /** Display name, usually `owner/repo`. */
  name: string;
  url: string;
};

/** Pull request sent to a third-party open-source project. */
export type Contribution = {
  slug: string;
  /** PR title exactly as written in the repository, shown as is in every language. */
  title: string;
  number: number;
  /** HTTPS page of the pull request, inside `repository.url` and ending with `number`. */
  url: string;
  status: "open" | "draft" | "merged" | "closed";
  /** Date the pull request was opened, as YYYY-MM-DD. */
  date: string;
  /** Locale key under `contributions.items.` describing what the PR adds. */
  description: string;
  repository: ContributionRepository;
  /**
   * Root-relative image inside `public/` identifying the project, such as
   * `/images/contributions/gns3.png`; missing shows the repository initial instead.
   */
  icon?: string;
  /** Fork the PR was sent from; empty or missing hides the link. */
  fork_url?: string;
};

/**
 * Read and validate each contribution at build time; a missing directory means none.
 * Newest pull requests come first, and equal dates fall back to the higher number.
 */
export function contributions(): Contribution[] {
  const directory = path.join(process.cwd(), "contributions");
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const contribution: unknown = JSON.parse(fs.readFileSync(path.join(directory, file), "utf8"));
      validateContribution(contribution);
      validateContributionTranslations(contribution, { "pt-BR": pt, en, es });
      validateContributionAssets(contribution, path.join(process.cwd(), "public"));
      return contribution as Contribution;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number);
}
