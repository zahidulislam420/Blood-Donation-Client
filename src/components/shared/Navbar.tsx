"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  HeartHandshake,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";

interface PublicLink {
  href: string;
  label: string;
}

function isActiveLink(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U"
  );
}

function LifeDropLogo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="flex shrink-0 items-center gap-3"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-950/30">
        <HeartHandshake aria-hidden="true" className="size-5" />
      </span>
      <span className="text-xl font-bold tracking-tight text-slate-900">
        LifeDrop
      </span>
    </Link>
  );
}

function PublicLinks({
  links,
  pathname,
  mobile = false,
  onNavigate,
}: {
  links: PublicLink[];
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <>
      {links.map((link) => {
        const isActive = isActiveLink(pathname, link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={
              mobile
                ? `flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-red-50 text-red-700"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`
                : `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-red-50 text-red-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
            }
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const user = session?.user;
  const userName = user?.name || "User";
  const avatarUrl = user?.avatar || user?.image;
  const links: PublicLink[] = [
    { href: "/donation-requests", label: "Donation Requests" },
    ...(session ? [{ href: "/funding", label: "Funding" }] : []),
  ];

  async function handleLogout() {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message || "Unable to log out. Please try again.");
        return;
      }

      setIsMobileMenuOpen(false);
      router.replace("/");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to log out. Please try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <LifeDropLogo onClick={() => setIsMobileMenuOpen(false)} />

        <nav
          aria-label="Main navigation"
          className="ml-auto hidden items-center gap-1 md:flex"
        >
          <PublicLinks
            links={links}
            pathname={pathname}
          />
          {isPending && (
            <Skeleton
              aria-hidden="true"
              className="ml-2 h-5 w-16 rounded-md"
            />
          )}
        </nav>

        <div className="hidden shrink-0 items-center md:flex">
          {isPending ? (
            <Skeleton
              aria-hidden="true"
              className="h-9 w-24 rounded-lg"
            />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="flex size-10 items-center justify-center rounded-full transition-shadow hover:ring-2 hover:ring-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                aria-label="Open account menu"
              >
                <Avatar className="size-9 ring-1 ring-slate-200">
                  {avatarUrl && (
                    <AvatarImage src={avatarUrl} alt={userName} />
                  )}
                  <AvatarFallback>{getInitials(userName)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="px-2 py-2">
                  <span className="block truncate text-sm font-semibold text-slate-900">
                    {userName}
                  </span>
                  <span className="mt-0.5 block truncate text-xs font-normal text-slate-500">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                  <LayoutDashboard aria-hidden="true" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={isSigningOut}
                  onClick={() => void handleLogout()}
                >
                  {isSigningOut ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                  ) : (
                    <LogOut aria-hidden="true" />
                  )}
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              href="/login"
              className={buttonVariants({
                variant: "default",
                className: "h-9 px-4",
              })}
            >
              Login
            </Link>
          )}
        </div>

        <div className="md:hidden">
          {isPending ? (
            <Skeleton
              aria-hidden="true"
              className="size-10 rounded-lg"
            />
          ) : (
            <Sheet
              open={isMobileMenuOpen}
              onOpenChange={setIsMobileMenuOpen}
            >
              <SheetTrigger
                className="flex size-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                aria-label="Open navigation menu"
              >
                <Menu aria-hidden="true" className="size-5" />
              </SheetTrigger>
              <SheetContent side="right" className="p-0">
                <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
                  <SheetTitle>
                    <LifeDropLogo
                      onClick={() => setIsMobileMenuOpen(false)}
                    />
                  </SheetTitle>
                  <SheetClose
                    className="flex size-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    aria-label="Close navigation menu"
                  >
                    <X aria-hidden="true" className="size-5" />
                  </SheetClose>
                </div>
                <div className="flex flex-1 flex-col gap-5 px-5 py-5">
                  <nav
                    aria-label="Mobile navigation"
                    className="flex flex-col gap-1"
                  >
                    <PublicLinks
                      links={links}
                      pathname={pathname}
                      mobile
                      onNavigate={() => setIsMobileMenuOpen(false)}
                    />
                  </nav>

                  {user ? (
                    <div className="space-y-3 border-t border-slate-200 pt-5">
                      <div className="flex min-w-0 items-center gap-3 px-1">
                        <Avatar className="size-10">
                          {avatarUrl && (
                            <AvatarImage src={avatarUrl} alt={userName} />
                          )}
                          <AvatarFallback>{getInitials(userName)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {userName}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <Link
                        href="/dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                      >
                        <UserRound aria-hidden="true" className="size-[18px]" />
                        Dashboard
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-11 w-full justify-start gap-3 px-3 text-slate-700"
                        disabled={isSigningOut}
                        onClick={() => void handleLogout()}
                      >
                        {isSigningOut ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="size-[18px] animate-spin"
                          />
                        ) : (
                          <LogOut aria-hidden="true" className="size-[18px]" />
                        )}
                        {isSigningOut ? "Signing out..." : "Logout"}
                      </Button>
                    </div>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={buttonVariants({
                        variant: "default",
                        className: "mt-2 h-10 w-full",
                      })}
                    >
                      Login
                    </Link>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
}
