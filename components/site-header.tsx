"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { categories } from "@/lib/products";
import { useStore } from "@/components/store-provider";
import { Icon } from "@/components/icons";

export function SiteHeader() {
  const { itemCount } = useStore();
  const router = useRouter();
  const [search, setSearch] = useState("");

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <>
      <div className="scripture-bar">
        <p><span className="cross-mark">✝</span> “Your word is a lamp to my feet and a light to my path.” <span>— Psalm 119:105</span></p>
        <div><Link href="/about">About Us</Link><i /> <Link href="/contact">Contact Us</Link><i /> <Link href="/help">Help</Link></div>
      </div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Victory Bible Store home">
          <Image src="/logo.jpeg" alt="" width={640} height={640} priority />
          <span><strong>VICTORY</strong><small>BIBLE STORE</small></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link className="nav-active" href="/">Home</Link>
          <Link href="/shop">Shop <span>⌄</span></Link>
          <Link href="/bibles">Bibles <span>⌄</span></Link>
          <Link href="/christian-books">Christian Books <span>⌄</span></Link>
          <Link href="/kids-special">Kids’ Corner <span>⌄</span></Link>
          <Link href="/gifts">Gifts <span>⌄</span></Link>
          <Link href="/frames">Frames</Link>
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
        {categories.map((category) => <Link key={category.slug} href={`/${category.slug}`}>{category.name}</Link>)}
      </div>
    </>
  );
}
