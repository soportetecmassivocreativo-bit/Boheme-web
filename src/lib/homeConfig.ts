import { getAppStateStrict, setAppState } from './turso';
import { HERO_CONFIG } from './heroConfig';

export interface HomeSatelliteCard {
    id: string;
    imageSrc: string;
    imageAlt: string;
    badge: string;
    title: string;
    priceTag: string;
    href: string;
}

export interface HomeConfig {
    hero: {
        titlePrefix: string;
        rotatingWords: string[];
        titleConnector: string;
        subtitle: string;
        ctaLabel: string;
        ctaHref: string;
        mainCard: {
            imageSrc: string;
            imageAlt: string;
            title: string;
            subtitle: string;
            priceTag: string;
            href: string;
        };
        satelliteCards: HomeSatelliteCard[];
    };
    marqueeItems: string[];
    updatedAt?: string;
}

export const TURSO_HOME_CONFIG_KEY = 'boheme_home_config';

export const DEFAULT_HOME_CONFIG: HomeConfig = {
    hero: {
        titlePrefix: HERO_CONFIG.content.titlePrefix,
        rotatingWords: [...HERO_CONFIG.content.rotatingWords],
        titleConnector: HERO_CONFIG.content.titleConnector,
        subtitle: HERO_CONFIG.content.subtitle,
        ctaLabel: HERO_CONFIG.ctas.primary.label,
        ctaHref: HERO_CONFIG.ctas.primary.href,
        mainCard: {
            imageSrc: HERO_CONFIG.visuals.mainCard.imageSrc,
            imageAlt: HERO_CONFIG.visuals.mainCard.imageAlt,
            title: HERO_CONFIG.visuals.mainCard.title,
            subtitle: HERO_CONFIG.visuals.mainCard.subtitle,
            priceTag: HERO_CONFIG.visuals.mainCard.priceTag,
            href: HERO_CONFIG.visuals.mainCard.href,
        },
        satelliteCards: HERO_CONFIG.visuals.satelliteCards.map((c) => ({
            id: c.id,
            imageSrc: c.imageSrc,
            imageAlt: c.imageAlt,
            badge: c.badge,
            title: c.title,
            priceTag: c.priceTag,
            href: c.href,
        })),
    },
    marqueeItems: [
        'GORRITOS QUIRÚRGICOS',
        'LANYARDS PERSONALIZADOS',
        'ESTILO & COMODIDAD PRO',
        'ENVÍOS A TODA VENEZUELA',
        '100% HECHO CON AMOR',
        'ACCESORIOS ÚNICOS',
    ],
};

let memoryHomeConfig: HomeConfig = DEFAULT_HOME_CONFIG;
let lastHomeConfigSync = 0;
const HOME_CONFIG_TTL_MS = 60_000;

function normalizeHomeConfig(raw: Partial<HomeConfig> | null | undefined): HomeConfig {
    if (!raw || typeof raw !== 'object') return DEFAULT_HOME_CONFIG;
    const rawHero = raw.hero || ({} as Partial<HomeConfig['hero']>);
    const rawMain = rawHero.mainCard || ({} as Partial<HomeConfig['hero']['mainCard']>);
    const rotatingWords =
        Array.isArray(rawHero.rotatingWords) && rawHero.rotatingWords.length > 0
            ? rawHero.rotatingWords.map((w) => String(w).trim()).filter(Boolean)
            : DEFAULT_HOME_CONFIG.hero.rotatingWords;

    const satelliteCards = Array.isArray(rawHero.satelliteCards)
        ? rawHero.satelliteCards.map((c, idx) => ({
              id: String(c?.id || `sat-${idx + 1}`),
              imageSrc: String(c?.imageSrc || '/cat_accesorios.png'),
              imageAlt: String(c?.imageAlt || c?.title || 'Producto BOHEME'),
              badge: String(c?.badge || ''),
              title: String(c?.title || 'Producto'),
              priceTag: String(c?.priceTag || ''),
              href: String(c?.href || '/categorias/gorros'),
          }))
        : DEFAULT_HOME_CONFIG.hero.satelliteCards;

    const marqueeItems =
        Array.isArray(raw.marqueeItems) && raw.marqueeItems.length > 0
            ? raw.marqueeItems.map((m) => String(m).trim()).filter(Boolean)
            : DEFAULT_HOME_CONFIG.marqueeItems;

    return {
        hero: {
            titlePrefix: String(rawHero.titlePrefix ?? DEFAULT_HOME_CONFIG.hero.titlePrefix),
            rotatingWords: rotatingWords.length > 0 ? rotatingWords : DEFAULT_HOME_CONFIG.hero.rotatingWords,
            titleConnector: String(rawHero.titleConnector ?? DEFAULT_HOME_CONFIG.hero.titleConnector),
            subtitle: String(rawHero.subtitle ?? DEFAULT_HOME_CONFIG.hero.subtitle),
            ctaLabel: String(rawHero.ctaLabel ?? DEFAULT_HOME_CONFIG.hero.ctaLabel),
            ctaHref: String(rawHero.ctaHref ?? DEFAULT_HOME_CONFIG.hero.ctaHref),
            mainCard: {
                imageSrc: String(rawMain.imageSrc || DEFAULT_HOME_CONFIG.hero.mainCard.imageSrc),
                imageAlt: String(rawMain.imageAlt || rawMain.title || DEFAULT_HOME_CONFIG.hero.mainCard.imageAlt),
                title: String(rawMain.title ?? DEFAULT_HOME_CONFIG.hero.mainCard.title),
                subtitle: String(rawMain.subtitle ?? DEFAULT_HOME_CONFIG.hero.mainCard.subtitle),
                priceTag: String(rawMain.priceTag ?? DEFAULT_HOME_CONFIG.hero.mainCard.priceTag),
                href: String(rawMain.href || DEFAULT_HOME_CONFIG.hero.mainCard.href),
            },
            satelliteCards,
        },
        marqueeItems,
        updatedAt: raw.updatedAt,
    };
}

export async function getHomeConfig(force = false): Promise<HomeConfig> {
    const now = Date.now();
    if (!force && lastHomeConfigSync > 0 && now - lastHomeConfigSync < HOME_CONFIG_TTL_MS) {
        return memoryHomeConfig;
    }
    try {
        const res = await getAppStateStrict<HomeConfig>(TURSO_HOME_CONFIG_KEY);
        if (res.ok && res.found && res.value && typeof res.value === 'object') {
            memoryHomeConfig = normalizeHomeConfig(res.value);
            lastHomeConfigSync = now;
            return memoryHomeConfig;
        }
        if (res.ok && !res.found) {
            lastHomeConfigSync = now;
        }
    } catch {
        // Fallback to memory/default without overwriting Turso
    }
    return memoryHomeConfig;
}

export async function saveHomeConfig(updates: Partial<HomeConfig>): Promise<HomeConfig> {
    const normalized = normalizeHomeConfig({
        ...updates,
        updatedAt: new Date().toISOString(),
    });
    memoryHomeConfig = normalized;
    lastHomeConfigSync = Date.now();
    await setAppState<HomeConfig>(TURSO_HOME_CONFIG_KEY, normalized);
    return normalized;
}
