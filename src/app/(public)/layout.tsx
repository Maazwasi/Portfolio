import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { getSettings } from "@/lib/data";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Navigation />
      <main id="main-content" style={{ position: "relative", zIndex: 10 }}>
        {children}
      </main>
      <Footer settings={settings} />
    </>
  );
}
