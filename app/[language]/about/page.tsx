import { notFound } from "next/navigation";
import { dictionary, isLanguage } from "@/lib/content";

/** Tab title "<page> · João Paulo", using the page's navigation label. */
export async function generateMetadata({ params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  if (!isLanguage(language)) notFound();
  return { title: dictionary(language).nav[1] };
}

/** Render the localized biography. */
export default async function About({ params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  if (!isLanguage(language)) notFound();
  const copy = dictionary(language);
  return (
    <article className="page">
      <p className="section__eyebrow">{copy.nav[1]}</p>
      <h1>{copy.aboutTitle}</h1>
      <p className="page__intro">{copy.aboutIntro}</p>
      <div className="biography">
        {copy.aboutParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
