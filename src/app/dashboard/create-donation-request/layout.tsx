import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Create Donation Request",
};

export default function CreateDonationRequestLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
