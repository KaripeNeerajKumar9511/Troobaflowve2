import {
  about,
  aiCapabilities,
  founder,
  home,
  howItWorks,
  privacy,
  proof,
  solutions,
  terms,
} from "@/content";
import { FALLBACK_BLOGS } from "@/content/blogs";
import {
  DEFAULT_FOOTER,
  DEFAULT_NAV,
  DEFAULT_TYPOGRAPHY,
} from "./cms-defaults";

const API = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000"
).replace(/localhost/g, "127.0.0.1");

const BLOG_NAV: NavItem = { label: "Blogs", href: "/blog", current: "blog" };
const BLOG_FOOTER_LINK = { label: "Blogs", href: "/blog" };
const ABOUT_CHILDREN: NavChild[] = [
  { label: "About the founder", href: "/about/founder", current: "founder" },
  { label: "About Trooba", href: "/about", current: "about" },
];
const FOUNDER_FOOTER_LINK = {
  label: "About the founder",
  href: "/about/founder",
};

export type NavChild = {
  label: string;
  href: string;
  current?: string;
};

export type NavItem = {
  label: string;
  href: string;
  current?: string;
  mobileLabel?: string;
  children?: NavChild[];
};

export type SiteBundle = {
  logo_url: string;
  nav: NavItem[];
  footer: {
    tagline?: string;
    copyright?: string;
    cta?: { label: string; href: string };
    columns?: {
      heading: string;
      links: { label: string; href: string; external?: boolean }[];
    }[];
  };
  typography: {
    googleFontsHref?: string;
    fontSans?: string;
    fontMono?: string;
    fs?: Record<string, string>;
    mk?: Record<string, string>;
  };
  seo?: Record<string, string>;
  team?: TeamMember[];
  case_studies?: CmsCase[];
  solutions?: CmsSolution[];
  blogs?: CmsBlog[];
};

export type TeamMember = {
  name: string;
  role: string;
  photo_url: string;
  alt: string;
};

export type CmsCase = {
  slug?: string;
  title: string;
  badge?: string;
  status?: string;
  metric?: string;
  caption?: string;
  image_url?: string;
  image_alt?: string;
  facts?: { dt?: string; dd?: string }[];
  body_html?: string;
};

export type CmsBlog = {
  id?: number;
  slug: string;
  title: string;
  dek?: string;
  category?: string;
  author?: string;
  published_at?: string | null;
  read_time?: string;
  cover_url?: string;
  cover_alt?: string;
  body_html?: string;
  seo?: Record<string, string>;
  is_published?: boolean;
  sort_order?: number;
};

export type CmsSolution = {
  title: string;
  body?: string;
  tagline?: string;
  icon_html?: string;
  figure_html?: string;
};

export type CmsPage = {
  slug?: string;
  title?: string;
  seo: Record<string, string>;
  fields: Record<string, unknown>;
  html_blocks?: Record<string, string>;
  main_html: string;
};

const FALLBACK_PAGES: Record<string, CmsPage> = {
  home: { seo: { ...home.meta }, fields: {}, main_html: home.mainHtml },
  "how-it-works": {
    seo: { ...howItWorks.meta },
    fields: {},
    main_html: howItWorks.mainHtml,
  },
  proof: { seo: { ...proof.meta }, fields: {}, main_html: proof.mainHtml },
  about: { seo: { ...about.meta }, fields: {}, main_html: about.mainHtml },
  founder: {
    seo: { ...founder.meta },
    fields: {},
    main_html: founder.mainHtml,
  },
  solutions: {
    seo: { ...solutions.meta },
    fields: {},
    main_html: solutions.mainHtml,
  },
  "ai-capabilities": {
    seo: { ...aiCapabilities.meta },
    fields: {},
    main_html: aiCapabilities.mainHtml,
  },
  privacy: { seo: { ...privacy.meta }, fields: {}, main_html: privacy.mainHtml },
  terms: { seo: { ...terms.meta }, fields: {}, main_html: terms.mainHtml },
};

