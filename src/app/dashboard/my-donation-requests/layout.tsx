import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "My Donation Requests",
};

export default function MyDonationRequestsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
