import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Request Details",
};

export default function DonationRequestDetailsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
