import Navbar from '@/components/ui/Navbar';
import HeroSection from '@/components/ui/HeroSection';
import MarqueeTicker from '@/components/ui/MarqueeTicker';
import HomeCatalogSection from '@/components/ui/HomeCatalogSection';
import ClientsShowcaseSection from '@/components/ui/ClientsShowcaseSection';
import InstagramInviteBanner from '@/components/ui/InstagramInviteBanner';
import AboutSection from '@/components/ui/AboutSection';
import Footer from '@/components/ui/Footer';
import { getHomeConfig } from '@/lib/homeConfig';
import { getOrderedSections, syncCategoriesFromTurso } from '@/lib/db';
import { getClientShowcaseItems } from '@/lib/clients';

export const dynamic = 'force-dynamic';

export default async function Home() {
    const [homeConfig, , initialClients] = await Promise.all([
        getHomeConfig(false),
        syncCategoriesFromTurso(false),
        getClientShowcaseItems(),
    ]);
    const initialSections = getOrderedSections();

    return (
        <main className="min-h-screen flex flex-col bg-white text-gray-900">
            <Navbar initialSections={initialSections} />
            <HeroSection heroData={homeConfig.hero} />

            {/* 1. Infinite Marquee Ribbon in Orange (#D86A33) */}
            <MarqueeTicker variant="orange" items={homeConfig.marqueeItems} />

            {/* 2. "Colección Boheme" Dynamic Section Grid */}
            <HomeCatalogSection initialSections={initialSections} />

            {/* 3. Nuestros Clientes (Comunidad Boheme - Auto-adaptable) */}
            <ClientsShowcaseSection initialClients={initialClients} />

            {/* 3.5. Invitación a Instagram oficial @boheme_creaciones */}
            <InstagramInviteBanner variant="banner" />

            {/* 4. Infinite Reverse Marquee in Orange (Identical to top marquee) */}
            <MarqueeTicker variant="orange" reverse={true} items={homeConfig.marqueeItems} />

            {/* 5. Identidad / Sobre Nosotros Section */}
            <AboutSection />

            {/* 6. Footer */}
            <Footer initialSections={initialSections} />
        </main>
    );
}
