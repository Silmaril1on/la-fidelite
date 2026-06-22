export const pageSupportData = {
  terms: {
    eyebrow: "Legal",
    title: "Terms & Conditions",
    intro:
      "These terms keep the La Fidelite shopping experience clear, secure, and fair for every customer.",
    sections: [
      {
        title: "Using La Fidelite",
        body: "By browsing, creating an account, placing an order, or reviewing a hat, you agree to use La Fidelite honestly and only for lawful personal or business purposes.",
      },
      {
        title: "Orders & Availability",
        body: "Product availability, pricing, colors, and delivery estimates can change. If an item becomes unavailable after checkout, we will contact you with the available options before moving forward.",
      },
      {
        title: "Customer Content",
        body: "Reviews, images, and messages you submit should be accurate, respectful, and your own. We may remove content that is abusive, misleading, unlawful, or unrelated to the product experience.",
      },
      {
        title: "Service Changes",
        body: "We may improve, pause, or update parts of the site as the collection and customer experience evolve.",
      },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro:
      "We collect only the information needed to run your account, process orders, improve support, and keep the site reliable.",
    sections: [
      {
        title: "Information We Use",
        body: "Account details, contact information, delivery information, support messages, reviews, and basic device or region signals may be used to provide the service.",
      },
      {
        title: "How We Use It",
        body: "Your information helps us authenticate your account, handle orders, respond to support messages, prevent abuse, and improve La Fidelite.",
      },
      {
        title: "How We Protect It",
        body: "We use access controls, trusted infrastructure, and limited internal access so customer information is handled carefully.",
      },
      {
        title: "Your Choices",
        body: "You can update your profile, contact us about your data, or request help with privacy-related account questions at any time.",
      },
    ],
  },
  cookies: {
    eyebrow: "Legal",
    title: "Cookie Policy",
    intro:
      "Cookies and local storage help La Fidelite remember useful preferences and keep account sessions working smoothly.",
    sections: [
      {
        title: "Essential Cookies",
        body: "Some cookies are required for authentication, security, cart behavior, and core site functionality.",
      },
      {
        title: "Preference Storage",
        body: "We may store locale, region, city, or interface preferences locally in your browser to make repeat visits feel faster and more personal.",
      },
      {
        title: "Managing Cookies",
        body: "You can manage cookies in your browser settings. Blocking essential cookies may affect sign in, checkout, or saved preferences.",
      },
    ],
  },
  faq: {
    eyebrow: "Support",
    title: "FAQ",
    intro:
      "Quick answers for common La Fidelite questions about accounts, orders, reviews, and support.",
    sections: [
      {
        title: "Do I need an account to shop?",
        body: "You can browse without an account, but account features make it easier to manage favorites, cart items, reviews, and support requests.",
      },
      {
        title: "Can I review the same hat more than once?",
        body: "Each signed-in customer can leave one review per hat. This keeps ratings clean and useful for other shoppers.",
      },
      {
        title: "How do I contact support?",
        body: "Use the Contact Us link in the footer. Signed-in users can send a message directly; guests can include an email address for replies.",
      },
      {
        title: "Where can I send product feedback?",
        body: "Use Send Feedback in the footer. Feedback messages can include a star rating so the team can understand the experience quickly.",
      },
    ],
  },
  about: {
    eyebrow: "La Fidelite",
    title: "About Us",
    intro:
      "La Fidelite is a focused hat experience built around character, craft, and a quieter kind of confidence.",
    sections: [
      {
        title: "What We Make",
        body: "We present hats as objects with personality: texture, fit, proportion, and detail matter as much as the first impression.",
      },
      {
        title: "How We Think",
        body: "The site is designed to make discovery, comparison, and feedback feel calm and direct, without losing the richness of the product.",
      },
      {
        title: "Why Feedback Matters",
        body: "Customer reviews, support messages, and ratings help shape the collection and improve the everyday shopping flow.",
      },
    ],
  },
};

export const getSupportPageData = (key) => pageSupportData[key] || null;
