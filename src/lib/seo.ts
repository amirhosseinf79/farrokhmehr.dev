// Structured data (schema.org, JSON-LD) for the profile pages.
// One graph per language: the site, the profile page, and the person it is about, linked by @id
// so search engines read them as one entity across /en/ and /fa/. Facts come from the resume.
import { SITE_URL, type Locale } from "@/i18n";
import { t } from "@/content/site";
import { project, resume, resumeFor } from "@/content/resume";
import { LIVE } from "@/content/live";

const PERSON = `${SITE_URL}/#person`;
const WEBSITE = `${SITE_URL}/#website`;
const UNIVERSITY = `${SITE_URL}/#university`;

// Built once per deploy, so "last updated" is the date of the build that is live.
const BUILT = new Date().toISOString();

const KNOWS_ABOUT = [
  "Full-stack web development",
  "Backend development",
  "Frontend development",
  "API design",
  "Python",
  "Django",
  "Django REST Framework",
  "Go",
  "FastAPI",
  "PostgreSQL",
  "Redis",
  "Celery",
  "RabbitMQ",
  "React",
  "Next.js",
  "TypeScript",
  "Docker",
  "Nginx",
  "Right-to-left (RTL) interfaces",
];

export function structuredData(locale: Locale) {
  const m = t(locale).meta;
  const en = resumeFor("en");
  const pageUrl = `${SITE_URL}/${locale}/`;
  const bachelor = en.education.find((e) => e.degree.startsWith("BSc"));

  // Products that are running in production, by their resume project names.
  const liveWork = Object.entries(LIVE)
    .filter(([, live]) => live)
    .map(([name, live]) => {
      // LIVE is keyed by project name, or by company name for client work (see live.ts)
      let p: { name: string; what?: string } = { name };
      try {
        p = project(locale, name);
      } catch {}
      return { "@type": "WebSite", name: p.name, url: live!.url, description: p.what, contributor: { "@id": PERSON } };
    });

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE,
        url: `${SITE_URL}/`,
        name: resume.name.en,
        alternateName: [resume.name.fa, "farrokhmehr.dev"],
        inLanguage: ["en", "fa"],
        publisher: { "@id": PERSON },
      },
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profile`,
        url: pageUrl,
        name: m.title,
        description: m.description,
        inLanguage: locale,
        isPartOf: { "@id": WEBSITE },
        mainEntity: { "@id": PERSON },
        about: { "@id": PERSON },
        primaryImageOfPage: { "@id": `${SITE_URL}/#portrait` },
        dateModified: BUILT,
      },
      {
        "@type": "Person",
        "@id": PERSON,
        name: resume.name.en,
        alternateName: resume.name.fa,
        givenName: "Amirhossein",
        familyName: "Farrokhmehr",
        url: `${SITE_URL}/`,
        image: {
          "@type": "ImageObject",
          "@id": `${SITE_URL}/#portrait`,
          url: `${SITE_URL}/og-portrait.jpg`,
          width: 800,
          height: 800,
          caption: resume.name[locale],
        },
        description: m.description,
        jobTitle: "Full-Stack Developer",
        hasOccupation: {
          "@type": "Occupation",
          name: "Full-Stack Developer",
          occupationLocation: { "@type": "City", name: "Tehran" },
          skills: KNOWS_ABOUT.join(", "),
        },
        knowsAbout: KNOWS_ABOUT,
        knowsLanguage: [
          { "@type": "Language", name: "Persian", alternateName: "fa" },
          { "@type": "Language", name: "English", alternateName: "en" },
        ],
        email: `mailto:${resume.contact.email}`,
        address: { "@type": "PostalAddress", addressLocality: "Tehran", addressCountry: "IR" },
        alumniOf: { "@type": "CollegeOrUniversity", "@id": UNIVERSITY, name: bachelor?.school },
        // completed degrees only; the MSc is still in progress
        hasCredential: en.education.filter((e) => !/expected/i.test(e.date)).map((e) => ({
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "degree",
          name: e.degree,
          recognizedBy: { "@id": UNIVERSITY },
        })),
        sameAs: [`https://${resume.contact.github}`, `https://www.${resume.contact.linkedin}`],
        workExample: liveWork,
      },
    ],
  };
}
