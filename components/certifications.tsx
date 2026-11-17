import { FiArrowUpRight } from "react-icons/fi";
import type {
  Certification,
  Dictionary,
  Language,
  PassFailResult,
  ScoreResult,
} from "@/lib/content";
import { translate } from "@/lib/content";
import { ExternalLink } from "@/components/external-link";

/** Name of one result part: translated through `label_key` or official `label` text. */
function itemLabel(copy: Dictionary, item: { label?: string; label_key?: string }): string {
  return item.label_key ? translate(copy, item.label_key) : (item.label ?? "");
}

/** Long localized date; UTC keeps the written day regardless of the build machine. */
function formatDate(date: string, language: Language): string {
  return new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** Overall points in large type, followed by the score of each part when given. */
function ScoreDetails({ result, copy }: { result: ScoreResult; copy: Dictionary }) {
  return (
    <div className="certification__result">
      <p className="certification__score">
        <span className="accessibility__only">{copy.certifications.score}: </span>
        {result.value}
        <span className="certification__score-max"> / {result.max}</span>
      </p>
      {result.items && result.items.length > 0 && (
        <dl className="certification__parts">
          {result.items.map((item) => (
            <div className="certification__part" key={itemLabel(copy, item)}>
              <dt>{itemLabel(copy, item)}</dt>
              <dd>
                {item.value}
                <span className="certification__part-max"> / {item.max}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** Approval of the whole certification, followed by the outcome of each exam when given. */
function PassFailDetails({ result, copy }: { result: PassFailResult; copy: Dictionary }) {
  const outcome = (passed: boolean) =>
    passed ? copy.certifications.passed : copy.certifications.failed;
  return (
    <div className="certification__result">
      <p className="certification__outcome">{outcome(result.passed)}</p>
      {result.items && result.items.length > 0 && (
        <dl className="certification__parts">
          {result.items.map((item) => (
            <div className="certification__part" key={itemLabel(copy, item)}>
              <dt>{itemLabel(copy, item)}</dt>
              <dd>{outcome(item.passed)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** One certification: shared frame, a result block chosen by type and an optional link. */
function CertificationCard({
  certification,
  copy,
  language,
}: {
  certification: Certification;
  copy: Dictionary;
  language: Language;
}) {
  const { name, issuer, status, date, result, verification_url } = certification;
  return (
    <article className="certification">
      <header className="certification__header">
        <div>
          <h4 className="certification__name">{name}</h4>
          <p className="certification__meta">
            {copy.certifications.issuedBy} {issuer}
            {date && (
              <>
                {" · "}
                <time dateTime={date}>{formatDate(date, language)}</time>
              </>
            )}
          </p>
        </div>
        <p className="certification__status">{copy.certifications.status[status]}</p>
      </header>
      {result.type === "score" && <ScoreDetails result={result} copy={copy} />}
      {result.type === "pass_fail" && <PassFailDetails result={result} copy={copy} />}
      {verification_url && (
        <ExternalLink
          className="button certification__verify"
          href={verification_url}
          newTabLabel={copy.newTab}
        >
          {copy.certifications.verify}
          <FiArrowUpRight aria-hidden="true" />
        </ExternalLink>
      )}
    </article>
  );
}

/** Certifications block of the education section; renders nothing while the list is empty. */
export function Certifications({
  items,
  copy,
  language,
}: {
  items: Certification[];
  copy: Dictionary;
  language: Language;
}) {
  if (items.length === 0) return null;
  return (
    <div className="certifications">
      <h3 className="certifications__title">{copy.certifications.title}</h3>
      <ul className="certifications__list">
        {items.map((certification) => (
          <li key={certification.slug}>
            <CertificationCard {...{ certification, copy, language }} />
          </li>
        ))}
      </ul>
    </div>
  );
}
