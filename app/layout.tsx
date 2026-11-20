import type { ReactNode } from "react";
import { defaultLanguage, siteMetadata } from "@/lib/content";
import "./globals.css";

/**
 * Root metadata covers pages outside the language layouts, such as the 404 fallback. It uses
 * a plain title without a template: a template here would also wrap the language layouts'
 * titles and repeat the name on the home page.
 */
const site = siteMetadata(defaultLanguage);
export const metadata = { title: site.title.default, description: site.description };

/** Each language route supplies its own document language through its content wrapper. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
