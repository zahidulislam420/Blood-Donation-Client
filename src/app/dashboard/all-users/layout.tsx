import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "All Users",
};

export default function AllUsersLayout({ children }: { children: ReactNode }) {
  return children;
}