export const FALLBACK_SITE: SiteBundle = {
  logo_url: "/assets/logo/trooba-flow-light.svg",
  nav: DEFAULT_NAV,
  footer: DEFAULT_FOOTER,
  typography: DEFAULT_TYPOGRAPHY,
  team: [],
};

async function cmsFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: 30 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (err) {
    console.error(`[cms] ${API}${path} failed:`, err);
    return null;
  }
}

function withAboutNav(nav: NavItem[]): NavItem[] {
  return nav.map((item) => {
    const isAbout = item.href === "/about" || item.current === "about";
    if (!isAbout) return item;
    return { ...item, children: ABOUT_CHILDREN };
  });
}

function withBlogNav(nav: NavItem[]): NavItem[] {
  const items = nav.map((item) =>
    item.href === "/blog" ? { ...BLOG_NAV, ...item, label: item.label || "Blogs" } : item,
  );
  if (items.some((item) => item.href === "/blog")) return items;
  const proofIdx = items.findIndex((item) => item.href === "/proof");
  if (proofIdx >= 0) {
    return [...items.slice(0, proofIdx + 1), { ...BLOG_NAV }, ...items.slice(proofIdx + 1)];
  }
  return [...items, { ...BLOG_NAV }];
}

function withFounderFooter(footer: SiteBundle["footer"]): SiteBundle["footer"] {
  const columns = (footer.columns || []).map((col) => {
    if (col.heading !== "Company") return col;
    const links = (col.links || []).map((link) =>
      link.href === "/about" && link.label === "About"
        ? { ...link, label: "About Trooba" }
        : link,
    );
    if (links.some((link) => link.href === "/about/founder")) {
      return { ...col, links };
    }
    const aboutIdx = links.findIndex((link) => link.href === "/about");
    const next =
      aboutIdx >= 0
        ? [
            ...links.slice(0, aboutIdx + 1),
            { ...FOUNDER_FOOTER_LINK },
            ...links.slice(aboutIdx + 1),
          ]
        : [{ ...FOUNDER_FOOTER_LINK }, ...links];
    return { ...col, links: next };
  });
  return { ...footer, columns };
}

function withBlogFooter(footer: SiteBundle["footer"]): SiteBundle["footer"] {
  const columns = (footer.columns || []).map((col) => {
    const links = (col.links || []).map((link) =>
      link.href === "/blog" ? { ...link, label: link.label || "Blogs" } : link,
    );
    if (col.heading !== "Trooba Flow" || links.some((link) => link.href === "/blog")) {
      return { ...col, links };
    }
    const proofIdx = links.findIndex((link) => link.href === "/proof");
    const next =
      proofIdx >= 0
        ? [...links.slice(0, proofIdx + 1), { ...BLOG_FOOTER_LINK }, ...links.slice(proofIdx + 1)]
        : [...links, { ...BLOG_FOOTER_LINK }];
    return { ...col, links: next };
  });
  return { ...footer, columns };
}

export async function getSite(): Promise<SiteBundle> {
  const data = await cmsFetch<SiteBundle>("/api/public/site/");
  if (!data) return FALLBACK_SITE;
  return {
    ...FALLBACK_SITE,
    ...data,
    nav: withAboutNav(withBlogNav(data.nav?.length ? data.nav : FALLBACK_SITE.nav)),
    footer: withFounderFooter(withBlogFooter({ ...FALLBACK_SITE.footer, ...data.footer })),
    typography: { ...FALLBACK_SITE.typography, ...data.typography },
    logo_url: data.logo_url || FALLBACK_SITE.logo_url,
    blogs: data.blogs?.length ? data.blogs : FALLBACK_BLOGS.map((row) => toCmsBlog(row)),
  };
}

const HERO_DEMO_LINK =
  '<a class="link" href="https://calendly.com/raghu-trooba/30min" target="_blank" rel="noopener">Ready for Demo? <span class="arw" aria-hidden="true">&rarr;</span></a>';

