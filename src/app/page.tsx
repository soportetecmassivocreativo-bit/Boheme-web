import Navbar from '@/components/ui/Navbar';
import HeroSection from '@/components/ui/HeroSection';
import MarqueeTicker from '@/components/ui/MarqueeTicker';
import ClientsShowcaseSection from '@/components/ui/ClientsShowcaseSection';
import AboutSection from '@/components/ui/AboutSection';
import Footer from '@/components/ui/Footer';
import Link from 'next/link';
import { 
    Heart, 
    ArrowUpRight
} from 'lucide-react';

const CATEGORIAS_FAVORITES = [
    {
        slug: 'gorros',
        title: 'Gorros Quirúrgicos',
        subtitle: '100% Algodón • Frescos',
        tag: '★ TOP VENTAS',
        tagStyle: 'bg-white border border-[#D86A33] text-[#D86A33]',
        image: '/cat_gorros.png',
        bgCard: 'bg-[#FFF9F5]',
        buttonColor: 'bg-[#D86A33] text-white hover:bg-[#c25925]',
        priceNote: 'Desde $8'
    },
    {
        slug: 'lanyards',
        title: 'Lanyards',
        subtitle: 'Sublimados • Con Broche',
        tag: '★ PERSONALIZADOS',
        tagStyle: 'bg-white border border-[#5F2142] text-[#5F2142]',
        image: '/cat_accesorios.png',
        bgCard: 'bg-[#FFF9F5]',
        buttonColor: 'bg-[#5F2142] text-white hover:bg-[#43142e]',
        priceNote: 'Desde $3'
    },
    {
        slug: 'accesorios-medicos',
        title: 'Accesorios',
        subtitle: 'Tijeras, pines & koalas',
        tag: '★ ESENCIALES',
        tagStyle: 'bg-white border border-[#D86A33] text-[#D86A33]',
        image: '/cat_accesorios.png',
        bgCard: 'bg-[#FFF9F5]',
        buttonColor: 'bg-[#D86A33] text-white hover:bg-[#c25925]',
        priceNote: 'Desde $2'
    },
    {
        slug: 'equipos-medicos',
        title: 'Equipos Médicos',
        subtitle: 'Estetoscopios & tensión',
        tag: '★ PRECISIÓN',
        tagStyle: 'bg-white border border-[#5F2142] text-[#5F2142]',
        image: '/cat_equipos.png',
        bgCard: 'bg-[#FFF9F5]',
        buttonColor: 'bg-[#5F2142] text-white hover:bg-[#43142e]',
        priceNote: 'Garantizados'
    },
    {
        slug: 'productos-personalizados',
        title: 'Personalizados',
        subtitle: 'Con tu nombre & diseño',
        tag: '★ A TU MEDIDA',
        tagStyle: 'bg-white border border-[#D86A33] text-[#D86A33]',
        image: '/cat_accesorios.png',
        bgCard: 'bg-[#FFF9F5]',
        buttonColor: 'bg-[#D86A33] text-white hover:bg-[#c25925]',
        priceNote: 'Exclusivos'
    }
];

export default function Home() {
    return (
        <main className="min-h-screen flex flex-col bg-white text-gray-900">
            <Navbar />
            <HeroSection />

            {/* 1. Infinite Marquee Ribbon in Orange (#D86A33) */}
            <MarqueeTicker variant="orange" />

            {/* 2. "Colección Boheme" Section with Amplified Cards on White Background */}
            <section id="favoritos-boheme" className="pt-8 pb-6 md:pt-10 md:pb-8 bg-white relative overflow-hidden scroll-mt-20">
                {/* Background ambient accents */}
                <div className="absolute top-1/3 left-10 w-72 h-72 bg-[#FFC99C]/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#D86A33]/10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    {/* Header: "✦ Colección Boheme" */}
                    <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#FFC99C]/60">
                        <div className="flex items-center gap-3">
                            <span className="text-[#D86A33] text-2xl sm:text-3xl animate-spin-slow">✦</span>
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#5F2142] tracking-tight">
                                Colección Boheme
                            </h2>
                        </div>
                    </div>

                    {/* Amplified Light Cards Grid with Mixed Buttons */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 sm:gap-6">
                        {CATEGORIAS_FAVORITES.map((cat) => (
                            <Link 
                                key={cat.slug} 
                                href={`/categorias/${cat.slug}`}
                                className={`group relative rounded-[2rem] p-4 sm:p-5 ${cat.bgCard} border-2 border-[#FFC99C]/60 hover:border-[#D86A33] shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between`}
                            >
                                {/* Top Tag & Heart */}
                                <div className="flex items-center justify-between mb-3 z-10">
                                    <span className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider ${cat.tagStyle} shadow-2xs`}>
                                        {cat.tag}
                                    </span>
                                    <span className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center text-[#5F2142]/60 group-hover:text-[#D86A33] transition-colors shadow-2xs">
                                        <Heart size={15} className="group-hover:fill-[#D86A33]" />
                                    </span>
                                </div>

                                {/* Product / Category Image Container (Amplified aspect-square) */}
                                <div className="aspect-square rounded-2xl bg-white overflow-hidden relative mb-4 flex items-center justify-center border border-[#FFC99C]/40 shadow-inner">
                                    <img 
                                        src={cat.image} 
                                        alt={cat.title} 
                                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-108"
                                    />
                                </div>

                                {/* Bottom Info Row with Mixed Color Action Buttons */}
                                <div className="pt-1">
                                    <h3 className="font-black text-base sm:text-lg text-[#5F2142] group-hover:text-[#D86A33] transition-colors line-clamp-1">
                                        {cat.title}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-gray-500 line-clamp-1 mb-3 font-medium">
                                        {cat.subtitle}
                                    </p>

                                    <div className="flex items-center justify-between pt-2.5 border-t border-[#FFC99C]/40">
                                        <span className="text-sm sm:text-base font-black text-[#D86A33]">
                                            {cat.priceNote}
                                        </span>
                                        {/* Mixed Button: Alternates between Orange and Borgoña Violeta */}
                                        <div className={`w-9 h-9 rounded-full ${cat.buttonColor} flex items-center justify-center group-hover:scale-110 transition-all shadow-sm`}>
                                            <ArrowUpRight size={17} />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. Nuestros Clientes (Comunidad Boheme - Modelo Lookbook + Productos) */}
            <ClientsShowcaseSection />

            {/* 5. Infinite Reverse Marquee in Orange (Identical to top marquee) */}
            <MarqueeTicker variant="orange" reverse={true} />

            {/* 6. Identidad / Sobre Nosotros Section (All Light Boxes with #5F2142 & #D86A33 accents) */}
            <AboutSection />

            {/* 7. Footer (The ONLY place with dark background, in Borgoña Violeta #43142e) */}
            <Footer />
        </main>
    );
}