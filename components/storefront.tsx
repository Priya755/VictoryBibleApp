"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Product, StoreCategory } from "@/lib/products";
import type { HomeBanner } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { Icon } from "@/components/icons";

export function Storefront({
  categories,
  products,
  banners,
}: {
  categories: StoreCategory[];
  products: Product[];
  banners: HomeBanner[];
}) {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (banners.length < 2) return;
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % banners.length), 6500);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) throw new Error("Add at least one active banner in the admin screen");
  const currentSlide = banners[slide % banners.length];

  return (
    <main>
      <section className={`hero ${currentSlide.theme}`} aria-label="Featured collections">
        {currentSlide.imageUrl && <Image className="hero-image" src={currentSlide.imageUrl} alt="" fill unoptimized />}
        <button className="hero-arrow hero-prev" onClick={() => setSlide((slide + banners.length - 1) % banners.length)} aria-label="Previous slide"><Icon name="left" /></button>
        <div className="hero-content">
          <h1>{currentSlide.title.split("\n").map((line, index) => <span key={index}>{index > 0 && <br />}{line}</span>)}</h1>
          <div className="hero-rule" />
          <p>{currentSlide.eyebrow}</p>
          <Link className="primary-button" href={currentSlide.targetUrl}>{currentSlide.buttonLabel}<Icon name="arrow" /></Link>
        </div>
        <div className="hero-bible-art" aria-hidden="true">
          <Image
            src="/hero-bible-realistic.png"
            alt=""
            fill
            unoptimized
            sizes="(max-width: 760px) 80vw, 65vw"
          />
        </div>
        <button className="hero-arrow hero-next" onClick={() => setSlide((slide + 1) % banners.length)} aria-label="Next slide"><Icon name="right" /></button>
        <div className="hero-dots" aria-label={`Slide ${slide + 1} of ${banners.length}`}>
          {banners.map((item, index) => <button key={item.id} className={index === slide ? "selected" : ""} onClick={() => setSlide(index)} aria-label={`Show slide ${index + 1}`} />)}
        </div>
      </section>

      <section className="category-strip content-width" aria-label="Shop by category">
        {categories.map((category) => (
          <Link href={`/${category.slug}`} className={`category-tile category-${category.slug}`} key={category.slug}>
            <Icon name={category.icon} />
            <span>{category.name}</span>
          </Link>
        ))}
      </section>

      <section className="sellers-section content-width">
        <div className="section-heading">
          <h2>Best Sellers</h2>
          <Link href="/shop">View All <Icon name="arrow" /></Link>
        </div>
        <div className="product-grid">
          {products.filter((product) => product.featured).slice(0, 5).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="verse-banner">
        <div className="verse-text">
          <p>“For I know the plans I have for you,<br />declares the Lord, ‘plans to give you <strong>hope<br className="desktop-break" /> and a future.</strong>’” <em>— Jeremiah 29:11</em></p>
        </div>
        <div className="banner-cross" aria-hidden="true"><i /><b /></div>
        <Link className="outline-button" href="/christian-books">Explore Our Collection <Icon name="arrow" /></Link>
      </section>

      <section className="service-strip content-width">
        <div><Icon name="truck" /><span>Fast &amp; Reliable<br />Delivery</span></div>
        <div><Icon name="shield" /><span>Secure<br />Payments</span></div>
        <div><Icon name="heart" /><span>Faith-Centered<br />Collection</span></div>
        <div><Icon name="headset" /><span>Dedicated Support</span></div>
      </section>
    </main>
  );
}
