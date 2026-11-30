import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Catalog from "@/components/Catalog";
import HowItWorks from "@/components/HowItWorks";
import DizeresFaixa from "@/components/DizeresFaixa";
import Testimonials from "@/components/Testimonials";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

// Import images
import heroImage from "@/assets/hero-flowers.jpg";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main>
        <Hero heroImage={heroImage} />
        <Catalog />
        <HowItWorks />
        <DizeresFaixa />
        <Testimonials />
        <Contact />
      </main>
<Footer />
    </div>
  );
};

export default Index;
