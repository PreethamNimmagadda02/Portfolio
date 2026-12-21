import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageLoader from "@/components/PageLoader";

/* The home page's frame. The loader waits on the WebGL scene, and the
   letterhead and footer link to the page's own chapters, so all three live
   here rather than in the root layout, which other routes share. */
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageLoader />
      <Navbar />
      <main id="main-content" className="relative min-h-[100dvh] bg-obsidian-0 overflow-x-clip">
        {children}
      </main>
      <Footer />
    </>
  );
}
