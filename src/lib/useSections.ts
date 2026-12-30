'use client';

import { useState, useEffect } from 'react';
import { CATEGORIES, CategoryInfo, getOrderedSections } from '@/lib/db';

const DEFAULT_ORDERED_SECTIONS: CategoryInfo[] = getOrderedSections(CATEGORIES);

let cachedSections: CategoryInfo[] | null = null;
let cachedAt = 0;
let inflightPromise: Promise<CategoryInfo[]> | null = null;
const CLIENT_CACHE_TTL_MS = 60_000;

async function fetchLiveSections(force = false): Promise<CategoryInfo[]> {
    const now = Date.now();
    if (!force && cachedSections && now - cachedAt < CLIENT_CACHE_TTL_MS) {
        return cachedSections;
    }
    if (!force && inflightPromise) return inflightPromise;

    inflightPromise = fetch('/api/sections', { cache: 'no-store' })
        .then(async (res) => {
            if (!res.ok) return cachedSections || DEFAULT_ORDERED_SECTIONS;
            const data = await res.json();
            if (Array.isArray(data.sections) && data.sections.length > 0) {
                cachedSections = data.sections;
                cachedAt = Date.now();
                return data.sections as CategoryInfo[];
            }
            return cachedSections || DEFAULT_ORDERED_SECTIONS;
        })
        .catch(() => cachedSections || DEFAULT_ORDERED_SECTIONS)
        .finally(() => {
            inflightPromise = null;
        });

    return inflightPromise;
}

export function broadcastSectionsUpdate(sections: CategoryInfo[]) {
    cachedSections = sections;
    cachedAt = Date.now();
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('boheme:sections-updated', { detail: sections }));
    }
}

export function useSections(initialSections?: CategoryInfo[]): CategoryInfo[] {
    if (initialSections && initialSections.length > 0 && !cachedSections) {
        cachedSections = initialSections;
        cachedAt = Date.now();
    }

    const [sections, setSections] = useState<CategoryInfo[]>(
        initialSections && initialSections.length > 0
            ? initialSections
            : cachedSections || DEFAULT_ORDERED_SECTIONS
    );

    useEffect(() => {
        let active = true;
        if (initialSections && initialSections.length > 0) {
            cachedSections = initialSections;
            cachedAt = Date.now();
            setSections(initialSections);
        } else {
            fetchLiveSections(false).then((live) => {
                if (active && Array.isArray(live) && live.length > 0) {
                    setSections(live);
                }
            });
        }

        const handleUpdate = (e: Event) => {
            const custom = e as CustomEvent<CategoryInfo[]>;
            if (active && Array.isArray(custom.detail)) {
                setSections(custom.detail);
            }
        };
        window.addEventListener('boheme:sections-updated', handleUpdate);
        return () => {
            active = false;
            window.removeEventListener('boheme:sections-updated', handleUpdate);
        };
    }, [initialSections]);

    return sections;
}
