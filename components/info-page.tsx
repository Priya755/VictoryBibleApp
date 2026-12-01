import Link from "next/link";
import { whatsappUrl } from "@/lib/contact";

const storeAddress = "3rd Floor, Ideal Square Building, above Westside Clothing, Rajiv gandhi Nagar, Gachibowli, Hyderabad, Telangana 500032";

const pageCopy: Record<string, { title: string; description: string }> = {
  about: {
    title: "Books. Faith. Hope.",
    description: "Victory Bible Store is a place to discover Bibles, Christian books, devotionals, children's stories, and thoughtful gifts for every season of faith.",
  },
  contact: {
    title: "Contact Us",
    description: "Have a question? Get in touch with us on WhatsApp.",
  },
  help: {
    title: "How can we help?",
    description: "For this preview, shopping and checkout are demonstrations. Order support and delivery information will be available when the store backend is connected.",
  },
  privacy: {
    title: "Privacy Policy",
    description: "The store's privacy policy will be published before collecting customer information.",
  },
  terms: {
    title: "Terms & Conditions",
    description: "Store terms and conditions will be published before accepting orders.",
  },
  returns: {
    title: "Returns & Refunds",
    description: "Return, replacement, and refund details will be published before the store launches.",
  },
  subscribe: {
    title: "Stay Connected",
    description: "Newsletter sign-ups are not stored in this preview. Email subscriptions will be enabled when the Resend integration is configured.",
  },
};

export function InfoPage({ slug }: { slug: string }) {
  const page = pageCopy[slug];
  if (!page) return null;

  return (
    <main className="page-shell">
      <section className="info-card">
        <p className="info-eyebrow">VICTORY BIBLE STORE</p>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
        {slug === "about" && (
          <div className="store-contact">
            <h2>Visit us</h2>
            <address>{storeAddress}</address>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(storeAddress)}`} target="_blank" rel="noopener noreferrer">
              Get directions on Google Maps <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        )}
        {slug === "contact" && (
          <div className="store-contact">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Chat with us on WhatsApp <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        )}
        <Link className="primary-button" href="/">Back to Home <span>→</span></Link>
      </section>
    </main>
  );
}
