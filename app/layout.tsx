import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCategories, getStoreSettings } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Victory Bible Store | Books. Faith. Hope.",
  description: "Discover Bibles, devotionals, Christian books, kids' stories, picture frames, and thoughtful gifts at Victory Bible Store.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [categories, storeSettings] = await Promise.all([
    getCategories(),
    getStoreSettings(),
  ]);
  const navigationCategories = categories.map(({ slug, name, icon }) => ({ slug, name, icon }));

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <StoreProvider>
          <SiteHeader categories={navigationCategories} tickerMessage={storeSettings.tickerMessage} />
          {children}
          <SiteFooter categories={navigationCategories} />
        </StoreProvider>
      </body>
    </html>
  );
}
