import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Edit Donation Request",
};

export default function EditDonationRequestLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
