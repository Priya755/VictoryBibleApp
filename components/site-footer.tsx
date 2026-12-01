import Link from "next/link";
import Image from "next/image";
import type { StoreCategory } from "@/lib/products";

export function SiteFooter({ categories }: { categories: StoreCategory[] }) {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link className="footer-brand" href="/">
          <Image src="/logo.jpeg" alt="" width={640} height={640} />
          <span><strong>VICTORY</strong><small>BIBLE STORE</small><em>Books. Faith. Hope.</em></span>
        </Link>
        <div className="footer-column"><h3>Quick Links</h3><Link href="/">Home</Link><Link href="/shop">Shop</Link><Link href="/about">About Us</Link><Link href="/contact">Contact Us</Link><Link href="/admin">Admin</Link></div>
        <div className="footer-column"><h3>Categories</h3>{categories.map((category) => <Link key={category.slug} href={`/${category.slug}`}>{category.name}</Link>)}</div>
        <div className="footer-subscribe"><h3>Stay Connected</h3><p>Subscribe to get updates and inspirational messages.</p><form action="/subscribe"><input type="email" name="email" placeholder="Your email address" aria-label="Your email address" required /><button type="submit">Subscribe</button></form></div>
        <div className="social-links" aria-label="Social media"><a href="https://www.facebook.com/" aria-label="Facebook">f</a><a href="https://www.instagram.com/" aria-label="Instagram">◎</a><a href="https://www.youtube.com/" aria-label="YouTube">▶</a></div>
      </div>
      <div className="footer-bottom"><span>© 2025 Victory Bible Store. All rights reserved.</span><div><Link href="/privacy">Privacy Policy</Link><i /><Link href="/terms">Terms &amp; Conditions</Link><i /><Link href="/returns">Returns &amp; Refunds</Link></div></div>
    </footer>
  );
}
