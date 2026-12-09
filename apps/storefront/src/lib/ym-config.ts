export type YmNavLink = {
  label: string
  href: string
  description?: string
}

export type YmEditorialFeature = {
  id: string
  eyebrow: string
  title: string
  subtitle: string
  ctaLabel: string
  ctaHref: string
  aspectLabel: string
  imageSlotNote: string
}

export const ymStoreConfig = {
  brand: {
    name: "Y&M Store",
    wordmark: "Y&M STORE",
    tagline: "Clothing & Jewellery",
    placeholderNotice:
      "Placeholder copy & studio visual frames — prepared for upcoming Y&M Store photography and India/INR catalogue.",
  },
  palette: {
    background: "#FFFFFF",
    foreground: "#111111",
    navy: "#112B46",
    slate: "#3F4F60",
    surface: "#DCD3CA",
    border: "#E6E2DC",
    mutedInk: "#4A4D52",
  },
  header: {
    primaryLinks: [
      { label: "Shop", href: "/store" },
      { label: "Clothing", href: "/categories/clothing" },
      { label: "Jewellery", href: "/categories/jewellery" },
    ] satisfies YmNavLink[],
    utilityLinks: [
      { label: "Our Story", href: "/#editorial-story" },
      { label: "Support", href: "/contact" },
    ] satisfies YmNavLink[],
  },
  homepage: {
    hero: {
      eyebrow: "Y&M Store • Clothing & Jewellery",
      headline: "Quietly Tailored Essentials & Heirloom Pieces",
      description:
        "Refined silhouettes in breathable cloth paired with sculptural everyday jewellery. Curated editorial frames below hold space for Y&M Store campaign imagery.",
      primaryCta: { label: "Explore the Store", href: "/store" },
      secondaryCta: { label: "Read Our Story", href: "/#editorial-story" },
    },
    dualFeatures: [
      {
        id: "clothing-feature",
        eyebrow: "Category 01 • Clothing (Placeholder Visual)",
        title: "Modern Clothing",
        subtitle:
          "Structured everyday staples, relaxed tailoring, and natural textures designed for effortless rotation.",
        ctaLabel: "Shop Clothing",
        ctaHref: "/categories/clothing",
        aspectLabel: "Editorial Portrait 4:5",
        imageSlotNote: "Clothing editorial campaign frame",
      },
      {
        id: "jewellery-feature",
        eyebrow: "Category 02 • Jewellery (Placeholder Visual)",
        title: "Fine & Everyday Jewellery",
        subtitle:
          "Minimal forms and balanced proportions crafted to sit seamlessly alongside tailored wardrobe staples.",
        ctaLabel: "Shop Jewellery",
        ctaHref: "/categories/jewellery",
        aspectLabel: "Editorial Portrait 4:5",
        imageSlotNote: "Jewellery still-life campaign frame",
      },
    ] satisfies YmEditorialFeature[],
    featuredSection: {
      eyebrow: "Live Medusa Catalogue",
      title: "Featured Pieces",
      subtitle:
        "Connected directly to the Medusa v2 catalogue, pricing, and regional inventory.",
      viewAllLabel: "View All Products",
      viewAllHref: "/store",
    },
    editorialStory: {
      id: "editorial-story",
      eyebrow: "Editorial Note • Brand Story Placeholder",
      headline:
        "A considered dialogue between silhouette, craft, and permanence.",
      body: "Temporary placeholder copy: Y&M Store brings together considered clothing and modern jewellery under one cohesive house. Final brand narrative, craft details, and founder notes will replace this section once approved.",
      highlights: [
        { label: "Categories", value: "Clothing & Jewellery" },
        { label: "Presentation", value: "Clean Studio Framing" },
        { label: "Architecture", value: "Medusa v2 Integrated" },
      ],
      ctaLabel: "Customer Support",
      ctaHref: "/contact",
    },
    supportingHighlights: [
      {
        eyebrow: "Collection Frame • Seasonal Edit",
        title: "Curated Wardrobes",
        description:
          "Placeholder collection highlight linking directly to available storefront categories and live catalogue filters.",
        ctaLabel: "Browse Storefront",
        ctaHref: "/store",
      },
      {
        eyebrow: "Client Care • Shipping & Orders",
        title: "Transparent Policies & Support",
        description:
          "Access order assistance, shipping timelines, return terms, and direct support from any viewport.",
        ctaLabel: "Shipping Details",
        ctaHref: "/shipping",
      },
    ],
  },
  footer: {
    aboutSummary:
      "Placeholder brand statement: Y&M Store — contemporary clothing and jewellery, presented with clean proportions and reliable service.",
    columns: [
      {
        heading: "Shop",
        links: [
          { label: "All Products", href: "/store" },
          { label: "Search Catalogue", href: "/search" },
          { label: "My Account", href: "/account" },
          { label: "Shopping Bag", href: "/cart" },
        ],
      },
      {
        heading: "Clothing & Jewellery",
        links: [
          { label: "Clothing Edit", href: "/categories/clothing" },
          { label: "Jewellery Edit", href: "/categories/jewellery" },
          { label: "Featured Arrivals", href: "/#featured-pieces" },
          { label: "Editorial Story", href: "/#editorial-story" },
        ],
      },
      {
        heading: "Customer Care",
        links: [
          { label: "Track Order", href: "/track-order" },
          { label: "Customer Support", href: "/contact" },
          { label: "Shipping & Delivery", href: "/shipping" },
          { label: "Returns & Exchanges", href: "/returns" },
          { label: "Privacy Policy", href: "/privacy" },
          { label: "Terms of Service", href: "/terms" },
        ],
      },
    ],
    socialPlaceholders: [
      { label: "Instagram (Placeholder)", href: "/contact" },
      { label: "Pinterest (Placeholder)", href: "/contact" },
      { label: "Client Concierge", href: "/contact" },
    ] satisfies YmNavLink[],
  },
} as const
