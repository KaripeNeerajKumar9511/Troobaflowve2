import Link from "next/link";
import type { NavItem, SiteBundle } from "@/lib/cms";

export type NavCurrent =
  | "how-it-works"
  | "proof"
  | "blog"
  | "blogs"
  | "about"
  | "founder"
  | "solutions"
  | "ai-capabilities"
  | null;

type SiteHeaderProps = {
  current?: NavCurrent;
  site: SiteBundle;
};

export function SiteHeader({ current = null, site }: SiteHeaderProps) {
  const logo = site.logo_url || "/assets/logo/trooba-flow-light.svg";
  const nav = site.nav || [];
  const cta = site.footer?.cta || {
    label: "Request a Flow Analysis",
    href: "/flow-analysis",
  };

  return (
    <header className="nav" data-nav>
      <div className="wrap">
        <div className="nav__inner">
          <Link className="nav__logo" href="/" aria-label="Trooba Flow — home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} alt="Trooba Flow" width={311} height={54} />
          </Link>
          <nav className="nav__links" aria-label="Primary">
            {nav.map((item) => (
              <NavLink key={item.href} item={item} current={current} />
            ))}
          </nav>
          <div className="nav__right">
            <Link className="btn btn--primary nav__cta" href={cta.href}>
              {cta.label}
            </Link>
          </div>
          <button
            className="nav__toggle"
            data-nav-toggle
            aria-expanded="false"
            aria-controls="nav-drawer"
            aria-label="Open menu"
            type="button"
          >
            <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
              <rect y="0" width="20" height="1.5" />
              <rect y="6.25" width="20" height="1.5" />
              <rect y="12.5" width="20" height="1.5" />
            </svg>
          </button>
        </div>
      </div>
      <div className="nav__drawer" id="nav-drawer" data-nav-drawer>
        <div className="wrap">
          <nav aria-label="Primary, mobile">
            {nav.map((item) => (
              <NavLink
                key={`m-${item.href}`}
                item={item}
                current={current}
                mobile
              />
            ))}
          </nav>
          <Link className="btn btn--primary btn--lg" href={cta.href}>
            {cta.label}
          </Link>
        </div>
      </div>
    </header>
  );
}

function NavLink({
  item,
  current,
  mobile,
}: {
  item: NavItem;
  current: NavCurrent;
  mobile?: boolean;
}) {
  const active =
    !!current &&
    (item.current === current ||
      (current === "blog" && (item.href === "/blog" || item.current === "blogs")) ||
      item.children?.some((child) => child.current === current));

  if (item.children?.length) {
    if (mobile) {
      return (
        <div className="nav__group">
          <span className="nav__group-label">{item.label}</span>
          {item.children.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              {...(child.current === current
                ? { "aria-current": "page" as const }
                : {})}
            >
              {child.label}
            </Link>
          ))}
        </div>
      );
    }
    return (
      <div className={`nav__drop${active ? " is-current" : ""}`}>
        <Link
          className="nav__drop-label"
          href={item.href}
          aria-haspopup="true"
          aria-expanded="false"
          {...(item.current === current ? { "aria-current": "page" as const } : {})}
        >
          {item.label}
          <span className="nav__caret" aria-hidden="true">
            <svg width="10" height="6" viewBox="0 0 10 6">
              <path
                d="M1 1l4 4 4-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </Link>
        <div className="nav__menu">
          {item.children.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              {...(child.current === current
                ? { "aria-current": "page" as const }
                : {})}
            >
              {child.label}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      {...(active ? { "aria-current": "page" as const } : {})}
    >
      {mobile ? item.mobileLabel || item.label : item.label}
    </Link>
  );
}
