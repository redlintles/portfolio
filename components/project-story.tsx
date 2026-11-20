import type { Dictionary, Project } from "@/lib/content";
import { translate } from "@/lib/content";

/**
 * Long-form story of a project on its detail page: one titled section per entry of the
 * project's `story` list. A blank line in the translated body starts a new paragraph.
 * Rendered on the server; projects without a story render nothing.
 */
export function ProjectStory({ project, copy }: { project: Project; copy: Dictionary }) {
  if (!project.story?.length) return null;
  return (
    <section className="story" aria-labelledby="project-story">
      <h2 className="story__title" id="project-story">
        {copy.story}
      </h2>
      {project.story.map((section) => (
        <section className="story__section" key={section.title}>
          <h3 className="story__heading">{translate(copy, section.title)}</h3>
          {translate(copy, section.body)
            .split("\n\n")
            .map((paragraph, index) => (
              <p className="story__paragraph" key={index}>
                {paragraph}
              </p>
            ))}
        </section>
      ))}
    </section>
  );
}
