import Contact from "../../[language]/contact/page";
import { defaultLanguage, dictionary } from "@/lib/content";

/** Same tab title as the localized page, in the default language. */
export const metadata = { title: dictionary(defaultLanguage).nav[3] };

/** `/contact/` renders the contact page in the default language. */
export default function DefaultContact() {
  return <Contact params={Promise.resolve({ language: defaultLanguage })} />;
}