/** The CMS copy of the home page can still contain the old hero link. */
export function withHeroDemoLink(html: string): string {
  if (!html.includes("See how it works")) return html;
  return html.replace(
    /<a class="link" href="[^"]*">See how it works(?:\s*(?:→|&rarr;))?\s*(?:<span class="arw"[^>]*>[\s\S]*?<\/span>\s*)?<\/a>/,
    HERO_DEMO_LINK,
  );
}

const TEAM_ROLES: Record<string, string> = {
  "Raghu Gidda": "Founder &amp; CEO",
  "Vishwanath Srirangam": "Co-Founder and Chief Technology Officer",
  "Shakti Sharma": "GTM &amp; Partnerships",
  "Raviteja Vasa": "Growth &amp; Marketing",
  "Karipe Neeraj Kumar": "Full-Stack Engineer",
  "Sai Varun Somi Setty": "Product Engineer",
  "Guntuku Akanksha": "People &amp; Culture",
  "Suraj D Kammar": "Manufacturing Intelligence Engineer",
};

/** The CMS about page can still store the previous team titles. */
export function withTeamRoles(html: string): string {
  let next = html
    .replaceAll("/assets/Team_images/shakthi.png", "/assets/Team_images/Shakthi.png")
    .replaceAll("/assets/Team_images/raviteja.jpeg", "/assets/Team_images/raviteja.png")
    .replaceAll("/assets/Team_images/Akanksha.jpeg", "/assets/Team_images/Akanksha.png")
    .replaceAll("/assets/Team_images/akanksha.jpeg", "/assets/Team_images/Akanksha.png")
    .replaceAll("/assets/Team_images/suraj.png", "/assets/Team_images/Suraj.png")
    .replace(
      /(<span class="about-team__name">)SURAJ D KAMMAR(<\/span>)/g,
      "$1Suraj D Kammar$2",
    );
  for (const [name, role] of Object.entries(TEAM_ROLES)) {
    const pattern = new RegExp(
      `(<span class="about-team__name">${name}</span>\\s*<span class="about-team__role">)[\\s\\S]*?(</span>)`,
    );
    next = next.replace(pattern, `$1${role}$2`);
  }
  return next;
}

export async function getPage(slug: string): Promise<CmsPage> {
  const fallback = FALLBACK_PAGES[slug] || {
    seo: {},
    fields: {},
    main_html: "",
  };
  const data = await cmsFetch<CmsPage>(`/api/public/pages/${slug}/`);
  if (!data) return fallback;
  let main = data.main_html || fallback.main_html;
  if (slug === "home") main = withHeroDemoLink(main);
  if (slug === "about") main = withTeamRoles(main);
  return {
    ...fallback,
    ...data,
    seo: { ...fallback.seo, ...(data.seo || {}) },
    fields: { ...(fallback.fields || {}), ...(data.fields || {}) },
    main_html: main,
  };
}

function toCmsBlog(row: (typeof FALLBACK_BLOGS)[number], body = ""): CmsBlog {
  return {
    slug: row.slug,
    title: row.title,
    dek: row.dek,
    category: row.category,
    author: row.author,
    published_at: row.published_at,
    read_time: row.read_time,
    cover_url: row.cover_url,
    cover_alt: row.cover_alt,
    body_html: body,
    seo: { ...row.seo },
    is_published: true,
  };
}

