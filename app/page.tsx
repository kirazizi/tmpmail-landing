import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Upgrade from "@/components/Upgrade";
import FeatureGrid from "@/components/FeatureGrid";
import Showcase from "@/components/Showcase";
import Footer from "@/components/Footer";

export default function LandingPage() {
  return (
    <main>
      <Nav />
      <Hero />
      <Statement />
      <Upgrade />
      <FeatureGrid />
      <Showcase />
      <Footer />
    </main>
  );
}
