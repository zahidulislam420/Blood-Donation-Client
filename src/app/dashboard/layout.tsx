"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  HeartHandshake,
  Home,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Menu,
  PlusCircle,
  UserRound,
  UsersRound,
  X,
  Droplets,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  getDashboardNavItems,
  isDashboardRouteAllowed,
} from "@/lib/constants";

const NAV_ICONS: Record<string, LucideIcon> = {
  "/dashboard": LayoutDashboard,
  "/dashboard/my-donation-requests": ClipboardList,
  "/dashboard/create-donation-request": PlusCircle,
  "/dashboard/profile": UserRound,
  "/dashboard/all-users": UsersRound,
  "/dashboard/all-blood-donation-request": Droplets,
};

function LoadingScreen({
  onRetry,
}: {
  onRetry?: () => void;
}) {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-background"
      role={onRetry ? "alert" : "status"}
      aria-label={onRetry ? "Unable to verify your session" : "Loading your dashboard"}
    >
      <div className="flex flex-col items-center gap-3 px-4 text-center">
        {onRetry ? (
          <>
            <span className="text-sm font-medium text-muted-foreground">
              We couldn&apos;t verify your session. Check your connection and try
              again.
            </span>
            <Button type="button" onClick={onRetry}>
              Try again
            </Button>
          </>
        ) : (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="size-9 animate-spin text-primary"
            />
            <span className="text-sm font-medium text-muted-foreground">
              Loading your dashboard...
            </span>
          </>
        )}
      </div>
    </main>
  );
}

interface SidebarContentProps {
  avatarUrl?: string | null;
  isSigningOut: boolean;
  name: string;
  onSignOut: () => void;
  role: string;
  onNavigate?: () => void;
}

function SidebarContent({
  avatarUrl,
  isSigningOut,
  name,
  onSignOut,
  role,
  onNavigate,
}: SidebarContentProps) {
  const pathname = usePathname();
  const navItems = getDashboardNavItems(role);

  return (
    <>
      <div className="border-b border-slate-700/70 px-6 py-6">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-red-950/30">
            <HeartHandshake aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-white">
            LifeDrop
          </span>
        </Link>
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 px-3 py-5">
        {navItems.map((item) => {
          const Icon = NAV_ICONS[item.href] ?? LayoutDashboard;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-white shadow-md shadow-red-950/20"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon aria-hidden="true" className="size-[18px] shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-700/70 p-4">
        <div className="mb-4 flex items-center justify-between px-1">
          <span className="text-xs font-medium text-slate-400">Appearance</span>
          <ThemeToggle className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white focus-visible:ring-offset-slate-900" />
        </div>
        <div className="mb-4 flex min-w-0 items-center gap-3 px-1">
          <UserAvatar avatarUrl={avatarUrl} name={name} size="large" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{name}</p>
            <p className="mt-0.5 text-xs capitalize text-slate-400">{role}</p>
          </div>
        </div>
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <Home aria-hidden="true" className="size-[18px]" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          disabled={isSigningOut}
          className="mt-1 flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-slate-300 transition-colors hover:bg-red-950/60 hover:text-white disabled:cursor-wait disabled:opacity-60"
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
        </button>
      </div>
    </>
  );
}

interface UserAvatarProps {
  avatarUrl?: string | null;
  name: string;
  size: "small" | "large";
}

function UserAvatar({ avatarUrl, name, size }: UserAvatarProps) {
  const sizeClass = size === "large" ? "size-10" : "size-9";
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <span
      className={`relative flex ${sizeClass} shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-sm font-bold text-primary ring-2 ring-white/10`}
    >
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt=""
          fill
          sizes={size === "large" ? "40px" : "36px"}
          unoptimized
          className="object-cover"
        />
      ) : (
        initials || "U"
      )}
    </span>
  );
}

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    data: session,
    isPending,
    error: sessionError,
    refetch: refetchSession,
  } = authClient.useSession();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = session?.user;
  const role = user?.role ?? "";
  const hasAccess = Boolean(
    user && isDashboardRouteAllowed(role, pathname),
  );
  const name = user?.name || "User";
  const avatarUrl = user?.avatar || user?.image;

  useEffect(() => {
    if (isPending || sessionError) {
      return;
    }

    if (!session) {
      router.replace("/login");
      return;
    }

    if (!isDashboardRouteAllowed(session.user.role, pathname)) {
      router.replace("/dashboard");
    }
  }, [isPending, pathname, router, session, sessionError]);

  useEffect(() => {
    if (!isDrawerOpen) {
      return;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsDrawerOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isDrawerOpen]);

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message || "Unable to log out. Please try again.");
        return;
      }

      router.replace("/login");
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

  if (sessionError) {
    return <LoadingScreen onRetry={() => void refetchSession()} />;
  }

  if (isPending || !session || !hasAccess) {
    return <LoadingScreen />;
  }

  return (
    <div className="dashboard-shell min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col bg-slate-900 lg:flex">
        <SidebarContent
          avatarUrl={avatarUrl}
          isSigningOut={isSigningOut}
          name={name}
          onSignOut={handleSignOut}
          role={role}
        />
      </aside>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            onClick={() => setIsDrawerOpen(false)}
            className="absolute inset-0 bg-slate-950/60"
          />
          <aside
            aria-label="Mobile dashboard menu"
            className="relative flex h-full w-[min(18rem,85vw)] flex-col bg-slate-900 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close dashboard menu"
              onClick={() => setIsDrawerOpen(false)}
              className="absolute right-3 top-4 z-10 flex size-9 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
            <SidebarContent
              avatarUrl={avatarUrl}
              isSigningOut={isSigningOut}
              name={name}
              onSignOut={handleSignOut}
              onNavigate={() => setIsDrawerOpen(false)}
              role={role}
            />
          </aside>
        </div>
      )}

      <div className="min-h-screen lg:ml-72">
        <header className="dashboard-topbar flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6 lg:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Open dashboard menu"
              aria-expanded={isDrawerOpen}
              onClick={() => setIsDrawerOpen(true)}
              className="flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
            <ThemeToggle />
          </div>
          <UserAvatar avatarUrl={avatarUrl} name={name} size="small" />
        </header>

        <main className="min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:min-h-screen lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
