import type { Metadata, Viewport } from "next";
import { Fira_Code, Inter } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/site";
import { profile } from "@/data/profile";
import { API_DATA } from "@/data/apiData";

const endpointCount =
  (API_DATA["/"] as { endpoints: string[] }).endpoints.length + 1;
const projectCount = profile.projects.length;

const firaCode = Fira_Code({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.shortName} — ${profile.role} | API Console`,
  description: `Portfolio of ${profile.shortName}, ${profile.role} in ${profile.location}. Served as an API: query endpoints for projects, experience, stack, and contact.`,
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  keywords: [profile.shortName, profile.github, profile.role.toLowerCase(), "api", "nextjs", "typescript", "go", "nodejs", "databases", "indonesia"],
  authors: [{ name: profile.shortName, url: `https://github.com/${profile.github}` }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${profile.shortName} — ${profile.role} | API Console`,
    description: `${profile.role} in ${profile.location}. ${endpointCount} API endpoints. ${projectCount} shipped projects. Live GitHub data. Query it with curl.`,
    url: siteUrl,
    siteName: "bayue.my.id",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${profile.shortName} — ${profile.role} API Console`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.shortName} — ${profile.role} | API Console`,
    description: `${profile.role} in ${profile.location}. ${endpointCount} API endpoints. ${projectCount} shipped projects. Live GitHub data. Query it with curl.`,
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  image: `${siteUrl}/og-image.png`,
  jobTitle: profile.role,
  email: `mailto:${profile.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: profile.address.locality,
    addressRegion: profile.address.region,
    addressCountry: profile.address.country,
  },
  sameAs: [
    `https://github.com/${profile.github}`,
    profile.linkedin,
  ],
  knowsAbout: [
    "Backend engineering",
    "REST API design",
    "TypeScript",
    "Go",
    "PostgreSQL",
    "Linux",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${firaCode.variable} ${inter.variable} bg-black text-[#ededed] antialiased`}
    >
      <body className="min-h-full bg-black">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:bg-white focus:text-black focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
