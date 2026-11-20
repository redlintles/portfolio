import { FiArrowUpRight } from "react-icons/fi";
import type { Course, Dictionary, Language } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { ExternalLink } from "@/components/external-link";

/** Hours with the decimal separator of the page language, such as "42,5" in Portuguese. */
function formatHours(hours: number, language: Language): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(hours);
}

/** Replace `{name}` placeholders of a translated template; unknown names stay untouched. */
function fillTemplate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

/**
 * One course: colorful illustration, platform, name and duration. The overlay lists the
 * remaining details and the link to the course; on hover-capable screens it covers the card on
 * hover or keyboard focus, and on touch screens it stays visible below the name.
 */
function CourseCard({
  course,
  copy,
  language,
}: {
  course: Course;
  copy: Dictionary;
  language: Language;
}) {
  const text = copy.courses;
  const hours = fillTemplate(text.hours, { hours: formatHours(course.duration_hours, language) });
  return (
    <article className="course">
      {/* Decorative: the name below already identifies the course. */}
      <img className="course__image" src={mediaUrl(course.image)} alt="" loading="lazy" />
      <div className="course__body">
        <p className="course__platform">{course.platform}</p>
        <h4 className="course__name">{course.name}</h4>
        <p className="course__hours">{hours}</p>
      </div>
      <div className="course__overlay">
        {/* Repeats the name while the overlay hides it; screen readers already heard it. */}
        <p className="course__overlay-title" aria-hidden="true">
          {course.name}
        </p>
        <dl className="course__details">
          <div className="course__detail course__detail--wide">
            <dt>{text.instructor}</dt>
            <dd>{course.instructor}</dd>
          </div>
          <div className="course__detail">
            <dt>{text.duration}</dt>
            <dd>{hours}</dd>
          </div>
          <div className="course__detail">
            <dt>{text.language}</dt>
            <dd>{text.languages[course.language]}</dd>
          </div>
          <div className="course__detail">
            <dt>{text.platform}</dt>
            <dd>{course.platform}</dd>
          </div>
          <div className="course__detail">
            <dt>{text.statusLabel}</dt>
            <dd>{text.status[course.status]}</dd>
          </div>
        </dl>
        <ExternalLink className="button course__link" href={course.url} newTabLabel={copy.newTab}>
          {text.open}
          <FiArrowUpRight aria-hidden="true" />
        </ExternalLink>
      </div>
    </article>
  );
}

/** Courses block of the education section; renders nothing while the list is empty. */
export function Courses({
  items,
  copy,
  language,
}: {
  items: Course[];
  copy: Dictionary;
  language: Language;
}) {
  if (items.length === 0) return null;
  const totalHours = items.reduce((sum, course) => sum + course.duration_hours, 0);
  const summary = fillTemplate(copy.courses.summary, {
    count: String(items.length),
    hours: formatHours(totalHours, language),
  });
  return (
    <div className="courses">
      <div className="courses__heading">
        <h3>{copy.courses.title}</h3>
        <p className="courses__summary">{summary}</p>
      </div>
      <ul className="courses__list">
        {items.map((course) => (
          <li key={course.slug}>
            <CourseCard {...{ course, copy, language }} />
          </li>
        ))}
      </ul>
    </div>
  );
}
