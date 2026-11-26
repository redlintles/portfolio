import { FiArrowUpRight } from "react-icons/fi";
import type { Contribution, Dictionary, Language } from "@/lib/content";
import { translate } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { ExternalLink } from "@/components/external-link";

/**
 * Badge class of each status, written out in full so Tailwind keeps every variant in the CSS
 * (classes assembled at runtime, such as `--${status}`, are removed from the build).
 */
const STATUS_CLASS: Record<Contribution["status"], string> = {
  open: "contribution__status",
  draft: "contribution__status contribution__status--draft",
  merged: "contribution__status contribution__status--merged",
  closed: "contribution__status contribution__status--closed",
};

/**
 * Project icon, or the first letter of the repository name (`owner/repo` -> "R") when the
 * contribution has none. Decorative: the repository name is written right next to it.
 */
function ProjectIcon({ icon, repository }: { icon?: string; repository: string }) {
  if (icon) {
    return <img className="contribution__icon" src={mediaUrl(icon)} alt="" loading="lazy" />;
  }
  const name = repository.split("/").pop() ?? repository;
  return (
    <span className="contribution__icon contribution__icon--initial" aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/** Long localized date; UTC keeps the written day regardless of the build machine. */
function formatDate(date: string, language: Language): string {
  return new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** Pick the singular or plural template for `count` and fill in the number. */
function plural(
  templates: { one: string; other: string },
  count: number,
  language: Language,
): string {
  const form = new Intl.PluralRules(language).select(count) === "one" ? "one" : "other";
  return templates[form].replace("{count}", new Intl.NumberFormat(language).format(count));
}

/**
 * One pull request as a compact row: repository, number, date and status on the side; title,
 * translated description and links (PR, repository, optional fork) in the main column.
 */
function ContributionRow({
  contribution,
  copy,
  language,
}: {
  contribution: Contribution;
  copy: Dictionary;
  language: Language;
}) {
  const text = copy.contributions;
  const { title, number, url, status, date, description, repository, icon, fork_url } =
    contribution;
  return (
    <article className="contribution">
      <div className="contribution__aside">
        <div className="contribution__project">
          <ProjectIcon icon={icon} repository={repository.name} />
          <p className="contribution__repository">{repository.name}</p>
        </div>
        <p className="contribution__meta">
          <span>
            <span className="accessibility__only">{text.pr} </span>#{number}
          </span>
          {" · "}
          <time dateTime={date}>{formatDate(date, language)}</time>
        </p>
        <p className={STATUS_CLASS[status]}>{text.status[status]}</p>
      </div>
      <div className="contribution__main">
        <h3 className="contribution__title">
          <ExternalLink href={url} newTabLabel={copy.newTab}>
            {title}
          </ExternalLink>
        </h3>
        <p className="contribution__description">{translate(copy, description)}</p>
        <ul className="contribution__links">
          <li>
            <ExternalLink className="contribution__link" href={url} newTabLabel={copy.newTab}>
              {text.openPr} #{number}
              <FiArrowUpRight aria-hidden="true" />
            </ExternalLink>
          </li>
          <li>
            <ExternalLink
              className="contribution__link"
              href={repository.url}
              newTabLabel={copy.newTab}
            >
              {text.repository}
              <FiArrowUpRight aria-hidden="true" />
            </ExternalLink>
          </li>
          {fork_url && (
            <li>
              <ExternalLink
                className="contribution__link"
                href={fork_url}
                newTabLabel={copy.newTab}
              >
                {text.fork}
                <FiArrowUpRight aria-hidden="true" />
              </ExternalLink>
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}

/** Open-source section of the home page; renders nothing while the list is empty. */
export function Contributions({
  items,
  copy,
  language,
}: {
  items: Contribution[];
  copy: Dictionary;
  language: Language;
}) {
  if (items.length === 0) return null;
  const text = copy.contributions;
  const merged = items.filter((item) => item.status === "merged").length;
  return (
    <section className="section" aria-labelledby="contributions-title">
      <p className="section__eyebrow">{copy.contributionsLabel}</p>
      <div className="contributions__heading">
        <h2 id="contributions-title">{copy.contributionsTitle}</h2>
        <p className="contributions__summary">
          {plural(text.count, items.length, language)}
          {merged > 0 && ` · ${plural(text.mergedCount, merged, language)}`}
        </p>
      </div>
      <p className="section__description">{copy.contributionsBody}</p>
      <ul className="contributions__list">
        {items.map((contribution) => (
          <li key={contribution.slug}>
            <ContributionRow {...{ contribution, copy, language }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
