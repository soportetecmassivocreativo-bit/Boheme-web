import { getAppStateStrict, setAppState } from './turso';

export interface ClientShowcaseItem {
    id: string;
    clientName: string;
    specialty: string;
    location: string;
    /** Foto del cliente (Data URL base64, /uploads/..., o URL externa) */
    photoSrc: string;
    photoAlt: string;
    quote: string;
    rating?: number;
    product: {
        productId?: string;
        name: string;
        categoryLabel: string;
        price: string;
        href: string;
        imageSrc: string;
    };
    createdAt?: string;
}

export const TURSO_CLIENTS_KEY = 'boheme_client_showcase';

export const DEFAULT_CLIENT_SHOWCASE_ITEMS: ClientShowcaseItem[] = [
    {
        id: 'cliente-1',
        clientName: 'Dra. Camila R.',
        specialty: 'Pediatría',
        location: 'Coro, Falcón',
        photoSrc: '/cat_gorros.png',
        photoAlt: 'Cliente Boheme luciendo Gorro Quirúrgico Estampado',
        quote:
            'La tela es súper fresca para guardias largas y el ajuste queda perfecto. Los estampados siempre sacan una sonrisa a mis pacientes.',
        rating: 5,
        product: {
            name: 'Gorro Quirúrgico Estampado',
            categoryLabel: 'Gorros',
            price: 'Desde $8.00',
            href: '/categorias/gorros',
            imageSrc: '/cat_gorros.png',
        },
    },
    {
        id: 'cliente-2',
        clientName: 'Dr. Alejandro M.',
        specialty: 'Cirugía General',
        location: 'Caracas',
        photoSrc: '/cat_equipos.png',
        photoAlt: 'Cliente Boheme con equipos médicos de diagnóstico',
        quote:
            'Excelente atención y calidad en cada detalle. Pedí mis accesorios y equipo para el hospital y todo llegó impecable.',
        rating: 5,
        product: {
            name: 'Equipos de Diagnóstico',
            categoryLabel: 'Equipos Médicos',
            price: 'Ver catálogo',
            href: '/categorias/equipos-medicos',
            imageSrc: '/cat_equipos.png',
        },
    },
    {
        id: 'cliente-3',
        clientName: 'Od. Valentina P.',
        specialty: 'Odontología',
        location: 'Valencia',
        photoSrc: '/cat_accesorios.png',
        photoAlt: 'Cliente Boheme con Lanyard Personalizado y accesorios',
        quote:
            'Me encantó mi lanyard personalizado con mi nombre y especialidad. Los colores del estampado se ven increíbles.',
        rating: 5,
        product: {
            name: 'Lanyard Personalizado',
            categoryLabel: 'Lanyards',
            price: 'Desde $3.00',
            href: '/categorias/lanyards',
            imageSrc: '/cat_accesorios.png',
        },
    },
    {
        id: 'cliente-4',
        clientName: 'Lic. Sofía G.',
        specialty: 'Enfermería',
        location: 'Maracaibo',
        photoSrc: '/hero_bg.png',
        photoAlt: 'Cliente Boheme con accesorios esenciales de guardia',
        quote:
            'Todo lo que necesito para mis turnos en un solo lugar. Calidad de primera, súper cómodos y con envío rápido.',
        rating: 5,
        product: {
            name: 'Accesorios de Guardia',
            categoryLabel: 'Accesorios',
            price: 'Desde $2.00',
            href: '/categorias/accesorios-medicos',
            imageSrc: '/cat_accesorios.png',
        },
    },
];

// In-memory cache with 45s TTL for fast SSR & API reads
let inMemoryClients: ClientShowcaseItem[] | null = null;
let lastClientsSyncTime = 0;
const CLIENTS_TTL_MS = 45_000;

export async function getClientShowcaseItems(force = false): Promise<ClientShowcaseItem[]> {
    const now = Date.now();
    if (!force && inMemoryClients !== null && now - lastClientsSyncTime < CLIENTS_TTL_MS) {
        return inMemoryClients;
    }
    const res = await getAppStateStrict<ClientShowcaseItem[]>(TURSO_CLIENTS_KEY);
    if (res.ok && res.found && Array.isArray(res.value)) {
        inMemoryClients = res.value;
        lastClientsSyncTime = now;
        return res.value;
    }
    if (inMemoryClients !== null) {
        return inMemoryClients;
    }
    if (res.ok && !res.found) {
        lastClientsSyncTime = now;
    }
    return DEFAULT_CLIENT_SHOWCASE_ITEMS;
}

export async function saveClientShowcaseItems(items: ClientShowcaseItem[]): Promise<boolean> {
    inMemoryClients = items;
    lastClientsSyncTime = Date.now();
    const saved = await setAppState<ClientShowcaseItem[]>(TURSO_CLIENTS_KEY, items);
    return saved;
}
