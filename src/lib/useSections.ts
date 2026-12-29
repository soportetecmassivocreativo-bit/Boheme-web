'use client';

import { useState, useEffect } from 'react';
import { CATEGORIES, CategoryInfo, getOrderedSections } from '@/lib/db';

const DEFAULT_ORDERED_SECTIONS: CategoryInfo[] = getOrderedSections(CATEGORIES);

let cachedSections: CategoryInfo[] | null = null;
let inflightPromise: Promise<CategoryInfo[]> | null = null;

async function fetchLiveSections(force = false): Promise<CategoryInfo[]> {
    if (!force && cachedSections) return cachedSections;
    if (!force && inflightPromise) return inflightPromise;

    inflightPromise = fetch('/api/sections', { cache: 'no-store' })
        .then(async (res) => {
            if (!res.ok) return cachedSections || DEFAULT_ORDERED_SECTIONS;
            const data = await res.json();
            if (Array.isArray(data.sections) && data.sections.length > 0) {
                cachedSections = data.sections;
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
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('boheme:sections-updated', { detail: sections }));
    }
}

export function useSections(): CategoryInfo[] {
    const [sections, setSections] = useState<CategoryInfo[]>(
        cachedSections || DEFAULT_ORDERED_SECTIONS
    );

    useEffect(() => {
        let active = true;
        fetchLiveSections(true).then((live) => {
            if (active && Array.isArray(live) && live.length > 0) {
                setSections(live);
            }
        });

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
    }, []);

    return sections;
}
