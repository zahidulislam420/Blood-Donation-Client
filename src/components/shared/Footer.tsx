import Link from "next/link";
import { HeartHandshake, Mail, MapPin, Phone } from "lucide-react";
import { FadeIn } from "@/components/motion/FadeIn";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search-donors", label: "Search Donors" },
  { href: "/funding", label: "Funding" },
];

const RESOURCE_LINKS = [
  { href: "/donor-eligibility", label: "Donor Eligibility" },
  { href: "/contact", label: "Contact Us" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
      className="flex size-10 items-center justify-center rounded-full border border-slate-700 text-slate-300 transition-colors hover:border-red-500 hover:bg-red-600 hover:text-white"
    >
      {children}
    </a>
  );
}

function FooterLink({ href, children }: { href: string; children: string }) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-slate-400 transition-colors hover:text-red-300"
      >
        {children}
      </Link>
    </li>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-slate-900 text-white">
      <FadeIn className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-950/30">
                <HeartHandshake aria-hidden="true" className="size-5" />
              </span>
              <span className="text-xl font-bold tracking-tight text-white">
                LifeDrop
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
              Connecting blood donors with people in need. One donation can
              make a life-saving difference.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-3">
              {QUICK_LINKS.map((link) => (
                <FooterLink key={link.href} href={link.href}>
                  {link.label}
                </FooterLink>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Resources
            </h2>
            <ul className="mt-4 space-y-3">
              {RESOURCE_LINKS.map((link) => (
                <FooterLink key={link.href} href={link.href}>
                  {link.label}
                </FooterLink>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h2>
            <ul className="mt-4 space-y-4">
              <li className="flex items-start gap-3 text-sm text-slate-400">
                <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-red-400" />
                <a
                  href="tel:+8801700000000"
                  className="transition-colors hover:text-red-300"
                >
                  +880 1700-000000
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-slate-400">
                <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-red-400" />
                <a
                  href="mailto:info@lifedrop.org"
                  className="transition-colors hover:text-red-300"
                >
                  info@lifedrop.org
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-slate-400">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-red-400" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 border-t border-slate-800 pt-6">
          <SocialLink href="https://x.com" label="X">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 fill-current"
            >
              <path d="M18.9 1.2h3.7l-8.1 9.2L24 23h-7.4l-5.8-7.6L4.1 23H.4L9 13.2 0 1.2h7.6l5.2 6.9zm-1.3 19.1h2L6.1 3.8H4z" />
            </svg>
          </SocialLink>
          <SocialLink href="https://www.facebook.com" label="Facebook">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 fill-current"
            >
              <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.7 4.54-4.7 1.32 0 2.7.24 2.7.24v2.98h-1.52c-1.5 0-1.97.94-1.97 1.9v2.24h3.35l-.54 3.49h-2.81V24C19.61 23.1 24 18.1 24 12.07" />
            </svg>
          </SocialLink>
          <SocialLink href="https://www.instagram.com" label="Instagram">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 fill-none stroke-current"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="18" cy="6" r="1" className="fill-current stroke-none" />
            </svg>
          </SocialLink>
          <SocialLink href="https://www.linkedin.com" label="LinkedIn">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4 fill-current"
            >
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.44-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.32 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12m1.78 13.02H3.54V9H7.1zM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.23 0" />
            </svg>
          </SocialLink>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} LifeDrop. All rights reserved.
        </p>
      </FadeIn>
    </footer>
  );
}
