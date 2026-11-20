import ProjectsPage from "../../[language]/projects/page";
import { defaultLanguage, dictionary } from "@/lib/content";

/** Same tab title as the localized page, in the default language. */
export const metadata = { title: dictionary(defaultLanguage).nav[2] };

/** `/projects/` renders the project index in the default language. */
export default function DefaultProjects() {
  return <ProjectsPage params={Promise.resolve({ language: defaultLanguage })} />;
}
