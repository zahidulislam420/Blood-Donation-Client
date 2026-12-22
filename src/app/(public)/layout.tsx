import { Footer } from "@/components/shared/Footer";
import { Navbar } from "@/components/shared/Navbar";
import { ChatWidget } from "@/components/chat/ChatWidget";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="public-page-shell flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
