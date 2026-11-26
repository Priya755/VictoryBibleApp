"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { categories, products } from "@/lib/products";
import { ProductCard } from "@/components/product-card";
import { Icon } from "@/components/icons";

const slides = [
  {
    eyebrow: "Bibles  •  Christian Books  •  Inspiring Gifts",
    title: <>Grow Your Faith.<br />Discover His Word.</>,
    button: "Shop Now",
    theme: "hero-one",
  },
  {
    eyebrow: "A little hope for every day",
    title: <>Find Peace in<br />Every Page.</>,
    button: "Explore Books",
    theme: "hero-two",
  },
  {
    eyebrow: "Thoughtful gifts, lasting faith",
    title: <>Share His Light.<br />Give with Love.</>,
    button: "Find a Gift",
    theme: "hero-three",
  },
];

const categoryIcon: Record<string, string> = {
  bibles: "book-open",
  devotionals: "devotional-book",
  "christian-books": "christian-books",
  "kids-special": "kids-book",
  gifts: "gift",
  frames: "frame",
};

export function Storefront() {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = slides[slide];

  return (
    <main>
      <section className={`hero ${currentSlide.theme}`} aria-label="Featured collections">
        <button className="hero-arrow hero-prev" onClick={() => setSlide((slide + slides.length - 1) % slides.length)} aria-label="Previous slide"><Icon name="left" /></button>
        <div className="hero-content">
          <h1>{currentSlide.title}</h1>
          <div className="hero-rule" />
          <p>{currentSlide.eyebrow}</p>
          <Link className="primary-button" href="/shop">{currentSlide.button}<Icon name="arrow" /></Link>
        </div>
        <div className="hero-bible" aria-hidden="true"><div className="bible-pages" /><span>HOLY<br />BIBLE</span><i /></div>
        <div className="hero-cross" aria-hidden="true"><i /><b /></div>
        <button className="hero-arrow hero-next" onClick={() => setSlide((slide + 1) % slides.length)} aria-label="Next slide"><Icon name="right" /></button>
        <div className="hero-dots" aria-label={`Slide ${slide + 1} of ${slides.length}`}>
          {slides.map((item, index) => <button key={item.theme} className={index === slide ? "selected" : ""} onClick={() => setSlide(index)} aria-label={`Show slide ${index + 1}`} />)}
        </div>
      </section>

      <section className="category-strip content-width" aria-label="Shop by category">
        {categories.map((category) => (
          <Link href={`/${category.slug}`} className={`category-tile category-${category.slug}`} key={category.slug}>
            <Icon name={categoryIcon[category.slug]} />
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
