export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export const DASHBOARD_NAV_ITEMS = {
  donor: [
    { href: "/dashboard", label: "Dashboard" },
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Donation Request",
    },
    { href: "/dashboard/profile", label: "Profile" },
  ],
  volunteer: [
    { href: "/dashboard", label: "Dashboard" },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Donation Requests",
    },
    { href: "/dashboard/profile", label: "Profile" },
  ],
  admin: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/all-users", label: "All Users" },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Donation Requests",
    },
    { href: "/dashboard/profile", label: "Profile" },
  ],
} as const;

export type DashboardRole = keyof typeof DASHBOARD_NAV_ITEMS;

export function getDashboardNavItems(role: string) {
  if (Object.hasOwn(DASHBOARD_NAV_ITEMS, role)) {
    return DASHBOARD_NAV_ITEMS[role as DashboardRole];
  }

  return [{ href: "/dashboard", label: "Dashboard" }] as const;
}

export function isDashboardRouteAllowed(role: string, pathname: string) {
  if (
    (role === "donor" || role === "admin") &&
    /^\/dashboard\/edit-donation-request\/[^/]+$/.test(pathname)
  ) {
    return true;
  }

  return getDashboardNavItems(role).some((item) => item.href === pathname);
}
