import About from "../../[language]/about/page";
import { defaultLanguage, dictionary } from "@/lib/content";

/** Same tab title as the localized page, in the default language. */
export const metadata = { title: dictionary(defaultLanguage).nav[1] };

/** `/about/` renders the about page in the default language. */
export default function DefaultAbout() {
  return <About params={Promise.resolve({ language: defaultLanguage })} />;
}
