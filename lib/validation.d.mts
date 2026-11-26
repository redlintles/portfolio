/** Runtime validation shared by the application and dependency-free tests. */
export function safeImage(value: unknown): boolean;
export function safeProjectImage(value: unknown): boolean;
export function safeVideo(value: unknown): boolean;
export function validateProject(project: unknown): void;
export function validateProjectTranslations(
  project: unknown,
  locales: Record<string, unknown>,
): void;
export function validateProjectAssets(project: unknown, publicDirectory: string): void;
export function validateCertification(certification: unknown): void;
export function validateCertificationTranslations(
  certification: unknown,
  locales: Record<string, unknown>,
): void;
export function validateCourse(course: unknown): void;
export function validateCourseAssets(course: unknown, publicDirectory: string): void;
export function validateContribution(contribution: unknown): void;
export function validateContributionTranslations(
  contribution: unknown,
  locales: Record<string, unknown>,
): void;
export function validateContributionAssets(contribution: unknown, publicDirectory: string): void;
