import Link from "next/link";

const pageCopy: Record<string, { title: string; description: string }> = {
  about: {
    title: "Books. Faith. Hope.",
    description: "Victory Bible Store is a place to discover Bibles, Christian books, devotionals, children's stories, and thoughtful gifts for every season of faith.",
  },
  contact: {
    title: "Contact Us",
    description: "Our customer support contact details will be added here before the store launches.",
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
  account: {
    title: "Your Account",
    description: "Account sign-in and order tracking will be available once secure Auth.js authentication is configured.",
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
        <Link className="primary-button" href="/">Back to Home <span>→</span></Link>
      </section>
    </main>
  );
}
