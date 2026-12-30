'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { HERO_CONFIG } from '@/lib/heroConfig';
import { HomeConfig, DEFAULT_HOME_CONFIG } from '@/lib/homeConfig';
import BohemeLoader from './BohemeLoader';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
    heroData?: HomeConfig['hero'];
}

export default function HeroSection({ heroData }: HeroSectionProps) {
    const { motion, content: defaultContent } = HERO_CONFIG;
    const hero = heroData || DEFAULT_HOME_CONFIG.hero;
    const rotatingWords = hero.rotatingWords.length > 0 ? hero.rotatingWords : defaultContent.rotatingWords;
    const content = {
        ...defaultContent,
        titlePrefix: hero.titlePrefix,
        rotatingWords,
        titleConnector: hero.titleConnector,
        subtitle: hero.subtitle,
    };
    const primaryCta = {
        label: hero.ctaLabel,
        href: hero.ctaHref,
    };
    const mainCard = hero.mainCard;
    const satelliteCards = hero.satelliteCards || [];

    // Loader & visibility state
    const [loaderDone, setLoaderDone] = useState(!HERO_CONFIG.preloader.enabled);
    const [isHeroVisible, setIsHeroVisible] = useState(true);
    const [isTabActive, setIsTabActive] = useState(true);

    // Rotating word state
    const [wordIndex, setWordIndex] = useState(0);
    const rotatingWordRef = useRef<HTMLSpanElement>(null);

    // Refs for GSAP choreography & parallax
    const sectionRef = useRef<HTMLElement>(null);
    const titleLine1Ref = useRef<HTMLSpanElement>(null);
    const titleLine2Ref = useRef<HTMLSpanElement>(null);
    const subtitleRef = useRef<HTMLParagraphElement>(null);
    const ctaGroupRef = useRef<HTMLDivElement>(null);

    // Visual collage refs
    const collageStageRef = useRef<HTMLDivElement>(null);
    const mainCardRef = useRef<HTMLDivElement>(null);
    const satCard1Ref = useRef<HTMLDivElement>(null);
    const satCard2Ref = useRef<HTMLDivElement>(null);

    // Continuous floating timelines ref so we can pause/resume offscreen
    const ambientTimelinesRef = useRef<gsap.core.Tween[]>([]);

    // Compute longest rotating word length so the pill never shifts layout (CLS = 0)
    const longestWordChars = Math.max(
        ...content.rotatingWords.map((w) => w.length),
        10
    );

    const handleLoaderComplete = useCallback(() => {
        setLoaderDone(true);
    }, []);

    // 1. Observe Hero visibility & Tab visibility to pause infinite animations offscreen
    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsHeroVisible(entry.isIntersecting);
            },
            { threshold: 0.05 }
        );
        observer.observe(el);

        const handleVisibilityChange = () => {
            setIsTabActive(document.visibilityState === 'visible');
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    // Pause / resume ambient floating tweens when offscreen or backgrounded
    useEffect(() => {
        const shouldPlay = isHeroVisible && isTabActive;
        ambientTimelinesRef.current.forEach((tween) => {
            if (shouldPlay) {
                tween.resume();
            } else {
                tween.pause();
            }
        });
    }, [isHeroVisible, isTabActive]);

    // 2. Main Entrance Choreography + Scroll Parallax + Cursor Parallax
    useEffect(() => {
        if (!loaderDone) return;

        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const ctx = gsap.context(() => {
            if (prefersReducedMotion) {
                gsap.set(
                    [
                        titleLine1Ref.current,
                        titleLine2Ref.current,
                        subtitleRef.current,
                        ctaGroupRef.current,
                        mainCardRef.current,
                        satCard1Ref.current,
                        satCard2Ref.current,
                    ],
                    { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 }
                );
                return;
            }

            // Orchestrated entrance sequence
            const tl = gsap.timeline({
                defaults: { ease: motion.easings.reveal },
            });

            tl.fromTo(
                [titleLine1Ref.current, titleLine2Ref.current],
                { yPercent: 105, opacity: 0, rotateX: 8 },
                {
                    yPercent: 0,
                    opacity: 1,
                    rotateX: 0,
                    duration: motion.durations.base,
                    stagger: motion.stagger,
                },
                0
            )
                .fromTo(
                    subtitleRef.current,
                    { y: 24, opacity: 0 },
                    { y: 0, opacity: 1, duration: motion.durations.base },
                    0.18
                )
                .fromTo(
                    ctaGroupRef.current ? Array.from(ctaGroupRef.current.children) : [],
                    { y: 20, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: motion.durations.base * 0.85,
                        stagger: motion.stagger,
                    },
                    0.3
                )
                // Visual collage entrance
                .fromTo(
                    mainCardRef.current,
                    { y: 36, opacity: 0, scale: 0.94, rotation: -3 },
                    {
                        y: 0,
                        opacity: 1,
                        scale: 1,
                        rotation: -1.5,
                        duration: motion.durations.base,
                    },
                    0.16
                )
                .fromTo(
                    [satCard1Ref.current, satCard2Ref.current],
                    { y: 28, opacity: 0, scale: 0.92 },
                    {
                        y: 0,
                        opacity: 1,
                        scale: 1,
                        duration: motion.durations.base * 0.9,
                        stagger: motion.stagger,
                    },
                    0.34
                );

            // Desynchronized subtle floating tweens (amplitudes 5px - 6px, different periods)
            const floatSat1 = gsap.to(satCard1Ref.current, {
                y: -5,
                duration: 3.1,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                delay: 0.2,
            });
            const floatSat2 = gsap.to(satCard2Ref.current, {
                y: 6,
                duration: 3.7,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                delay: 0.7,
            });

            ambientTimelinesRef.current = [floatSat1, floatSat2];

            // Scroll Parallax (both desktop & mobile, ultra-light transform only)
            gsap.to(collageStageRef.current, {
                yPercent: -6,
                ease: 'none',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 0.5,
                },
            });
        }, sectionRef);

        // Desktop cursor parallax with quickTo (GPU transforms only)
        const stageEl = sectionRef.current;
        const canHover =
            typeof window !== 'undefined' &&
            window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
            !prefersReducedMotion;

        if (canHover && stageEl) {
            const mainX = gsap.quickTo(mainCardRef.current, 'x', { duration: 0.6, ease: 'power3.out' });
            const mainY = gsap.quickTo(mainCardRef.current, 'y', { duration: 0.6, ease: 'power3.out' });

            const handleMouseMove = (e: MouseEvent) => {
                const rect = stageEl.getBoundingClientRect();
                const relX = (e.clientX - rect.left) / rect.width - 0.5;
                const relY = (e.clientY - rect.top) / rect.height - 0.5;

                mainX(relX * 14);
                mainY(relY * 10);
            };

            const handleMouseLeave = () => {
                mainX(0);
                mainY(0);
            };

            stageEl.addEventListener('mousemove', handleMouseMove, { passive: true });
            stageEl.addEventListener('mouseleave', handleMouseLeave);

            return () => {
                stageEl.removeEventListener('mousemove', handleMouseMove);
                stageEl.removeEventListener('mouseleave', handleMouseLeave);
                ambientTimelinesRef.current = [];
                ctx.revert();
            };
        }

        return () => {
            ambientTimelinesRef.current = [];
            ctx.revert();
        };
    }, [loaderDone, motion]);

    // 3. Rotating word interval (paused when offscreen or reduced motion)
    useEffect(() => {
        if (!loaderDone || !isHeroVisible || !isTabActive) return;

        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) return;

        const interval = window.setInterval(() => {
            if (!rotatingWordRef.current) {
                setWordIndex((prev) => (prev + 1) % content.rotatingWords.length);
                return;
            }

            gsap.to(rotatingWordRef.current, {
                yPercent: -90,
                opacity: 0,
                duration: motion.durations.fast * 0.65,
                ease: 'power2.in',
                onComplete: () => {
                    setWordIndex((prev) => (prev + 1) % content.rotatingWords.length);
                    if (rotatingWordRef.current) {
                        gsap.fromTo(
                            rotatingWordRef.current,
                            { yPercent: 90, opacity: 0 },
                            {
                                yPercent: 0,
                                opacity: 1,
                                duration: motion.durations.fast,
                                ease: motion.easings.reveal,
                            }
                        );
                    }
                },
            });
        }, content.rotatingIntervalMs);

        return () => window.clearInterval(interval);
    }, [loaderDone, isHeroVisible, isTabActive, content.rotatingWords.length, content.rotatingIntervalMs, motion]);

    const currentWord = content.rotatingWords[wordIndex] || content.rotatingWords[0];

    return (
        <>
            {/* Preloader with BOHEME Logo & Laser Scan Sweep */}
            <BohemeLoader onComplete={handleLoaderComplete} />

            <section
                ref={sectionRef}
                aria-label="Bienvenida a BOHEME"
                className="relative pt-24 pb-3 sm:pt-28 sm:pb-4 lg:pt-28 lg:pb-5 overflow-hidden bg-[#FFF9F5]"
            >
                {/* Checkered Artisan Texture + Soft Ambient Glows */}
                <div className="absolute inset-0 bg-checkered-peach opacity-55 pointer-events-none" />
                <div
                    aria-hidden="true"
                    className="absolute -top-20 right-0 w-80 h-80 sm:w-[28rem] sm:h-[28rem] rounded-full bg-[#FFC99C]/45 blur-3xl pointer-events-none"
                />
                <div
                    aria-hidden="true"
                    className="absolute bottom-0 -left-20 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#D86A33]/15 blur-3xl pointer-events-none"
                />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                        {/* ================================================================
                            LEFT COLUMN: HIERARCHY (DISPLAY TITLE, SUBTITLE, CTAS)
                            ================================================================ */}
                        <div className="lg:col-span-7 text-center lg:text-left">
                            {/* 1. Display Title with Line Reveal Mask & Accessible Rotating Word */}
                            <h1 className="text-[2.15rem] leading-[1.08] sm:text-5xl md:text-6xl xl:text-[4.1rem] font-black tracking-tight text-[#5F2142] mb-4 sm:mb-6">
                                {/* Full accessible title for screen readers */}
                                <span className="sr-only">{content.accessibleFullTitle}</span>

                                {/* Visual Animated Title */}
                                <span aria-hidden="true" className="block pt-2 pb-1.5">
                                    <span
                                        ref={titleLine1Ref}
                                        className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1.5 will-change-transform"
                                    >
                                        <span>{content.titlePrefix}</span>
                                        <span
                                            className="relative inline-flex items-center justify-center px-3.5 py-1 sm:px-4 sm:py-1 rounded-2xl bg-[#FFF4EB] border-2 border-dashed border-[#D86A33] text-[#D86A33] shadow-xs align-baseline"
                                            style={{ minWidth: `${longestWordChars + 1.5}ch` }}
                                        >
                                            <span
                                                ref={rotatingWordRef}
                                                className="inline-block text-center will-change-transform"
                                            >
                                                {currentWord}
                                            </span>
                                        </span>
                                    </span>
                                </span>

                                <span aria-hidden="true" className="block pt-1.5 pb-1.5">
                                    <span
                                        ref={titleLine2Ref}
                                        className="block will-change-transform"
                                    >
                                        <span className="block">{content.titleConnector}</span>
                                        <span className="inline-flex flex-col items-center lg:items-start mt-2 sm:mt-2.5">
                                            <img
                                                src="/logo-orange.png"
                                                alt={content.titleBrand}
                                                width={890}
                                                height={224}
                                                fetchPriority="high"
                                                decoding="async"
                                                className="h-9 sm:h-12 md:h-14 xl:h-[3.9rem] w-auto object-contain select-none"
                                            />
                                            <svg
                                                aria-hidden="true"
                                                viewBox="0 0 220 12"
                                                fill="none"
                                                preserveAspectRatio="none"
                                                className="w-full h-2.5 sm:h-3 mt-1 text-[#FFC99C]"
                                            >
                                                <path
                                                    d="M2 7 Q 11 1, 20 7 T 38 7 T 56 7 T 74 7 T 92 7 T 110 7 T 128 7 T 146 7 T 164 7 T 182 7 T 200 7 T 218 7"
                                                    stroke="currentColor"
                                                    strokeWidth="3.5"
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                        </span>
                                    </span>
                                </span>
                            </h1>

                            {/* 2. Subtitle */}
                            <p
                                ref={subtitleRef}
                                className="max-w-xl mx-auto lg:mx-0 text-sm sm:text-base md:text-lg text-gray-700 mb-6 sm:mb-8 leading-relaxed font-medium"
                            >
                                {content.subtitle}
                            </p>

                            {/* 3. Primary CTA ("Explorar catálogo") */}
                            <div
                                ref={ctaGroupRef}
                                className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start"
                            >
                                <Link
                                    href={primaryCta.href}
                                    className="group relative w-full sm:w-auto inline-flex justify-center items-center gap-2.5 px-7 py-3.5 sm:px-8 sm:py-4 text-sm sm:text-base font-black rounded-full text-white bg-[#D86A33] hover:bg-[#c25925] shadow-xl shadow-[#D86A33]/30 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D86A33]/40"
                                >
                                    {/* Subtle diagonal shine on hover */}
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                                    />
                                    <span className="relative z-10">{primaryCta.label}</span>
                                    <ArrowRight
                                        size={18}
                                        className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                </Link>
                            </div>
                        </div>

                        {/* ================================================================
                            RIGHT COLUMN: ATELIER COLLAGE
                            ================================================================ */}
                        <div className="lg:col-span-5 relative">
                            <div
                                ref={collageStageRef}
                                className="relative mx-auto max-w-md lg:max-w-none pt-2 pb-2 sm:py-3 will-change-transform"
                            >
                                {/* MAIN SHOWCASE PRODUCT CARD */}
                                <div
                                    ref={mainCardRef}
                                    className="relative z-10 bg-white rounded-[2rem] p-3 sm:p-4 border-2 border-[#FFC99C] shadow-2xl shadow-[#5F2142]/10 will-change-transform"
                                >
                                    <Link
                                        href={mainCard.href}
                                        className="group block relative aspect-4/3 sm:aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-[#FFF4EB] via-[#FFF9F5] to-[#FFC99C]/35 border border-[#FFC99C]/60"
                                    >
                                        <img
                                            src={mainCard.imageSrc}
                                            alt={mainCard.imageAlt || mainCard.title}
                                            width={640}
                                            height={640}
                                            fetchPriority="high"
                                            decoding="async"
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />

                                        {/* Bottom overlay info bar */}
                                        <div className="absolute inset-x-3 bottom-3 p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-[#FFC99C]/80 shadow-lg flex items-center justify-between gap-2">
                                            <div>
                                                <div className="text-xs sm:text-sm font-black text-[#5F2142] leading-tight">
                                                    {mainCard.title}
                                                </div>
                                                <div className="text-[11px] text-gray-600 font-semibold">
                                                    {mainCard.subtitle}
                                                </div>
                                            </div>
                                            {mainCard.priceTag && (
                                                <span className="shrink-0 px-3 py-1.5 rounded-full bg-[#D86A33] text-white text-xs font-black shadow-xs group-hover:bg-[#5F2142] transition-colors">
                                                    {mainCard.priceTag}
                                                </span>
                                            )}
                                        </div>
                                    </Link>
                                </div>

                                {/* SATELLITE MINI-CARDS GRID (Visible on Mobile & Desktop) */}
                                {satelliteCards.length > 0 && (
                                <div className={`grid gap-2.5 sm:gap-3 mt-3 relative z-20 ${satelliteCards.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                                    {satelliteCards.map((satCard, idx) => (
                                        <div
                                            key={satCard.id}
                                            ref={idx === 0 ? satCard1Ref : idx === 1 ? satCard2Ref : undefined}
                                            className="will-change-transform"
                                        >
                                            <Link
                                                href={satCard.href}
                                                className="group flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/95 hover:bg-white border border-[#FFC99C] hover:border-[#D86A33] shadow-lg transition-all duration-300 hover:-translate-y-0.5"
                                            >
                                                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-[#FFF4EB] border border-[#FFC99C]/60 shrink-0">
                                                    <img
                                                        src={satCard.imageSrc}
                                                        alt={satCard.imageAlt || satCard.title}
                                                        width={112}
                                                        height={112}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                    />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <span className="block text-[9px] font-black text-[#D86A33] uppercase tracking-wider truncate">
                                                        {satCard.badge}
                                                    </span>
                                                    <div className="text-xs font-black text-[#5F2142] truncate">
                                                        {satCard.title}
                                                    </div>
                                                    <div className="text-[10px] font-bold text-gray-500 truncate">
                                                        {satCard.priceTag}
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
