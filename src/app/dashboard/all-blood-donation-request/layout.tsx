import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "All Donation Requests",
};

export default function AllDonationRequestsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
