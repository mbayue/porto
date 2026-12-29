import SiteFooter, { SocialLinks } from "../SiteFooter";
import SiteHeader from "../SiteHeader";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-black text-[#ededed] font-mono antialiased selection:bg-white selection:text-black">
      <SiteHeader current="blog" />
      <main id="main-content" className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {children}
        <div className="py-10 border-t border-[#181818]">
          <SocialLinks />
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}
