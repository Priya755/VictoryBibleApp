"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { StoreCategory } from "@/lib/products";
import { useStore } from "@/components/store-provider";
import { Icon } from "@/components/icons";

export function SiteHeader({
  categories,
  tickerMessage,
}: {
  categories: StoreCategory[];
  tickerMessage: string;
}) {
  const { itemCount } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState("");

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <>
      <div className="announcement-bar">
        <div className="ticker-window" aria-hidden="true">
          <div className="ticker-track">
            <span className="ticker-copy">{tickerMessage}</span>
            <span className="ticker-copy ticker-copy-duplicate">{tickerMessage}</span>
          </div>
        </div>
        <span className="sr-only">Store announcement: {tickerMessage}</span>
        <div className="ticker-contact">
          <a href="tel:9704411003">Call: 9704411003</a>
          <a href="https://www.instagram.com/victory_bible_store/" target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Victory Bible Store home">
          <Image src="/logo.jpeg" alt="" width={640} height={640} priority />
          <span><strong>VICTORY</strong><small>BIBLE STORE</small></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
          <Link href="/shop" aria-current={pathname === "/shop" ? "page" : undefined}>Shop</Link>
          {categories.map((category) => <Link href={`/${category.slug}`} key={category.slug} aria-current={pathname === `/${category.slug}` ? "page" : undefined}>{category.name}</Link>)}
        </nav>
        <div className="header-actions">
          <form className="search-box" onSubmit={submitSearch}>
            <label className="sr-only" htmlFor="site-search">Search books</label>
            <input id="site-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for books..." />
            <button type="submit" aria-label="Search"><Icon name="search" /></button>
          </form>
          <Link className="icon-link account-link" href="/account" aria-label="Account"><Icon name="user" /></Link>
          <Link className="icon-link cart-link" href="/cart" aria-label={`Shopping cart, ${itemCount} items`}>
            <Icon name="cart" />{itemCount > 0 && <span className="cart-count">{itemCount}</span>}
          </Link>
        </div>
      </header>
      <div className="mobile-nav">
        {categories.map((category) => <Link key={category.slug} href={`/${category.slug}`} aria-current={pathname === `/${category.slug}` ? "page" : undefined}>{category.name}</Link>)}
      </div>
    </>
  );
}
