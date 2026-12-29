import Navbar from '@/components/ui/Navbar';
import HeroSection from '@/components/ui/HeroSection';
import MarqueeTicker from '@/components/ui/MarqueeTicker';
import HomeCatalogSection from '@/components/ui/HomeCatalogSection';
import ClientsShowcaseSection from '@/components/ui/ClientsShowcaseSection';
import AboutSection from '@/components/ui/AboutSection';
import Footer from '@/components/ui/Footer';

export default function Home() {
    return (
        <main className="min-h-screen flex flex-col bg-white text-gray-900">
            <Navbar />
            <HeroSection />

            {/* 1. Infinite Marquee Ribbon in Orange (#D86A33) */}
            <MarqueeTicker variant="orange" />

            {/* 2. "Colección Boheme" Dynamic Section Grid */}
            <HomeCatalogSection />

            {/* 3. Nuestros Clientes (Comunidad Boheme - Auto-adaptable) */}
            <ClientsShowcaseSection />

            {/* 4. Infinite Reverse Marquee in Orange (Identical to top marquee) */}
            <MarqueeTicker variant="orange" reverse={true} />

            {/* 5. Identidad / Sobre Nosotros Section */}
            <AboutSection />

            {/* 6. Footer */}
            <Footer />
        </main>
    );
}