export function relatedBlogs(all: CmsBlog[], slug: string, count = 3): CmsBlog[] {
  const pool = all.filter((row) => row.slug !== slug);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function withFallbackCover(post: CmsBlog): CmsBlog {
  const fb = FALLBACK_BLOGS.find((row) => row.slug === post.slug);
  if (!fb) return post;
  return {
    ...post,
    cover_url: post.cover_url || fb.cover_url,
    cover_alt: post.cover_alt || fb.cover_alt,
    seo: { ...fb.seo, ...(post.seo || {}) },
  };
}

export async function getBlogs(): Promise<CmsBlog[]> {
  const data = await cmsFetch<CmsBlog[]>("/api/public/blogs/");
  if (data?.length) return data.map(withFallbackCover);
  return FALLBACK_BLOGS.map((row) => toCmsBlog(row));
}

export async function getBlog(slug: string): Promise<CmsBlog | null> {
  const data = await cmsFetch<CmsBlog>(`/api/public/blogs/${slug}/`);
  if (data?.slug) return withFallbackCover(data);
  const fallback = FALLBACK_BLOGS.find((row) => row.slug === slug);
  return fallback ? toCmsBlog(fallback) : null;
}

export function typographyCss(ty: SiteBundle["typography"]): string {
  const fs = ty.fs || {};
  const mk = ty.mk || {};
  const rules: string[] = [];
  if (ty.fontSans) rules.push(`--font-sans:${ty.fontSans}`);
  if (ty.fontMono) rules.push(`--font-mono:${ty.fontMono}`);
  const fsMap: Record<string, string> = {
    display: "--fs-display",
    h1: "--fs-h1",
    h2: "--fs-h2",
    h3: "--fs-h3",
    bodyLg: "--fs-body-lg",
    body: "--fs-body",
    sm: "--fs-sm",
    meta: "--fs-meta",
    micro: "--fs-micro",
    valueLg: "--fs-value-lg",
    value: "--fs-value",
    valueSm: "--fs-value-sm",
  };
  for (const [k, css] of Object.entries(fsMap)) {
    if (fs[k]) rules.push(`${css}:${fs[k]}`);
  }
  const mkMap: Record<string, string> = {
    hero: "--mk-hero",
    section: "--mk-section",
    h3: "--mk-h3",
    lead: "--mk-lead",
    body: "--mk-body",
  };
  for (const [k, css] of Object.entries(mkMap)) {
    if (mk[k]) rules.push(`${css}:${mk[k]}`);
  }
  return rules.length ? `:root{${rules.join(";")}}` : "";
}

export function injectTeamHtml(html: string, team: TeamMember[] | undefined): string {
  let next = html;
  if (next.includes("about-team") && !/\sid=["']team["']/.test(next)) {
    next = next.replace(
      /(<section class="section section--ruled")(>\s*<div class="wrap">\s*<div class="about-team)/,
      '$1 id="team"$2',
    );
    if (!/\sid=["']team["']/.test(next)) {
      next = next.replace(/<div class="about-team/, '<div id="team" class="about-team');
    }
  }
  if (!team?.length || !next.includes("about-team__grid")) return next;
  const items = team
    .map(
      (m) => `<li>
        <figure class="about-team__photo">
          <div class="about-team__frame">
            <img src="${escapeAttr(m.photo_url)}" alt="${escapeAttr(m.alt || m.name)}" width="400" height="400">
          </div>
          <figcaption>
            <span class="about-team__name">${escapeHtml(m.name)}</span>
            <span class="about-team__role">${escapeHtml(m.role)}</span>
          </figcaption>
        </figure>
      </li>`,
    )
    .join("");
  return next.replace(
    /<ul class="about-team__grid">[\s\S]*?<\/ul>/,
    `<ul class="about-team__grid">${items}</ul>`,
  );
}

function padCase(i: number): string {
  return String(i + 1).padStart(2, "0");
}

function caseIndexHtml(cases: CmsCase[]): string {
  return cases
    .map((c, i) => {
      const metric = c.metric
        ? `<p class="cases-card__metric">${escapeHtml(c.metric)}</p>`
        : "";
      const cap = c.caption
        ? c.metric
          ? `<p class="cases-card__cap">${escapeHtml(c.caption)}</p>`
          : `<p class="cases-card__note">${escapeHtml(c.caption)}</p>`
        : "";
      const img = c.image_url
        ? `<figure class="cases-card__media${c.metric ? "" : " cases-card__media--dark"}">
          <img src="${escapeAttr(c.image_url)}" alt="${escapeAttr(c.image_alt || c.title)}" width="720" height="540">
        </figure>`
        : "";
      return `<a class="cases-card" href="#case-${padCase(i)}">
      <div class="cases-card__copy">
        <p class="cases-card__meta">
          <span class="cases-card__badge">${escapeHtml(c.badge || "")}</span>
          <span class="cases-card__status">${escapeHtml(c.status || "")}</span>
        </p>
        <h2 class="cases-card__title">${escapeHtml(c.title)}</h2>
        ${metric}${cap}
      </div>
      ${img}
    </a>`;
    })
    .join("");
}

function patchCaseArticle(article: string, c: CmsCase, i: number): string {
  let a = article.replace(/id="case-\d+"/, `id="case-${padCase(i)}"`);
  a = a.replace(
    /<p class="case__tag">[\s\S]*?<\/p>/,
    `<p class="case__tag">${escapeHtml([c.badge, c.status].filter(Boolean).join(" · "))}</p>`,
  );
  a = a.replace(
    /<h2 class="section-title">[\s\S]*?<\/h2>/,
    `<h2 class="section-title">${escapeHtml(c.title)}</h2>`,
  );
  if (c.metric && /class="result__v/.test(a)) {
    a = a.replace(
      /<p class="result__v[^"]*">[\s\S]*?<\/p>/,
      `<p class="result__v u-mt10">${escapeHtml(c.metric)}</p>`,
    );
  }
  if (c.caption && /class="result__cap/.test(a)) {
    a = a.replace(
      /<p class="result__cap[^"]*">[\s\S]*?<\/p>/,
      `<p class="result__cap u-mt5">${escapeHtml(c.caption)}</p>`,
    );
  }
  if (c.image_url) {
    a = a.replace(
      /<img\b[^>]*>/,
      `<img src="${escapeAttr(c.image_url)}" alt="${escapeAttr(c.image_alt || c.title)}" width="720" height="540">`,
    );
  }
  if (c.facts?.length) {
    const dl = `<dl class="u-mt10">${c.facts
      .map(
        (f) =>
          `<div class="fact"><dt>${escapeHtml(f.dt || "")}</dt><dd>${escapeHtml(f.dd || "")}</dd></div>`,
      )
      .join("")}</dl>`;
    a = a.replace(/<dl class="u-mt10">[\s\S]*?<\/dl>/, dl);
  }
  return a;
}

export function injectCaseStudies(html: string, cases: CmsCase[] | undefined): string {
  if (!cases?.length || !html.includes("cases-index")) return html;
  let next = html.replace(
    /<div class="cases-index">[\s\S]*?<\/div>(?=\s*<\/div>\s*<\/section>)/,
    `<div class="cases-index">${caseIndexHtml(cases)}</div>`,
  );
  let idx = 0;
  next = next.replace(
    /<article class="case" id="case-\d+"[\s\S]*?<\/article>/g,
    (article) => {
      const c = cases[idx++];
      if (!c) return "";
      return patchCaseArticle(article, c, idx - 1);
    },
  );
  return next;
}

export function injectSolutions(html: string, cards: CmsSolution[] | undefined): string {
  if (!cards?.length || !html.includes("sol-grid")) return html;
  let i = 0;
  let next = html.replace(
    /<article class="panel sol-card[\s\S]*?<\/article>/g,
    (article) => {
      const card = cards[i++];
      if (!card) return "";
      let a = article;
      a = a.replace(
        /<span class="row__idx">[\s\S]*?<\/span>/,
        `<span class="row__idx">${String(i).padStart(2, "0")}</span>`,
      );
      a = a.replace(
        /<h2 class="h3">[\s\S]*?<\/h2>/,
        `<h2 class="h3">${escapeHtml(card.title)}</h2>`,
      );
      if (card.body) {
        a = a.replace(
          /<p class="body">[\s\S]*?<\/p>/,
          `<p class="body">${escapeHtml(card.body)}</p>`,
        );
      }
      if (card.tagline) {
        a = a.replace(
          /<p class="sol-card__tag">[\s\S]*?<\/p>/,
          `<p class="sol-card__tag">${escapeHtml(card.tagline)}</p>`,
        );
      }
      return a;
    },
  );
  if (i < cards.length) {
    const extra = cards
      .slice(i)
      .map((card, j) => {
        const n = String(i + j + 1).padStart(2, "0");
        return `<article class="panel sol-card reveal">
        <div class="sol-card__copy">
          <div class="sol-card__head"><span class="row__idx">${n}</span></div>
          <h2 class="h3">${escapeHtml(card.title)}</h2>
          <p class="body">${escapeHtml(card.body || "")}</p>
          <p class="sol-card__tag">${escapeHtml(card.tagline || "")}</p>
        </div>
      </article>`;
      })
      .join("");
    next = next.replace(
      /(<\/div>\s*)(<p class="fig__note)/,
      `${extra}$1$2`,
    );
  }
  return next;
}

function formatBlogDate(value?: string | null): string {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function homeBlogCards(posts: CmsBlog[]): string {
  return posts
    .slice(0, 3)
    .map((post) => {
      const meta = [post.read_time, formatBlogDate(post.published_at)]
        .filter(Boolean)
        .join(" · ");
      const cover = post.cover_url
        ? `<span class="blog-card__media"><img src="${escapeAttr(post.cover_url)}" alt="${escapeAttr(post.cover_alt || post.title)}"></span>`
        : "";
      return `<a class="blog-card" href="/blog/${escapeAttr(post.slug)}">
        ${cover}
        <span class="blog-card__copy">
        <p class="blog-card__meta"><span class="blog-card__tag">${escapeHtml(post.category || "Insights")}</span><span>${escapeHtml(meta)}</span></p>
        <h3 class="h3">${escapeHtml(post.title)}</h3>
        <p class="body">${escapeHtml(post.dek || "")}</p>
        <span class="link">Read article <span class="arw" aria-hidden="true">→</span></span>
        </span>
      </a>`;
    })
    .join("");
}

export function injectHomeBlogs(html: string, posts: CmsBlog[] | undefined): string {
  if (!posts?.length) return html;
  const section = `<section class="section section--ruled" id="insights">
  <div class="container-fluid">
    <div class="reveal" style="max-width:52ch">
      <h2 class="section-title">How factories actually lose time.</h2>
      <p class="lead u-mt6">Queueing, utilisation, and manufacturing critical-path time — written for people who run plants.</p>
    </div>
    <div class="blog-index u-mt10">${homeBlogCards(posts)}</div>
    <p class="u-mt8"><a class="link" href="/blog">All articles <span class="arw" aria-hidden="true">→</span></a></p>
  </div>
</section>
`;
  const normalized = html.replace(/\r\n/g, "\n");
  if (normalized.includes('id="insights"')) {
    return normalized.replace(
      /<section[^>]*id="insights"[\s\S]*?<\/section>/,
      section.trim(),
    );
  }
  const marker = '<section class="section section--ruled">\n  <div class="container-fluid">\n    <div class="reveal" style="max-width:52ch">\n      <h2 class="section-title">See how work really flows through your factory.';
  const idx = normalized.indexOf(marker);
  if (idx !== -1) return normalized.slice(0, idx) + section + normalized.slice(idx);
  const last = normalized.lastIndexOf('<section class="section section--ruled">');
  if (last === -1) return normalized + section;
  return normalized.slice(0, last) + section + normalized.slice(last);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

export async function persistLead(
  kind: "contact" | "request",
  body: unknown,
): Promise<void> {
  const res = await fetch(`${API}/api/public/leads/${kind}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `Could not save the submission to the admin panel (${res.status})${text ? `: ${text.slice(0, 180)}` : ""}`,
    );
  }
}

export type NewsletterPersistResult = {
  already_subscribed?: boolean;
  already_unsubscribed?: boolean;
  welcome_back?: boolean;
  email?: string;
  name?: string;
  status?: string;
};

export async function persistNewsletter(
  action: "subscribe" | "unsubscribe",
  body: Record<string, string>,
): Promise<NewsletterPersistResult> {
  const res = await fetch(`${API}/api/public/newsletter/${action}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data: NewsletterPersistResult = {};
  if (text) {
    try {
      data = JSON.parse(text) as NewsletterPersistResult;
    } catch {
      data = {};
    }
  }
  if (!res.ok) {
    throw new Error(
      `Could not save the newsletter ${action} (${res.status})${text ? `: ${text.slice(0, 180)}` : ""}`,
    );
  }
  return data;
}
