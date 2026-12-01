import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Icon } from "@/components/icons";
import { getCategories, getStoreSettings } from "@/lib/catalog";
import { whatsappUrl } from "@/lib/contact";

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
          <a className="whatsapp-chat" href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat with Victory Bible Store on WhatsApp (opens in a new tab)">
            <Icon name="chat" />
            <span>WhatsApp</span>
          </a>
        </StoreProvider>
      </body>
    </html>
  );
}
