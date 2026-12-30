import { supabase, isSupabaseConfigured } from './supabase';

export interface Subcategory {
    id: number;
    name: string;
    subcategories?: string[];
}

export interface CategoryInfo {
    id: string;
    title: string;
    navLabel?: string;
    description: string;
    subtitle?: string;
    tag?: string;
    priceNote?: string;
    icon?: string;
    image?: string;
    order?: number;
    isSystem?: boolean;
    subcategories: Subcategory[];
}

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    image_url: string;
    categoria_slug: string;
    subcategoria_id?: number;
    subcategoria_nombre?: string;
    subcategoria_especial?: string; // Para Especiales: 'Reversible' | 'Cintillo' | 'Ponytail' | 'Coquette'
    type_color?: string;
    genero?: string;
    modelo?: string;
    cinta?: string;
    stock?: number;
    disponible?: boolean;
}

export const GORROS_ESPECIALES_SUBCATEGORIES = [
    'Reversible',
    'Cintillo',
    'Ponytail',
    'Coquette'
] as const;

export const GORROS_GENERO_OPTIONS = [
    {
        genero: 'Dama',
        icon: '👩',
        estilos: ['Lazo', 'Elástica', 'Tiras Abiertas']
    },
    {
        genero: 'Caballero',
        icon: '👨',
        estilos: ['Largo', 'Corto']
    }
] as const;

export const GORROS_ADICIONALES_OPTIONS = [
    { id: 'botones_tapabocas', label: 'Botones para tapabocas', price: 0.50, desc: 'Alivia la presión en las orejas' },
    { id: 'cinta_gruesa', label: 'Cinta gruesa', price: 0.50, desc: 'Mayor soporte y ajuste firme' },
    { id: 'protector_sudor', label: 'Protector de sudor', price: 0.50, desc: 'Banda frontal absorbente' },
    { id: 'ruedo', label: 'Ruedo', price: 0.50, desc: 'Acabado reforzado en el borde' }
] as const;

export const GORROS_DISENA_TU_IDEA_MODELS = [
    {
        id: 'Personalizado Clásico',
        label: 'Personalizado Clásico',
        price: 12.00,
        allowsGenderAndStyle: true,
        desc: 'Corte clásico personalizable para Dama o Caballero'
    },
    {
        id: 'Reversible',
        label: 'Especial Reversible',
        price: 11.00,
        allowsGenderAndStyle: true,
        desc: 'Doble vista combinable (Dama o Caballero)'
    },
    {
        id: 'Cintillo',
        label: 'Especial Cintillo',
        price: 10.50,
        allowsGenderAndStyle: false,
        desc: 'Exclusivo Dama • Con cintillo frontal anatómico'
    },
    {
        id: 'Ponytail',
        label: 'Especial Ponytail',
        price: 11.50,
        allowsGenderAndStyle: false,
        desc: 'Exclusivo Dama • Con bolsa posterior para cabello largo'
    },
    {
        id: 'Coquette',
        label: 'Especial Coquette',
        price: 12.00,
        allowsGenderAndStyle: false,
        desc: 'Exclusivo Dama • Edición Coquette con lazo satinado'
    }
] as const;

export function normalizeCategorySlug(slug: string): string {
    if (slug === 'gorros-quirurgicos') return 'gorros';
    return slug;
}

export function isEphemeralStockItem(p: { categoria_slug?: string; subcategoria_id?: number }): boolean {
    const slug = normalizeCategorySlug(p.categoria_slug || '');
    const subId = Number(p.subcategoria_id);
    return (slug === 'gorros' && subId === 70) || (slug === 'lanyards' && subId === 5);
}

// Category Configuration mapped exactly to production slug URLs
export const DEFAULT_SECTION_METADATA: Record<string, Omit<CategoryInfo, 'subcategories'>> = {
    'gorros': {
        id: 'gorros',
        title: 'Gorros Quirúrgicos',
        navLabel: 'Gorros',
        description: 'Explora nuestra colección de gorros quirúrgicos diseñados para brindarte confort y estilo en tu labor diaria.',
        subtitle: '100% Algodón • Frescos',
        tag: '★ TOP VENTAS',
        priceNote: 'Desde $8',
        icon: '🧢',
        image: '/cat_gorros.png',
        order: 0,
        isSystem: true
    },
    'lanyards': {
        id: 'lanyards',
        title: 'Lanyards',
        navLabel: 'Lanyards',
        description: 'Explora nuestra colección de lanyards diseñados para brindarte confort y estilo en tu labor diaria.',
        subtitle: 'Sublimados • Con Broche',
        tag: '★ PERSONALIZADOS',
        priceNote: 'Desde $3',
        icon: '🎀',
        image: '/cat_accesorios.png',
        order: 1,
        isSystem: true
    },
    'accesorios-medicos': {
        id: 'accesorios-medicos',
        title: 'Accesorios',
        navLabel: 'Accesorios',
        description: 'Explora nuestra colección de accesorios diseñados para brindarte confort y estilo en tu labor diaria.',
        subtitle: 'Tijeras, pines & koalas',
        tag: '★ ESENCIALES',
        priceNote: 'Desde $2',
        icon: '🩺',
        image: '/cat_accesorios.png',
        order: 2,
        isSystem: true
    },
    'equipos-medicos': {
        id: 'equipos-medicos',
        title: 'Equipos Médicos',
        navLabel: 'Equipos',
        description: 'Explora nuestra colección de equipos médicos diseñados para brindarte confort y estilo en tu labor diaria.',
        subtitle: 'Estetoscopios & tensión',
        tag: '★ PRECISIÓN',
        priceNote: 'Garantizados',
        icon: '⚡',
        image: '/cat_equipos.png',
        order: 3,
        isSystem: true
    },
    'productos-personalizados': {
        id: 'productos-personalizados',
        title: 'Productos Personalizados',
        navLabel: 'Personalizados',
        description: 'Explora nuestra colección de productos personalizados diseñados para brindarte confort y estilo en tu labor diaria.',
        subtitle: 'Con tu nombre & diseño',
        tag: '★ A TU MEDIDA',
        priceNote: 'Exclusivos',
        icon: '✨',
        image: '/cat_accesorios.png',
        order: 4,
        isSystem: true
    },
    'papeleria': {
        id: 'papeleria',
        title: 'Papelería',
        navLabel: 'Papelería',
        description: 'Explora nuestra colección de papelería diseñada para darle color, orden y estilo a tu jornada diaria.',
        subtitle: 'Agendas, libretas & notas',
        tag: '★ PAPELERÍA',
        priceNote: 'Explorar',
        icon: '📓',
        image: '/cat_accesorios.png',
        order: 5,
        isSystem: false
    }
};

export const CATEGORIES: Record<string, CategoryInfo> = {
    'gorros': {
        ...DEFAULT_SECTION_METADATA['gorros'],
        subcategories: [
            { id: 70, name: 'Stock', subcategories: [] },
            { id: 73, name: 'Básicos', subcategories: [] },
            { id: 71, name: 'Personalizados', subcategories: [] },
            { id: 72, name: 'Especiales', subcategories: ['Reversible', 'Cintillo', 'Ponytail', 'Coquette'] },
            { id: 74, name: 'Diseña tu idea', subcategories: [] }
        ]
    },
    'lanyards': {
        ...DEFAULT_SECTION_METADATA['lanyards'],
        subcategories: [
            { id: 5, name: 'Lanyards en stock', subcategories: [] },
            { id: 6, name: 'Lanyards personalizados', subcategories: [] },
            { id: 7, name: 'Portacarnet', subcategories: [] },
            { id: 75, name: 'Diseña tu idea', subcategories: [] }
        ]
    },
    'accesorios-medicos': {
        ...DEFAULT_SECTION_METADATA['accesorios-medicos'],
        subcategories: [
            { id: 10, name: 'Calculadoras' },
            { id: 201, name: 'Atomizadores' },
            { id: 202, name: 'Carpetas' },
            { id: 203, name: 'Diapasón' }
        ]
    },
    'equipos-medicos': {
        ...DEFAULT_SECTION_METADATA['equipos-medicos'],
        subcategories: []
    },
    'productos-personalizados': {
        ...DEFAULT_SECTION_METADATA['productos-personalizados'],
        subcategories: []
    },
    'papeleria': {
        ...DEFAULT_SECTION_METADATA['papeleria'],
        subcategories: []
    }
};

export function getOrderedSections(source: Record<string, CategoryInfo> = CATEGORIES): CategoryInfo[] {
    return Object.values(source).sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export function slugifySectionTitle(title: string): string {
    return title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);
}

export function getSubcategoryName(categoriaSlug: string, subcategoriaId?: number): string {
    loadCategoriesFromDisk(false);
    const cat = CATEGORIES[categoriaSlug];
    if (!cat) return 'General';
    if (subcategoriaId !== undefined) {
        const mappedId = (categoriaSlug === 'accesorios-medicos' && Number(subcategoriaId) === 11) ? 10 : Number(subcategoriaId);
        const sub = cat.subcategories.find(s => s.id === mappedId);
        if (sub) return sub.name;
    }
    return cat.subcategories[0]?.name || 'General';
}

export function enrichProductWithCategoryName(p: Product): Product {
    loadCategoriesFromDisk(false);
    const slug = normalizeCategorySlug(p.categoria_slug);
    const cat = CATEGORIES[slug];
    if (!cat || p.subcategoria_id === undefined || p.subcategoria_id === null || Number(p.subcategoria_id) === 0) {
        const { subcategoria_nombre: _removed, ...rest } = p;
        return rest;
    }
    const mappedId = (slug === 'accesorios-medicos' && Number(p.subcategoria_id) === 11) ? 10 : Number(p.subcategoria_id);
    const matched = cat.subcategories.find(s => s.id === mappedId);
    if (matched) {
        return { ...p, subcategoria_nombre: matched.name };
    }
    const { subcategoria_nombre: _removed, ...rest } = p;
    return rest;
}

export function getSectionAndCategoryLabel(categoriaSlug: string, subcategoriaId?: number): {
    sectionTitle: string;
    categoryName: string;
    fullLabel: string;
} {
    const sectionTitle = CATEGORIES[categoriaSlug]?.title || categoriaSlug;
    const categoryName = getSubcategoryName(categoriaSlug, subcategoriaId);
    return {
        sectionTitle,
        categoryName,
        fullLabel: `${sectionTitle} • Categoría: ${categoryName}`
    };
}

// Static Mock Products matching production data
let MOCK_PRODUCTS: Product[] = [
    {
        id: '1',
        name: 'Cinta Métrica Retractil',
        description: 'Basica | Largo: 150cm Colores variados (Consultar)',
        price: 2,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '2',
        name: 'Adipometro',
        description: 'Plastico | Generico. Instrumento para la medición del porcentaje de grasa corporal. Rango de Medición: 0-70mm. Colores: Negro, Blanco y Rosado',
        price: 5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '3',
        name: 'Calculadora Portatil Casio',
        description: 'Modelo Casio. Colores: Negro, Rosado, Blanco, Azul. Medidas: 11,8×6,9×1,8cm',
        price: 8,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 10
    },
    {
        id: '4',
        name: 'Calculadora Portatil Economica',
        description: 'Modelo sencillo y funcional. Color: Negro',
        price: 4,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 10
    },
    {
        id: '5',
        name: 'Mini Calculadora Llavero',
        description: 'Colores varían según disponibilidad (Consultar). Tamaño: 5,5x8,6x0,8cm',
        price: 3,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 10
    },
    {
        id: '6',
        name: 'Carpeta Portadocumento Básica',
        description: 'Apertura frontal. Colores: Variados (Consultar disponibilidad). Tamaño: A4 (23,7X36cm). Capacidad: 100 hojas',
        price: 5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 202
    },
    {
        id: '7',
        name: 'Carpeta Portadocumento Con Almacenamiento',
        description: 'Apertura Lateral. Modelo con almacenamiento inferior. Colores: Variados. Tamaño: Carta',
        price: 8,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 202
    },
    {
        id: '8',
        name: 'Caliper EKG Profesional',
        description: 'Instrumento de precisión para medir intervalos y distancias entre ondas en un electrocardiograma. Colores: Negro, rosado, azul (Consultar Disponibilidad). Tamaño: 12cm de largo.',
        price: 10,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '9',
        name: 'Diapason Unidad | 128 HZ',
        description: 'Con Sordina. Colores: Plateado, Dorado, Azul, Rosado. Incluye martillo. Tamaño: 17,5cm',
        price: 12,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 203
    },
    {
        id: '10',
        name: 'Diapason Set | 128HZ',
        description: 'Cada diapasón incluye un martillo de madera con cabeza de goma, llave Allen, paño y estuche de terciopelo.',
        price: 25,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 203
    },
    {
        id: '11',
        name: 'Martillo Neurologico Taylor',
        description: 'Ideal para exploración de reflejos. Colores: Negro, rojo, azul, rosado. Tamaño: 18,5cm',
        price: 6,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '12',
        name: 'Martillo Neurologico Buck',
        description: 'Función 3 en 1: Pruebas de reflejos, sensibilidad al dolor y tacto fino. Incluye martillo, aguja y pincel.',
        price: 10,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '13',
        name: 'Martillo Neurologico Set',
        description: 'Contenido del Kit: Martillo Babinski, Martillo cuadrado Queen, Rueda wartenberg, Martillo buck, Martillo tromner reflex.',
        price: 22,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '14',
        name: 'Estuche Estetoscopio Littmann',
        description: 'Util para Littmann y otros modelos. Bolsillo interno de malla. Colores: Variados',
        price: 18,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '15',
        name: 'Goniometro Plastico | 360°',
        description: 'Modelo de 360 grados de 6, 8 o 12 pulgadas.',
        price: 5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '16',
        name: 'Atomizador Alcohol Portatil',
        description: 'Capacidad: 50ml. Colores: Variados (Consultar disponibilidad)',
        price: 2,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 201
    },
    {
        id: '17',
        name: 'Atomizador Perfume 5ml | Recargable',
        description: 'Ideal para llevar tu perfume preferido a todo lugar. Capacidad: 5ml. Colores variados.',
        price: 3,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos',
        subcategoria_id: 201
    },
    {
        id: '18',
        name: 'Maxi Koala Medico',
        description: 'Materiales resistentes y lavables (nylon/poliéster). Múltiples compartimentos organizados y soportes elásticos.',
        price: 15,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '19',
        name: 'Koala Clasico Medico',
        description: 'Koala médico talla L. Múltiples bolsillos y compartimentos con cremallera.',
        price: 10,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '20',
        name: 'Koala Enfermeria Riñonera',
        description: 'Excelente para organizar e instrumentar rápido durante guardias y prácticas. Talla L.',
        price: 12,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '21',
        name: 'Pad de Practica Silicon | Clinical',
        description: 'Pad de sutura de silicona para practicar tus técnicas preferidas. 3 capas de piel. Medidas: 12x17x1,3 cm',
        price: 12,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '22',
        name: 'Kit de Sutura 5 Piezas',
        description: 'Contiene: 01 Piel sintética, Tijera de iris, Pinza de disección con diente, Mango de bisturí, Pinza hemostasia curva, Porta aguja, suturas y bisturíes.',
        price: 20,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '23',
        name: 'Kit de Sutura Avanzado 11 Piezas',
        description: 'Kit profesional de acero inoxidable: Tijera iris, Pinzas de disección, Mangos, Pinza hemostática, Sonda acanalada, bisturí y suturas de nylon.',
        price: 35,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '24',
        name: 'Torniquete Automatico',
        description: 'Sistema de bloqueo y liberación rápida. Medida: 40cm. Elástico y cómodo.',
        price: 4,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '25',
        name: 'Torniquete Goma Plano',
        description: 'Torniquete de liga de alta elasticidad. Medidas: 45x2.5cm. Color: Azul',
        price: 2,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '26',
        name: 'Rompeampolla Plastico Animado',
        description: 'Modelos animados divertidos impresos en 3D para romper ampollas sin riesgo.',
        price: 3,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '27',
        name: 'Rompeampolla Silicon Premium',
        description: 'Modelos de silicona premium suave y flexible. Diseños surtidos.',
        price: 4,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '28',
        name: 'Tijera Extricación / Trauma',
        description: 'Tijera de trauma de alta resistencia para cortar ropa y vendajes. Medidas: 15cm o 19cm.',
        price: 6,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '29',
        name: 'Rompeampolla Básico',
        description: 'Protector ergonómico básico para apertura segura de ampollas de vidrio.',
        price: 2,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '30',
        name: 'Llaveros Animados Salud',
        description: 'Llaveros temáticos con figuras animadas del área de la salud.',
        price: 3,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '31',
        name: 'Tinta para Sello',
        description: 'Frasco de tinta de secado rápido para sellos automáticos profesionales.',
        price: 3,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '32',
        name: 'Pines para Bata',
        description: 'Pines metálicos esmaltados con motivos de salud para decorar tu bata o uniforme.',
        price: 3,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '33',
        name: 'Pines Estetoscopio',
        description: 'Charms y pines decorativos ajustables para personalizar la manguera de tu estetoscopio.',
        price: 3,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '34',
        name: 'Estuche Oxímetro',
        description: 'Funda protectora rígida con cierre para resguardar tu oxímetro de pulso.',
        price: 5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },
    {
        id: '35',
        name: 'Mesa para Laptop',
        description: 'Mesa plegable portátil multiuso ideal para estudio, guardia o trabajo en casa.',
        price: 18,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'accesorios-medicos'
    },

    // ==========================================
    // GORROS QUIRÚRGICOS
    // Categorías en orden: 70 - Stock, 73 - Básicos, 71 - Personalizados, 72 - Especiales (Reversible, Cintillo, Ponytail, Coquette)
    // ==========================================
    {
        id: '101',
        name: 'Gorro Quirúrgico Flores Boheme',
        description: '100% Algodón transpirable en stock listo para entrega inmediata. Diseño floral exclusivo de nuestra colección.',
        price: 8,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 70
    },
    {
        id: '102',
        name: 'Gorro Quirófano Antifluido Azul Profundo',
        description: 'Tejido antifluido repelente de líquidos en stock. Máxima frescura, suavidad y durabilidad para largas jornadas de turno.',
        price: 9,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 70
    },
    {
        id: '103',
        name: 'Gorro Quirúrgico Butterfly Pastel',
        description: 'Confeccionado en tela suave y liviana con estampado de mariposas en tonos pastel. Disponible en stock.',
        price: 8.5,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 70
    },
    {
        id: '105',
        name: 'Gorro Básico Unicolor Azul Quirófano',
        description: 'Gorro básico clásico unicolor de corte ergonómico, ideal para guardias clínicas y quirúrgicas.',
        price: 7.5,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 73
    },
    {
        id: '106',
        name: 'Gorro Básico Unicolor Borgoña Boheme',
        description: 'Modelo básico minimalista en tono borgoña institucional. Tela fresca de secado rápido y alta resistencia.',
        price: 7.5,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 73
    },
    {
        id: '107',
        name: 'Gorro Personalizado con Nombre & Diseño',
        description: 'Personalizado a tu medida: incluye tu nombre y texto libre con los detalles o motivos que desees agregar.',
        price: 12,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 71
    },
    {
        id: '108',
        name: 'Gorro Personalizado Full Sublimación Exclusiva',
        description: 'Diseño temático exclusivo personalizado con tu nombre, texto libre y la identidad visual de tu especialidad.',
        price: 14,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 71
    },
    {
        id: '104',
        name: 'Gorro Especial Reversible Boheme',
        description: 'Gorro especial doble vista: un lado estampado artístico y reverso unicolor combinable para dos estilos en uno.',
        price: 11,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 72,
        subcategoria_especial: 'Reversible'
    },
    {
        id: '109',
        name: 'Gorro Especial con Cintillo Frontal Anatómico',
        description: 'Diseño especial con cintillo frontal acolchado de ajuste suave que estiliza y brinda soporte extra durante el turno.',
        price: 10.5,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 72,
        subcategoria_especial: 'Cintillo'
    },
    {
        id: '110',
        name: 'Gorro Especial Ponytail Cabello Largo',
        description: 'Diseñado especialmente con bolsa posterior y ajuste para coleta o cabello largo y abundante con total comodidad.',
        price: 11.5,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 72,
        subcategoria_especial: 'Ponytail'
    },
    {
        id: '111',
        name: 'Gorro Especial Coquette con Lazo Satinado',
        description: 'Edición especial Coquette con delicados detalles románticos, caída suave y acabados de alta costura médica.',
        price: 12,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 72,
        subcategoria_especial: 'Coquette'
    },
    {
        id: '112',
        name: 'Diseña tu idea',
        description: 'Elige entre modelo personalizado clásico o modelos especiales (Reversible, Cintillo, Ponytail, Coquette) con precio adaptado, adicionales, nombre, texto libre y hasta 5 fotos de referencia.',
        price: 12,
        image_url: '/cat_gorros.png',
        categoria_slug: 'gorros',
        subcategoria_id: 74
    },

    // ==========================================
    // LANYARDS (Subcategories: 5 - Básicos, 6 - Personalizados, 7 - Portacarnet)
    // ==========================================
    {
        id: '201',
        name: 'Lanyard Clásico Boheme con Gancho',
        description: 'Cinta satinada de 2cm con broche de seguridad antipánico y mosquetón metálico reforzado para llaves y carnet.',
        price: 3,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'lanyards',
        subcategoria_id: 5
    },
    {
        id: '202',
        name: 'Lanyard Sublimado Colores Pastel',
        description: 'Estampado textil doble vista en tonos pasteles. Suave al tacto con el cuello, hipoalergénico y lavable.',
        price: 4,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'lanyards',
        subcategoria_id: 5
    },
    {
        id: '203',
        name: 'Lanyard Portallaves y Tijera Reforzado',
        description: 'Diseño especial con doble sujeción para cargar credencial, llaves de locker y tijeras de trauma de forma segura.',
        price: 4.5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'lanyards',
        subcategoria_id: 5
    },
    {
        id: '204',
        name: 'Lanyard Personalizado Nombre & Servicio',
        description: 'Personalizado con tu nombre, servicio hospitalario, universidad o institución médica. Consulta colores disponibles.',
        price: 5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'lanyards',
        subcategoria_id: 6
    },
    {
        id: '205',
        name: 'Portacarnet Rígido Acrílico Transparente',
        description: 'Protector de credencial en acrílico transparente de alta resistencia. Protege de derrames y dobleces.',
        price: 2,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'lanyards',
        subcategoria_id: 7
    },
    {
        id: '206',
        name: 'Portacarnet Retráctil Yoyo con Pin Médico',
        description: 'Yoyo retráctil de 60cm con clip metálico para el bolsillo y motivo temático en relieve (Estetoscopio / Jeringa).',
        price: 3.5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'lanyards',
        subcategoria_id: 7
    },
    {
        id: '207',
        name: 'Diseña tu idea',
        description: 'Crea tu lanyard personalizado con el diseño que desees: indica nombre, texto libre y adjunta hasta 5 imágenes de referencia.',
        price: 5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'lanyards',
        subcategoria_id: 75
    },

    // ==========================================
    // EQUIPOS MÉDICOS
    // ==========================================
    {
        id: '301',
        name: 'Estetoscopio Doble Campana Profesional',
        description: 'Excelente acústica para auscultación cardíaca y pulmonar. Olivas blandas ergonómicas y campana de acero inoxidable.',
        price: 25,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '302',
        name: 'Estetoscopio Clínico Liviano',
        description: 'Modelo ligero ideal para estudiantes, enfermería y uso diario de rutina. Alta sensibilidad acústica.',
        price: 16,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '303',
        name: 'Tensiómetro Manual con Brazalete Adulto',
        description: 'Kit de tensiómetro aneroide con manómetro de precisión, perilla con válvula de liberación y estuche protector.',
        price: 22,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '304',
        name: 'Tensiómetro Digital Automático de Brazo',
        description: 'Medición precisa de presión arterial y frecuencia cardíaca con pantalla LCD grande retroiluminada y memoria de lecturas.',
        price: 30,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '305',
        name: 'Linterna Pupilar Médica LED con Escala',
        description: 'Linterna de diagnóstico tipo bolígrafo con luz blanca LED, clip metálico y escala de dilatación pupilar impresa.',
        price: 5,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '306',
        name: 'Oxímetro de Pulso Digital OLED Portátil',
        description: 'Mide SpO2 (oxígeno en sangre) y pulso en tiempo real. Pantalla OLED multidireccional con curva pletismográfica.',
        price: 15,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '307',
        name: 'Termómetro Digital Rápido con Punta Flexible',
        description: 'Lectura precisa en 10 segundos con alarma de fiebre y memoria de última medición. Punta flexible lavable.',
        price: 6,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '308',
        name: 'Doppler Fetal Portátil con Pantalla LCD',
        description: 'Detector de latidos fetales portátil de alta sensibilidad sonora con altavoz integrado y display digital.',
        price: 38,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '309',
        name: 'Tensiómetro Manual Doble Campana Colores',
        description: 'Kit completo de tensiómetro manual aneroide junto con estetoscopio doble campana en colores variados.',
        price: 26,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '310',
        name: 'Tensiómetro Digital de Muñeca',
        description: 'Monitor automático compacto de presión arterial y pulso para muñeca con estuche rígido portátil.',
        price: 22,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '311',
        name: 'Otoscopio Básico',
        description: 'Otoscopio de diagnóstico con iluminación LED brillante y juego de espéculos reutilizables de distintos tamaños.',
        price: 25,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '312',
        name: 'Otoscopio Profesional',
        description: 'Otoscopio clínico de fibra óptica con lente de aumento giratoria y estuche protector de alta durabilidad.',
        price: 45,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '313',
        name: 'Linterna Frontal',
        description: 'Linterna frontal médica recargable con banda elástica ajustable y enfoque de luz blanca directa.',
        price: 12,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '314',
        name: 'Glucómetro',
        description: 'Medidor digital rápido de glucosa en sangre con pantalla de alta visibilidad y estuche organizador.',
        price: 20,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '315',
        name: 'Oxímetro Adulto Recargable',
        description: 'Oxímetro de pulso digital con batería recargable por USB, pantalla OLED y alarma configurable.',
        price: 20,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '316',
        name: 'Oxímetro Pediátrico',
        description: 'Oxímetro de pulso diseñado especialmente con sensor anatómico pediátrico e infantil de lectura rápida.',
        price: 22,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '317',
        name: 'Nebulizador Portátil',
        description: 'Nebulizador ultrasónico malla mesh silencioso, compacto y portátil para adultos y niños.',
        price: 25,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '318',
        name: 'Nebulizador de Compresor',
        description: 'Nebulizador de compresor de pistón de uso continuo con kit completo de mascarilla adulto y pediátrica.',
        price: 38,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },
    {
        id: '319',
        name: 'Termómetro Digital Animado',
        description: 'Termómetro clínico digital con punta flexible y diseño animado ideal para pediatría.',
        price: 8,
        image_url: '/cat_equipos.png',
        categoria_slug: 'equipos-medicos'
    },

    // ==========================================
    // PRODUCTOS PERSONALIZADOS
    // ==========================================
    {
        id: '401',
        name: 'Franelas con estampado DTF',
        description: '100% Algodón peinado suave con estampado DTF de alta definición. Personalizable con nombre, carrera, fotos o frases médicas.',
        price: 15,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '402',
        name: 'Totebag',
        description: 'Bolsa ecológica de tela canvas reforzada, espaciosa para libros, uniforme, estetoscopio y pertenencias de guardia.',
        price: 10,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '403',
        name: 'Cartucheras',
        description: 'Estuche compacto personalizado con compartimentos para bolígrafos, linterna pupilar, tijera de trauma y termómetro.',
        price: 8,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '404',
        name: 'Llaveros acrílicos',
        description: 'Llavero personalizado cortado en acrílico cristal con acabado brillante, nombre e ilustración a elección.',
        price: 3.5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '405',
        name: 'Minilibretas',
        description: 'Cuaderno de bolsillo con espiral, tapas duras personalizadas e información de referencia rápida para guardias.',
        price: 4,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '406',
        name: 'Cojines',
        description: 'Cojín mullido personalizado con motivos, nombres o fotos a elección. Ideal para descanso o consultorio.',
        price: 12,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '407',
        name: 'Peluches',
        description: 'Tiernos peluches personalizados con bata o uniforme médico y nombre estampado a elección.',
        price: 14,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '408',
        name: 'Delantales',
        description: 'Delantal clínico y profesional resistente, personalizado con tu nombre, logo, texto libre o diseño especial.',
        price: 15,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '409',
        name: 'Pañoletas',
        description: 'Pañoleta multifuncional de tela suave con estampado personalizado, ideal para complementar tu estilo diario.',
        price: 6,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    },
    {
        id: '410',
        name: 'Fotos polaroid',
        description: 'Set de fotografías estilo Polaroid personalizadas con tus mejores momentos, frases o dedicatorias.',
        price: 5,
        image_url: '/cat_accesorios.png',
        categoria_slug: 'productos-personalizados'
    }
];

// Circuit breaker, in-memory cache & single-flight deduplication to prevent DB saturation under 100+ concurrent users
let supabaseCircuitTripped = false;
let lastTripTime = 0;
const CIRCUIT_RESET_MS = 60000; // Wait 60s before retrying database if it fails

export interface PaginationMeta {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

let cachedRemoteProducts: Product[] | null = null;
let lastProductsCacheTime = 0;
const PRODUCTS_CACHE_TTL_MS = 3000; // 3s RAM cache: absorbs concurrent bursts while reflecting Admin edits immediately
let inflightProductsPromise: Promise<Product[]> | null = null;

const categoryProductsCache = new Map<string, { products: Product[]; timestamp: number }>();
const inflightCategoryPromises = new Map<string, Promise<Product[]>>();

export function invalidateProductsCache() {
    cachedRemoteProducts = null;
    lastProductsCacheTime = 0;
    categoryProductsCache.clear();
}

async function executeWithTimeout<T>(promise: Promise<T>, timeoutMs = 1500): Promise<T> {
    let timeoutId: NodeJS.Timeout;
    const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('Database query timed out')), timeoutMs);
    });
    try {
        return await Promise.race([promise, timeoutPromise]);
    } finally {
        clearTimeout(timeoutId!);
    }
}

function isCircuitOpen(): boolean {
    if (!supabaseCircuitTripped) return false;
    if (Date.now() - lastTripTime > CIRCUIT_RESET_MS) {
        supabaseCircuitTripped = false;
        return false;
    }
    return true;
}

function tripCircuit(err?: any) {
    supabaseCircuitTripped = true;
    lastTripTime = Date.now();
    console.warn('Supabase circuit breaker activated. Serving local catalog cache.', err?.message || err);
}

function mapRowToProduct(row: any): Product {
    return {
        id: String(row.id),
        name: String(row.name),
        description: String(row.description || ''),
        price: Number(row.price),
        image_url: String(row.image_url || ''),
        categoria_slug: String(row.categoria_slug),
        subcategoria_id: row.subcategoria_id ? Number(row.subcategoria_id) : undefined,
        subcategoria_especial: row.subcategoria_especial ? String(row.subcategoria_especial) : undefined,
        type_color: row.type_color ? String(row.type_color) : undefined,
        genero: row.genero ? String(row.genero) : undefined,
        modelo: row.modelo ? String(row.modelo) : undefined,
        cinta: row.cinta ? String(row.cinta) : undefined,
        stock: row.stock !== undefined ? Number(row.stock) : 20,
        disponible: row.disponible !== undefined ? Boolean(row.disponible) : true,
    };
}

/**
 * Single-flight + short TTL cached fetch of all catalog products (lightweight manifest URLs).
 * Uses relational Turso `CatalogProducts` table when configured (zero giant JSON blobs).
 */
async function getOrFetchCatalogProducts(force = false): Promise<Product[]> {
    loadCategoriesFromDisk(false);
    await syncCategoriesFromTurso(false);
    const now = Date.now();

    if (!force && cachedRemoteProducts && (now - lastProductsCacheTime < PRODUCTS_CACHE_TTL_MS)) {
        return cachedRemoteProducts.map(enrichProductWithCategoryName);
    }

    if (!force && inflightProductsPromise) {
        return inflightProductsPromise;
    }

    let fetchTask: Promise<Product[]> | null = null;
    fetchTask = (async () => {
        try {
            const turso = await import('@/lib/turso');
            if (turso.isTursoConfigured()) {
                await ensureCatalogProductsTableSeeded();
                const res = await turso.listCatalogProductsLight();
                if (res.ok) {
                    const active = res.products
                        .filter(p => !(isEphemeralStockItem(p) && p.stock !== undefined && Number(p.stock) <= 0))
                        .map(enrichProductWithCategoryName);
                    MOCK_PRODUCTS = active;
                    cachedRemoteProducts = active;
                    lastProductsCacheTime = Date.now();
                    return active;
                }
            }

            if (isSupabaseConfigured() && supabase && !isCircuitOpen()) {
                try {
                    const { data, error } = await executeWithTimeout(
                        supabase.from('products').select('*') as unknown as Promise<any>,
                        1500
                    );
                    if (error) {
                        tripCircuit(error);
                    } else if (data && data.length > 0) {
                        const mapped = data.map(mapRowToProduct).map(enrichProductWithCategoryName);
                        cachedRemoteProducts = mapped;
                        lastProductsCacheTime = Date.now();
                        return mapped;
                    }
                } catch (error) {
                    tripCircuit(error);
                }
            }

            loadProductsFromDisk(false);
            const activeLocalProducts = MOCK_PRODUCTS
                .filter(p => !(isEphemeralStockItem(p) && p.stock !== undefined && Number(p.stock) <= 0))
                .map(enrichProductWithCategoryName);
            cachedRemoteProducts = activeLocalProducts;
            lastProductsCacheTime = Date.now();
            return activeLocalProducts;
        } finally {
            if (inflightProductsPromise === fetchTask) {
                inflightProductsPromise = null;
            }
        }
    })();

    if (!force) {
        inflightProductsPromise = fetchTask;
    }
    return fetchTask;
}

/**
 * Fast per-category query: fetches ONLY the requested section from Turso CatalogProducts
 * without downloading unrelated categories or base64 image blobs.
 */
async function getOrFetchProductsForCategory(normalizedSlug: string): Promise<Product[]> {
    const now = Date.now();
    const cached = categoryProductsCache.get(normalizedSlug);
    if (cached && (now - cached.timestamp < PRODUCTS_CACHE_TTL_MS)) {
        return cached.products.map(enrichProductWithCategoryName);
    }

    const inflight = inflightCategoryPromises.get(normalizedSlug);
    if (inflight) {
        return inflight;
    }

    let task: Promise<Product[]> | null = null;
    task = (async () => {
        try {
            const turso = await import('@/lib/turso');
            if (turso.isTursoConfigured()) {
                await ensureCatalogProductsTableSeeded();
                const res = await turso.listCatalogProductsLight(normalizedSlug);
                if (res.ok) {
                    const active = res.products
                        .filter(p => !(isEphemeralStockItem(p) && p.stock !== undefined && Number(p.stock) <= 0))
                        .map(enrichProductWithCategoryName);
                    categoryProductsCache.set(normalizedSlug, { products: active, timestamp: Date.now() });
                    return active;
                }
            }
            const catalog = await getOrFetchCatalogProducts(false);
            const inCat = catalog.filter(p => normalizeCategorySlug(p.categoria_slug) === normalizedSlug);
            categoryProductsCache.set(normalizedSlug, { products: inCat, timestamp: Date.now() });
            return inCat;
        } finally {
            if (inflightCategoryPromises.get(normalizedSlug) === task) {
                inflightCategoryPromises.delete(normalizedSlug);
            }
        }
    })();

    inflightCategoryPromises.set(normalizedSlug, task);
    return task;
}

function quickImageVersionHash(str: string): string {
    let h = 2166136261;
    const len = str.length;
    const step = Math.max(1, Math.floor(len / 64));
    for (let i = 0; i < len; i += step) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return `${len.toString(36)}_${(h >>> 0).toString(36)}`;
}

function toLightweightStorefrontProduct(product: Product): Product {
    const raw = (product.image_url || '').trim();
    if (!raw || !raw.includes('data:image/')) {
        return product;
    }

    let imgs: string[];
    if (raw.startsWith('[')) {
        try {
            const parsed = JSON.parse(raw);
            imgs = Array.isArray(parsed) ? parsed.map(String) : [raw];
        } catch {
            imgs = [raw];
        }
    } else {
        imgs = [raw];
    }

    const mapped = imgs.map((img, idx) =>
        img.startsWith('data:image/')
            ? `/api/product-image/${encodeURIComponent(product.id)}/${idx}?v=${quickImageVersionHash(img)}`
            : img
    );

    return {
        ...product,
        image_url: mapped.length === 1 ? mapped[0] : JSON.stringify(mapped),
    };
}

export async function fetchCategoryProducts(
    categorySlug: string,
    subcategoryId?: number,
    options?: { page?: number; limit?: number; search?: string; especial?: string }
): Promise<{
    category: CategoryInfo | null;
    products: Product[];
    paginatedProducts: Product[];
    totalCategoryProducts: number;
    subcategoryCounts: Record<number, number>;
    especialCounts: Record<string, number>;
    pagination: PaginationMeta;
}> {
    loadCategoriesFromDisk(false);
    await syncCategoriesFromTurso(false);
    const normalizedSlug = normalizeCategorySlug(categorySlug);
    const category = CATEGORIES[normalizedSlug] || null;
    const page = Math.max(1, Number(options?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options?.limit) || 12));

    if (!category) {
        return {
            category: null,
            products: [],
            paginatedProducts: [],
            totalCategoryProducts: 0,
            subcategoryCounts: {},
            especialCounts: {},
            pagination: {
                page: 1,
                limit,
                totalItems: 0,
                totalPages: 1,
                hasNextPage: false,
                hasPrevPage: false
            }
        };
    }

    const allInCategory = await getOrFetchProductsForCategory(normalizedSlug);

    // Precompute counts per subcategory in O(N)
    const subcategoryCounts: Record<number, number> = {};
    const especialCounts: Record<string, number> = {};
    for (const p of allInCategory) {
        if (p.subcategoria_id !== undefined) {
            const subId = Number(p.subcategoria_id);
            subcategoryCounts[subId] = (subcategoryCounts[subId] || 0) + 1;
        }
        if (Number(p.subcategoria_id) === 72 && p.subcategoria_especial) {
            especialCounts[p.subcategoria_especial] = (especialCounts[p.subcategoria_especial] || 0) + 1;
        }
    }

    let filtered = subcategoryId
        ? allInCategory.filter(p => Number(p.subcategoria_id) === Number(subcategoryId))
        : allInCategory;

    if (options?.especial && options.especial.trim()) {
        const esp = options.especial.trim().toLowerCase();
        filtered = filtered.filter(p => (p.subcategoria_especial || '').toLowerCase() === esp);
    }

    if (options?.search && options.search.trim()) {
        const normalizeText = (txt: string) =>
            txt
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');
        const q = normalizeText(options.search.trim());
        filtered = filtered.filter(p => {
            const nameNorm = normalizeText(p.name || '');
            const descNorm = normalizeText(p.description || '');
            const subcatNorm = normalizeText(getSubcategoryName(normalizedSlug, p.subcategoria_id) || '');
            return nameNorm.includes(q) || descNorm.includes(q) || subcatNorm.includes(q);
        });
    }

    // Always sort alphabetically by product name across all sections
    filtered = [...filtered].sort((a, b) =>
        a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
    );

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const paginatedProducts = filtered
        .slice(startIdx, startIdx + limit)
        .map(toLightweightStorefrontProduct);

    return {
        category,
        products: filtered.map(toLightweightStorefrontProduct),
        paginatedProducts,
        totalCategoryProducts: allInCategory.length,
        subcategoryCounts,
        especialCounts,
        pagination: {
            page: safePage,
            limit,
            totalItems,
            totalPages,
            hasNextPage: safePage < totalPages,
            hasPrevPage: safePage > 1
        }
    };
}

export async function fetchAllProducts(force = false): Promise<Product[]> {
    const all = await getOrFetchCatalogProducts(force);
    return [...all].sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
}

export async function fetchPaginatedProducts(options?: {
    page?: number;
    limit?: number;
    categoria_slug?: string;
    subcategoria_id?: number;
    search?: string;
}): Promise<{ products: Product[]; pagination: PaginationMeta }> {
    const all = await getOrFetchCatalogProducts(false);
    let filtered = all;

    if (options?.categoria_slug && options.categoria_slug !== 'all') {
        filtered = filtered.filter(p => p.categoria_slug === options.categoria_slug);
    }
    if (options?.subcategoria_id !== undefined) {
        filtered = filtered.filter(p => Number(p.subcategoria_id) === Number(options.subcategoria_id));
    }
    if (options?.search && options.search.trim()) {
        const normalizeText = (txt: string) =>
            txt
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');
        const q = normalizeText(options.search.trim());
        filtered = filtered.filter(p => {
            const nameNorm = normalizeText(p.name || '');
            const descNorm = normalizeText(p.description || '');
            const subcatNorm = normalizeText(getSubcategoryName(p.categoria_slug, p.subcategoria_id) || '');
            return nameNorm.includes(q) || descNorm.includes(q) || subcatNorm.includes(q);
        });
    }

    const limit = Math.min(200, Math.max(1, Number(options?.limit) || 12));
    // Always sort alphabetically by product name across all sections
    filtered = [...filtered].sort((a, b) =>
        a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
    );

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const page = Math.min(Math.max(1, Number(options?.page) || 1), totalPages);
    const start = (page - 1) * limit;

    return {
        products: filtered.slice(start, start + limit),
        pagination: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        }
    };
}

export async function fetchProductById(id: string): Promise<Product | null> {
    const turso = await import('@/lib/turso');
    if (turso.isTursoConfigured()) {
        await ensureCatalogProductsTableSeeded();
        const row = await turso.getCatalogProductLightById(id);
        return row ? enrichProductWithCategoryName(row) : null;
    }
    const catalog = await getOrFetchCatalogProducts();
    return catalog.find(p => p.id === id) || null;
}

export async function createProduct(productData: Omit<Product, 'id'> & { id?: string }): Promise<Product> {
    await syncCategoriesFromTurso(false);
    const newProduct: Product = {
        id: productData.id || `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: productData.name,
        description: productData.description || '',
        price: Number(productData.price) || 0,
        image_url: productData.image_url || '/cat_gorros.png',
        categoria_slug: normalizeCategorySlug(productData.categoria_slug),
        subcategoria_id: productData.subcategoria_id ? Number(productData.subcategoria_id) : undefined,
        subcategoria_especial: productData.subcategoria_especial || undefined,
        type_color: productData.type_color,
        genero: productData.genero,
        modelo: productData.modelo,
        cinta: productData.cinta,
        stock: productData.stock !== undefined ? Number(productData.stock) : 20,
        disponible: productData.disponible !== undefined ? Boolean(productData.disponible) : true
    };

    const enrichedNew = enrichProductWithCategoryName(newProduct);

    const turso = await import('@/lib/turso');
    if (turso.isTursoConfigured()) {
        const ready = await ensureCatalogProductsTableSeeded();
        if (!ready) {
            throw new Error('No se pudo verificar la tabla de productos en la base de datos. Intenta de nuevo.');
        }
        // Atomic single-row INSERT: cannot touch or overwrite any other product
        const saved = await turso.insertCatalogProduct(enrichedNew);
        const enrichedSaved = enrichProductWithCategoryName(saved);
        MOCK_PRODUCTS = [enrichedSaved, ...MOCK_PRODUCTS.filter(p => p.id !== enrichedSaved.id)];
        invalidateProductsCache();
        return enrichedSaved;
    }

    if (isSupabaseConfigured() && supabase && !isCircuitOpen()) {
        try {
            const { data, error } = await executeWithTimeout(
                supabase.from('products').insert([enrichedNew]).select().single() as unknown as Promise<any>,
                2000
            );
            if (error) {
                tripCircuit(error);
            } else if (data) {
                enrichedNew.id = String(data.id);
            }
        } catch (error) {
            tripCircuit(error);
        }
    }

    MOCK_PRODUCTS.unshift(enrichedNew);
    invalidateProductsCache();
    scheduleSaveProductsToDisk();
    return enrichedNew;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    await syncCategoriesFromTurso(false);

    const turso = await import('@/lib/turso');
    if (turso.isTursoConfigured()) {
        const ready = await ensureCatalogProductsTableSeeded();
        if (!ready) {
            throw new Error('No se pudo verificar la tabla de productos en la base de datos. Intenta de nuevo.');
        }
        const existingLight = await turso.getCatalogProductLightById(id);
        if (!existingLight) return null;

        const nextSlug = normalizeCategorySlug(updates.categoria_slug || existingLight.categoria_slug);
        const nextSubId =
            'subcategoria_id' in updates
                ? (updates.subcategoria_id && Number(updates.subcategoria_id) > 0 ? Number(updates.subcategoria_id) : undefined)
                : existingLight.subcategoria_id;
        const nextStock =
            updates.stock !== undefined ? Number(updates.stock) : existingLight.stock;

        const candidateForEphemeral = {
            categoria_slug: nextSlug,
            subcategoria_id: nextSubId,
            stock: nextStock,
        };
        if (isEphemeralStockItem(candidateForEphemeral) && nextStock !== undefined && nextStock <= 0) {
            await turso.deleteCatalogProductRow(id);
            MOCK_PRODUCTS = MOCK_PRODUCTS.filter(p => p.id !== id);
            invalidateProductsCache();
            return { ...existingLight, ...updates, stock: nextStock };
        }

        const enrichedCandidate = enrichProductWithCategoryName({
            ...existingLight,
            ...updates,
            categoria_slug: nextSlug,
            subcategoria_id: nextSubId,
        });

        const safeUpdates: Partial<Product> = {
            ...updates,
            categoria_slug: nextSlug,
            subcategoria_nombre: enrichedCandidate.subcategoria_nombre,
        };
        if ('subcategoria_id' in updates) {
            safeUpdates.subcategoria_id = nextSubId;
        }

        // Atomic single-row UPDATE: resolves existing /api/product-image URLs and updates ONLY this row
        const saved = await turso.updateCatalogProductRow(id, safeUpdates);
        if (!saved) return null;

        const enrichedSaved = enrichProductWithCategoryName(saved);
        const idx = MOCK_PRODUCTS.findIndex(p => p.id === id);
        if (idx !== -1) {
            MOCK_PRODUCTS[idx] = enrichedSaved;
        } else {
            MOCK_PRODUCTS.unshift(enrichedSaved);
        }
        invalidateProductsCache();
        return enrichedSaved;
    }

    const existingIndex = MOCK_PRODUCTS.findIndex(p => p.id === id);
    if (isSupabaseConfigured() && supabase && !isCircuitOpen()) {
        try {
            const { error } = await executeWithTimeout(
                supabase.from('products').update(updates).eq('id', id) as unknown as Promise<any>,
                2000
            );
            if (error) {
                tripCircuit(error);
            }
        } catch (error) {
            tripCircuit(error);
        }
    }

    if (existingIndex !== -1) {
        const updatedProduct: Product = {
            ...MOCK_PRODUCTS[existingIndex],
            ...updates
        };
        if ('subcategoria_id' in updates && (!updates.subcategoria_id || Number(updates.subcategoria_id) <= 0)) {
            delete updatedProduct.subcategoria_id;
            delete updatedProduct.subcategoria_nombre;
        }
        if (isEphemeralStockItem(updatedProduct) && updatedProduct.stock !== undefined && Number(updatedProduct.stock) <= 0) {
            await deleteProduct(id);
            return updatedProduct;
        }
        const enrichedUpdated = enrichProductWithCategoryName(updatedProduct);
        MOCK_PRODUCTS[existingIndex] = enrichedUpdated;
        invalidateProductsCache();
        scheduleSaveProductsToDisk();
        return MOCK_PRODUCTS[existingIndex];
    }

    return null;
}

export async function deleteProduct(id: string): Promise<boolean> {
    await syncCategoriesFromTurso(false);

    const turso = await import('@/lib/turso');
    if (turso.isTursoConfigured()) {
        const ready = await ensureCatalogProductsTableSeeded();
        if (!ready) {
            throw new Error('No se pudo verificar la tabla de productos en la base de datos. Intenta de nuevo.');
        }
        // Atomic single-row DELETE
        const didDelete = await turso.deleteCatalogProductRow(id);
        if (didDelete) {
            MOCK_PRODUCTS = MOCK_PRODUCTS.filter(p => p.id !== id);
            invalidateProductsCache();
        }
        return didDelete;
    }

    if (isSupabaseConfigured() && supabase && !isCircuitOpen()) {
        try {
            const { error } = await executeWithTimeout(
                supabase.from('products').delete().eq('id', id) as unknown as Promise<any>,
                2000
            );
            if (error) {
                tripCircuit(error);
            }
        } catch (error) {
            tripCircuit(error);
        }
    }

    const initialLength = MOCK_PRODUCTS.length;
    MOCK_PRODUCTS = MOCK_PRODUCTS.filter(p => p.id !== id);
    const didDelete = MOCK_PRODUCTS.length < initialLength;
    if (didDelete) {
        invalidateProductsCache();
        scheduleSaveProductsToDisk();
    }
    return didDelete;
}

// ==========================================
// BILLING / ORDERS MODULE (Facturado & Pagos)
// ==========================================

export interface OrderItem {
    id?: string;
    name: string;
    price: number;
    quantity: number;
    image_url?: string;
    categoria_slug?: string;
    subcategoria_id?: number;
    subcategoria_especial?: string;
    genero?: string;
    modelo?: string;
    adicionales?: string[];
    recargo_adicionales?: number;
    is_personalizado?: boolean;
    nombre_personalizado?: string;
    especialidad_personalizada?: string;
    color_preferencia?: string;
    detalles_personalizados?: string;
    texto_personalizado?: string;
    imagenes_personalizadas?: string[];
    es_por_encargo?: boolean;
    stock_disponible?: number;
    // Taller / Production specific
    estado_taller?: string;
    notas_taller?: string;
}

export interface Order {
    id: string;
    numero_factura: string; // e.g. BHM-1001
    created_at: string; // ISO date string
    cliente_nombre: string;
    cliente_apellido: string;
    cliente_cedula: string;
    cliente_telefono: string;
    tipo_entrega: 'local' | 'nacional';
    direccion_entrega: string;
    empresa_envio?: string;
    estado?: string;
    ciudad?: string;
    persona_retira?: string;
    cedula_retira?: string;
    // Payment details
    metodo_pago: 'pago_movil' | 'binance' | string;
    nombre_metodo_pago?: string;
    banco_emisor?: string;
    telefono_o_email_emisor: string;
    referencia_pago: string;
    monto_usd: number;
    tasa_bcv: number;
    monto_bs: number;
    // Verification Status: por verificar, verificada, rechazada
    estado_pago: 'por_verificar' | 'verificada' | 'rechazada' | 'pendiente' | 'verificado' | 'rechazado';
    notas_admin?: string;
    // Items
    items: OrderItem[];
    es_manual?: boolean;
    // Taller & Pedidos Module Fields
    estado_taller?: string; // 'por_disenar', 'diseno_aprobado', 'en_imprenta', 'por_coser', 'por_embalar', 'por_enviar', 'enviado', 'por_entregar', 'entregado', 'pedido_solicitado'
    pedido_cerrado?: boolean;
    fecha_cierre?: string;
    numero_guia_envio?: string;
    notas_taller?: string;
    historial_taller?: Array<{
        estado: string;
        fecha: string;
        notas?: string;
    }>;
}

const IS_CLEAN_PRODUCTION =
    process.env.VERCEL_ENV === 'production' ||
    process.env.BOHEME_CLEAN_PROD === 'true';

// In develop/preview, stock gorros 102 and 103 were already sold in test orders BHM-1003 and BHM-1004
if (!IS_CLEAN_PRODUCTION) {
    MOCK_PRODUCTS = MOCK_PRODUCTS.filter(p => p.id !== '102' && p.id !== '103');
}

const DEV_TEST_ORDERS: Order[] = [
    {
        id: 'ord-1794079023089-l5cn',
        numero_factura: 'BHM-1004',
        created_at: '2026-11-07T19:17:03.089Z',
        cliente_nombre: 'Angel',
        cliente_apellido: 'Antequera',
        cliente_cedula: '29871222',
        cliente_telefono: '04146887663',
        tipo_entrega: 'local',
        direccion_entrega: 'Municipio Colina - Entrega Fija: Casa azul de 2 pisos en la esquina frente al ambulatorio Wilfredo Medina',
        metodo_pago: 'pago_movil',
        nombre_metodo_pago: 'Pago Móvil (Banco de Venezuela (0102))',
        banco_emisor: '0104 - Banco Venezolano de Crédito',
        telefono_o_email_emisor: '04146887663',
        referencia_pago: '123456',
        monto_usd: 8.5,
        tasa_bcv: 897.54,
        monto_bs: 7629.09,
        estado_pago: 'pendiente',
        estado_taller: 'por_disenar',
        pedido_cerrado: false,
        items: [
            {
                id: '103',
                name: 'Gorro Quirúrgico Butterfly Pastel',
                price: 8.5,
                quantity: 1,
                image_url: '/cat_gorros.png',
                categoria_slug: 'gorros',
                subcategoria_id: 70,
                is_personalizado: false,
                es_por_encargo: false
            }
        ]
    },
    {
        id: 'ord-1794064700079-afu4',
        numero_factura: 'BHM-1003',
        created_at: '2026-11-07T15:18:20.080Z',
        cliente_nombre: 'Mariangel',
        cliente_apellido: 'Antequera',
        cliente_cedula: '24526755',
        cliente_telefono: '04127608158',
        tipo_entrega: 'local',
        direccion_entrega: 'Municipio Colina - Entrega Fija: Casa azul de 2 pisos en la esquina frente al ambulatorio Wilfredo Medina',
        metodo_pago: 'pago_movil',
        nombre_metodo_pago: 'Pago Móvil (Banco de Venezuela (0102))',
        banco_emisor: '0134 - Banesco',
        telefono_o_email_emisor: '04127608158',
        referencia_pago: '123456',
        monto_usd: 9,
        tasa_bcv: 897.54,
        monto_bs: 8077.86,
        estado_pago: 'pendiente',
        estado_taller: 'por_disenar',
        pedido_cerrado: false,
        items: [
            {
                id: '102',
                name: 'Gorro Quirófano Antifluido Azul Profundo',
                price: 9,
                quantity: 1,
                image_url: '/cat_gorros.png',
                categoria_slug: 'gorros',
                subcategoria_id: 70,
                is_personalizado: false,
                es_por_encargo: false
            }
        ]
    },
    {
        id: 'ord-1001',
        numero_factura: 'BHM-1001',
        created_at: '2026-10-24T13:06:18.403Z',
        cliente_nombre: 'Dra. María',
        cliente_apellido: 'Fernández',
        cliente_cedula: 'V-21.458.962',
        cliente_telefono: '0414-3458921',
        tipo_entrega: 'nacional',
        empresa_envio: 'MRW',
        estado: 'Carabobo',
        ciudad: 'Valencia',
        direccion_entrega: 'Agencia MRW San Diego #0204',
        metodo_pago: 'pago_movil',
        banco_emisor: 'Banesco',
        telefono_o_email_emisor: '0414-3458921',
        referencia_pago: '849201',
        monto_usd: 24.00,
        tasa_bcv: 886.23,
        monto_bs: 21269.52,
        estado_pago: 'verificada',
        estado_taller: 'por_coser',
        pedido_cerrado: false,
        notas_taller: 'Arte aprobado por WhatsApp. En imprenta para sublimar patrón floral.',
        items: [
            {
                name: 'Gorro Quirúrgico Flores Boheme',
                price: 8.00,
                quantity: 1,
                image_url: '/cat_gorros.png',
                categoria_slug: 'gorros',
                subcategoria_id: 70
            },
            {
                name: 'Gorro Personalizado con Nombre & Especialidad',
                price: 12.00,
                quantity: 1,
                image_url: '/cat_gorros.png',
                categoria_slug: 'gorros',
                is_personalizado: true,
                nombre_personalizado: 'Dra. María Fernández',
                especialidad_personalizada: 'Pediatría',
                color_preferencia: 'Lila Boheme con bordado blanco'
            },
            {
                name: 'Lanyard Clásico Boheme con Gancho',
                price: 4.00,
                quantity: 1,
                image_url: '/cat_accesorios.png',
                categoria_slug: 'lanyards',
                subcategoria_id: 5
            }
        ]
    },
    {
        id: 'ord-1002',
        numero_factura: 'BHM-1002',
        created_at: '2026-10-24T16:36:18.403Z',
        cliente_nombre: 'Dr. Alejandro',
        cliente_apellido: 'Torres',
        cliente_cedula: 'V-18.963.214',
        cliente_telefono: '0412-9874561',
        tipo_entrega: 'local',
        direccion_entrega: 'Centro Médico Quirúrgico, Piso 3, Consultorio 312',
        metodo_pago: 'binance',
        telefono_o_email_emisor: 'ale.torres.md@gmail.com',
        referencia_pago: 'TXID-872910398',
        monto_usd: 40.00,
        tasa_bcv: 886.23,
        monto_bs: 35449.20,
        estado_pago: 'por_verificar',
        estado_taller: 'pedido_solicitado',
        pedido_cerrado: false,
        notas_taller: 'Equipos médicos verificados y embalados para entrega local.',
        items: [
            {
                name: 'Estetoscopio Doble Campana Profesional',
                price: 25.00,
                quantity: 1,
                image_url: '/cat_equipos.png',
                categoria_slug: 'equipos-medicos'
            },
            {
                name: 'Oxímetro de Pulso Digital OLED Portátil',
                price: 15.00,
                quantity: 1,
                image_url: '/cat_equipos.png',
                categoria_slug: 'equipos-medicos'
            }
        ]
    },
    {
        id: 'ord-1000',
        numero_factura: 'BHM-1000',
        created_at: '2026-10-22T18:06:18.403Z',
        cliente_nombre: 'Dra. Valentina',
        cliente_apellido: 'Gómez',
        cliente_cedula: 'V-25.147.852',
        cliente_telefono: '0424-4567890',
        tipo_entrega: 'local',
        direccion_entrega: 'Policlínica La Viña, Consultorio 14, Valencia',
        metodo_pago: 'pago_movil',
        banco_emisor: 'Mercantil',
        telefono_o_email_emisor: '0424-4567890',
        referencia_pago: '554312',
        monto_usd: 16.00,
        tasa_bcv: 885.50,
        monto_bs: 14168.00,
        estado_pago: 'verificada',
        estado_taller: 'entregado',
        pedido_cerrado: true,
        fecha_cierre: '2026-10-23T18:06:18.403Z',
        notas_taller: 'Entregado en recepción con firma de la doctora.',
        items: [
            {
                name: 'Gorro Quirúrgico Básico Verde Quirófano',
                price: 8.00,
                quantity: 2,
                image_url: '/cat_gorros.png',
                categoria_slug: 'gorros'
            }
        ]
    }
];

let INVOICE_COUNTER = IS_CLEAN_PRODUCTION ? 1000 : 1004;

let ORDERS: Order[] = IS_CLEAN_PRODUCTION ? [] : [...DEV_TEST_ORDERS];

function resolveStoreFilePath(filename: string): string {
    if (typeof window === 'undefined' && process.env.VERCEL) {
        try {
            const os = eval('require')('os');
            const path = eval('require')('path');
            const envSuffix = IS_CLEAN_PRODUCTION ? 'prod' : 'dev';
            return path.join(os.tmpdir(), `${envSuffix}_${filename}`);
        } catch {
            return `/tmp/${filename}`;
        }
    }
    return filename;
}

// Server-side safe persistent file storage with serialized async write queue & RAM caching for 100+ concurrent orders
const ORDERS_FILE = resolveStoreFilePath('.orders_store.json');
const PRODUCTS_FILE = resolveStoreFilePath('.products_store.json');
const CATEGORIES_FILE = resolveStoreFilePath('.categories_store.json');

let ordersLoadedOnce = false;
let lastOrdersDiskCheck = 0;
let lastOrdersMtimeMs = 0;
let pendingOrdersWrite: Promise<void> | null = null;
let ordersWriteQueued = false;

let productsLoadedOnce = false;
let lastProductsDiskCheck = 0;
let lastProductsMtimeMs = 0;
let pendingProductsWrite: Promise<void> | null = null;
let productsWriteQueued = false;

let categoriesLoadedOnce = false;
let lastCategoriesDiskCheck = 0;
let lastCategoriesMtimeMs = 0;
let pendingCategoriesWrite: Promise<void> | null = null;
let categoriesWriteQueued = false;

const STORE_DISK_TTL_MS = 0;

function getFsModule() {
    if (typeof window === 'undefined') {
        try {
            return eval('require')('fs');
        } catch {
            return null;
        }
    }
    return null;
}

function getFallbackOrderItemImage(categoriaSlug?: string): string {
    const slug = normalizeCategorySlug(categoriaSlug || '');
    if (slug === 'equipos-medicos') return '/cat_equipos.png';
    if (slug === 'accesorios-medicos' || slug === 'lanyards') return '/cat_accesorios.png';
    return '/cat_gorros.png';
}

function enrichOrderItemsWithProductSnapshot(items: OrderItem[]): OrderItem[] {
    if (!Array.isArray(items)) return [];
    return items.map(item => {
        const matchedProd = item.id
            ? MOCK_PRODUCTS.find(p => String(p.id) === String(item.id))
            : MOCK_PRODUCTS.find(p => p.name?.trim().toLowerCase() === item.name?.trim().toLowerCase());
        const resolvedImage = item.image_url || matchedProd?.image_url || getFallbackOrderItemImage(item.categoria_slug || matchedProd?.categoria_slug);
        return {
            ...item,
            image_url: resolvedImage,
            categoria_slug: item.categoria_slug || matchedProd?.categoria_slug,
            subcategoria_id: item.subcategoria_id ?? matchedProd?.subcategoria_id,
        };
    });
}

function loadOrdersFromDisk(force = false) {
    const fs = getFsModule();
    if (!fs) return;
    lastOrdersDiskCheck = Date.now();

    try {
        if (fs.existsSync(ORDERS_FILE)) {
            const stat = fs.statSync(ORDERS_FILE);
            if (!force && ordersLoadedOnce && stat.mtimeMs === lastOrdersMtimeMs) {
                return;
            }
            lastOrdersMtimeMs = stat.mtimeMs;
            const data = fs.readFileSync(ORDERS_FILE, 'utf-8');
            const parsed = JSON.parse(data);
            if (Array.isArray(parsed)) {
                let needsSave = false;
                ORDERS = parsed.map((o: Order) => {
                    const hadMissingImg = Array.isArray(o.items) && o.items.some(it => !it.image_url);
                    if (hadMissingImg) needsSave = true;
                    return {
                        ...o,
                        items: enrichOrderItemsWithProductSnapshot(o.items || [])
                    };
                });
                const maxNum = parsed.reduce((max: number, o: Order) => {
                    const match = o.numero_factura?.match(/BHM-(\d+)/i);
                    return match ? Math.max(max, parseInt(match[1], 10)) : max;
                }, IS_CLEAN_PRODUCTION ? 1000 : 1004);
                INVOICE_COUNTER = Math.max(INVOICE_COUNTER, maxNum);
                if (needsSave) {
                    scheduleSaveOrdersToDisk();
                }
            }
        }
        ordersLoadedOnce = true;
    } catch {
        ordersLoadedOnce = true;
    }
}

function scheduleSaveOrdersToDisk() {
    const fs = getFsModule();
    if (!fs) return;
    try {
        const payload = JSON.stringify(ORDERS, null, 2);
        fs.writeFileSync(ORDERS_FILE, payload, 'utf-8');
        try {
            const stat = fs.statSync(ORDERS_FILE);
            lastOrdersMtimeMs = stat.mtimeMs;
            lastOrdersDiskCheck = Date.now();
        } catch {}
    } catch (err) {
        console.error('Error saving orders to disk:', err);
    }
}

function loadProductsFromDisk(force = false) {
    const fs = getFsModule();
    if (!fs) return;
    lastProductsDiskCheck = Date.now();

    try {
        if (fs.existsSync(PRODUCTS_FILE)) {
            const stat = fs.statSync(PRODUCTS_FILE);
            if (!force && productsLoadedOnce && stat.mtimeMs === lastProductsMtimeMs) {
                return;
            }
            lastProductsMtimeMs = stat.mtimeMs;
            const data = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
            const parsed = JSON.parse(data);
            if (Array.isArray(parsed) && parsed.length > 0) {
                const defaultGorrosSpecials: Product[] = [
                    {
                        id: '105',
                        name: 'Gorro Básico Unicolor Azul Quirófano',
                        description: 'Gorro básico clásico unicolor de corte ergonómico, ideal para guardias clínicas y quirúrgicas.',
                        price: 7.5,
                        image_url: '/cat_gorros.png',
                        categoria_slug: 'gorros',
                        subcategoria_id: 73
                    },
                    {
                        id: '106',
                        name: 'Gorro Básico Unicolor Borgoña Boheme',
                        description: 'Modelo básico minimalista en tono borgoña institucional. Tela fresca de secado rápido y alta resistencia.',
                        price: 7.5,
                        image_url: '/cat_gorros.png',
                        categoria_slug: 'gorros',
                        subcategoria_id: 73
                    },
                    {
                        id: '104',
                        name: 'Gorro Especial Reversible Boheme',
                        description: 'Gorro especial doble vista: un lado estampado artístico y reverso unicolor combinable para dos estilos en uno.',
                        price: 11,
                        image_url: '/cat_gorros.png',
                        categoria_slug: 'gorros',
                        subcategoria_id: 72,
                        subcategoria_especial: 'Reversible'
                    },
                    {
                        id: '109',
                        name: 'Gorro Especial con Cintillo Frontal Anatómico',
                        description: 'Diseño especial con cintillo frontal acolchado de ajuste suave que estiliza y brinda soporte extra durante el turno.',
                        price: 10.5,
                        image_url: '/cat_gorros.png',
                        categoria_slug: 'gorros',
                        subcategoria_id: 72,
                        subcategoria_especial: 'Cintillo'
                    },
                    {
                        id: '110',
                        name: 'Gorro Especial Ponytail Cabello Largo',
                        description: 'Diseñado especialmente con bolsa posterior y ajuste para coleta o cabello largo y abundante con total comodidad.',
                        price: 11.5,
                        image_url: '/cat_gorros.png',
                        categoria_slug: 'gorros',
                        subcategoria_id: 72,
                        subcategoria_especial: 'Ponytail'
                    },
                    {
                        id: '111',
                        name: 'Gorro Especial Coquette con Lazo Satinado',
                        description: 'Edición especial Coquette con delicados detalles románticos, caída suave y acabados de alta costura médica.',
                        price: 12,
                        image_url: '/cat_gorros.png',
                        categoria_slug: 'gorros',
                        subcategoria_id: 72,
                        subcategoria_especial: 'Coquette'
                    },
                    {
                        id: '112',
                        name: 'Diseña tu idea',
                        description: 'Elige entre modelo personalizado clásico o modelos especiales (Reversible, Cintillo, Ponytail, Coquette) con precio adaptado, adicionales, nombre, texto libre y hasta 5 fotos de referencia.',
                        price: 12,
                        image_url: '/cat_gorros.png',
                        categoria_slug: 'gorros',
                        subcategoria_id: 74
                    },
                    {
                        id: '207',
                        name: 'Diseña tu idea',
                        description: 'Crea tu lanyard personalizado con el diseño que desees: indica nombre, texto libre y adjunta hasta 5 imágenes de referencia.',
                        price: 5,
                        image_url: '/cat_accesorios.png',
                        categoria_slug: 'lanyards',
                        subcategoria_id: 75
                    },
                    ...MOCK_PRODUCTS.filter(
                        mp =>
                            mp.categoria_slug === 'accesorios-medicos' ||
                            mp.categoria_slug === 'equipos-medicos' ||
                            mp.categoria_slug === 'productos-personalizados'
                    )
                ];

                const personalizedNamesMap: Record<string, { name: string; description: string }> = {
                    '401': {
                        name: 'Franelas con estampado DTF',
                        description: '100% Algodón peinado suave con estampado DTF de alta definición. Personalizable con nombre, carrera, fotos o frases médicas.'
                    },
                    '402': {
                        name: 'Totebag',
                        description: 'Bolsa ecológica de tela canvas reforzada, espaciosa para libros, uniforme, estetoscopio y pertenencias de guardia.'
                    },
                    '403': {
                        name: 'Cartucheras',
                        description: 'Estuche compacto personalizado con compartimentos para bolígrafos, linterna pupilar, tijera de trauma y termómetro.'
                    },
                    '404': {
                        name: 'Llaveros acrílicos',
                        description: 'Llavero personalizado cortado en acrílico cristal con acabado brillante, nombre e ilustración a elección.'
                    },
                    '405': {
                        name: 'Minilibretas',
                        description: 'Cuaderno de bolsillo con espiral, tapas duras personalizadas e información de referencia rápida para guardias.'
                    },
                    '406': {
                        name: 'Cojines',
                        description: 'Cojín mullido personalizado con motivos, nombres o fotos a elección. Ideal para descanso o consultorio.'
                    }
                };

                let merged: Product[] = parsed.map((p: Product) => {
                    if (p.categoria_slug === 'accesorios-medicos') {
                        const subId = Number(p.subcategoria_id);
                        if (subId === 11) {
                            return { ...p, subcategoria_id: 10 };
                        }
                        if (subId >= 8 && subId <= 37 && subId !== 10) {
                            return { ...p, subcategoria_id: undefined };
                        }
                    }
                    if (p.categoria_slug === 'equipos-medicos') {
                        const subId = Number(p.subcategoria_id);
                        if (subId >= 38 && subId <= 56) {
                            return { ...p, subcategoria_id: undefined };
                        }
                    }
                    if (p.categoria_slug === 'productos-personalizados') {
                        const subId = Number(p.subcategoria_id);
                        const mappedInfo = personalizedNamesMap[p.id];
                        const nextProd = mappedInfo ? { ...p, name: mappedInfo.name, description: mappedInfo.description } : { ...p };
                        if (subId >= 57 && subId <= 66) {
                            delete nextProd.subcategoria_id;
                        }
                        return nextProd;
                    }
                    return p;
                });
                let changed = parsed.some((p: Product) => {
                    const subId = Number(p.subcategoria_id);
                    return (
                        (p.categoria_slug === 'accesorios-medicos' && subId >= 8 && subId <= 37 && subId !== 10) ||
                        (p.categoria_slug === 'equipos-medicos' && subId >= 38 && subId <= 56) ||
                        (p.categoria_slug === 'productos-personalizados' && ((subId >= 57 && subId <= 66) || (personalizedNamesMap[p.id] && p.name !== personalizedNamesMap[p.id].name)))
                    );
                });
                for (const defProd of defaultGorrosSpecials) {
                    const existingIdx = merged.findIndex(p => p.id === defProd.id);
                    if (existingIdx === -1) {
                        merged.push(defProd);
                        changed = true;
                    } else if (defProd.id === '104' && (merged[existingIdx].name.includes('Doble Faz') || merged[existingIdx].name !== defProd.name)) {
                        merged[existingIdx] = { ...merged[existingIdx], name: defProd.name, description: defProd.description };
                        changed = true;
                    } else if ((defProd.id === '112' || defProd.id === '207') && merged[existingIdx].name !== 'Diseña tu idea') {
                        merged[existingIdx] = { ...merged[existingIdx], name: 'Diseña tu idea' };
                        changed = true;
                    } else if (defProd.subcategoria_especial && !merged[existingIdx].subcategoria_especial) {
                        merged[existingIdx] = { ...merged[existingIdx], ...defProd };
                        changed = true;
                    } else if (defProd.subcategoria_id === 73 && merged[existingIdx].subcategoria_id === 70 && (defProd.id === '105' || defProd.id === '106')) {
                        merged[existingIdx] = { ...merged[existingIdx], ...defProd };
                        changed = true;
                    }
                }
                merged = merged.map(p => {
                    if (p.name && p.name.includes('Doble Faz')) {
                        changed = true;
                        return { ...p, name: p.name.replace(/\s*Doble Faz\s*/gi, ' ').replace(/\s+/g, ' ').trim() };
                    }
                    return p;
                });
                // Remove any Stock Gorro (70) or Stock Lanyard (5) whose stock is 0 or less
                const beforeFilterLen = merged.length;
                merged = merged.filter(p => !(isEphemeralStockItem(p) && p.stock !== undefined && Number(p.stock) <= 0));
                if (merged.length !== beforeFilterLen) {
                    changed = true;
                }
                MOCK_PRODUCTS = merged;
                if (changed) {
                    scheduleSaveProductsToDisk();
                }
            }
        }
        productsLoadedOnce = true;
    } catch {
        productsLoadedOnce = true;
    }
}

function hydrateCategoryInfo(slug: string, raw: Partial<CategoryInfo>, fallbackOrder: number): CategoryInfo {
    const def = DEFAULT_SECTION_METADATA[slug];
    const title = (raw.title || def?.title || slug).trim();
    return {
        id: slug,
        title,
        navLabel: (raw.navLabel || def?.navLabel || title).trim(),
        description: raw.description || def?.description || `Explora nuestra colección de ${title.toLowerCase()} diseñada para acompañarte en tu jornada diaria.`,
        subtitle: raw.subtitle || def?.subtitle || 'Diseños exclusivos Boheme',
        tag: raw.tag || def?.tag || `★ ${title.toUpperCase()}`,
        priceNote: raw.priceNote || def?.priceNote || 'Explorar',
        icon: raw.icon || def?.icon || '✨',
        image: raw.image || def?.image || '/cat_accesorios.png',
        order: typeof raw.order === 'number' ? raw.order : (def?.order ?? fallbackOrder),
        isSystem: typeof raw.isSystem === 'boolean' ? raw.isSystem : Boolean(def?.isSystem),
        subcategories: Array.isArray(raw.subcategories) ? raw.subcategories : []
    };
}

export function loadCategoriesFromDisk(force = false) {
    const fs = getFsModule();
    if (!fs) return;
    lastCategoriesDiskCheck = Date.now();

    try {
        if (fs.existsSync(CATEGORIES_FILE)) {
            const stat = fs.statSync(CATEGORIES_FILE);
            if (!force && categoriesLoadedOnce && stat.mtimeMs === lastCategoriesMtimeMs) {
                return;
            }
            lastCategoriesMtimeMs = stat.mtimeMs;
            const data = fs.readFileSync(CATEGORIES_FILE, 'utf-8');
            const parsed: Record<string, Subcategory[] | CategoryInfo> = JSON.parse(data);
            if (parsed && typeof parsed === 'object') {
                let needsResave = false;
                let idx = Object.keys(CATEGORIES).length;
                for (const [slug, storedValue] of Object.entries(parsed)) {
                    if (Array.isArray(storedValue)) {
                        // Legacy disk format: Record<string, Subcategory[]>
                        if (CATEGORIES[slug]) {
                            let cleaned = storedValue;
                            if (slug === 'accesorios-medicos') {
                                cleaned = storedValue
                                    .filter(s => s.id === 10 || s.id > 200)
                                    .map(s => (s.id === 10 ? { ...s, name: 'Calculadoras' } : s));
                                if (cleaned.length !== storedValue.length) needsResave = true;
                            } else if (slug === 'equipos-medicos' || slug === 'productos-personalizados') {
                                cleaned = storedValue.filter(s => s.id > 200);
                                if (cleaned.length !== storedValue.length) needsResave = true;
                            }
                            CATEGORIES[slug].subcategories = cleaned;
                        }
                    } else if (storedValue && typeof storedValue === 'object') {
                        CATEGORIES[slug] = hydrateCategoryInfo(slug, storedValue, idx++);
                    }
                }
                if (needsResave) {
                    scheduleSaveCategoriesToDisk();
                }
            }
        }
        categoriesLoadedOnce = true;
    } catch {
        categoriesLoadedOnce = true;
    }
}

function scheduleSaveCategoriesToDisk() {
    const fs = getFsModule();
    if (!fs) return;
    try {
        const payload = JSON.stringify(CATEGORIES, null, 2);
        fs.writeFileSync(CATEGORIES_FILE, payload, 'utf-8');
        try {
            const stat = fs.statSync(CATEGORIES_FILE);
            lastCategoriesMtimeMs = stat.mtimeMs;
            lastCategoriesDiskCheck = Date.now();
        } catch {}
    } catch (err) {
        console.error('Error saving categories to disk:', err);
    }
}

export async function addCustomSubcategory(sectionSlug: string, name: string): Promise<Subcategory | null> {
    await syncCategoriesFromTurso(true);
    const normalized = normalizeCategorySlug(sectionSlug);
    const cat = CATEGORIES[normalized];
    if (!cat) return null;

    const cleanName = name.trim();
    if (!cleanName) return null;

    const existing = cat.subcategories.find(s => s.name.toLowerCase() === cleanName.toLowerCase());
    if (existing) return existing;

    let maxId = 200;
    for (const c of Object.values(CATEGORIES)) {
        for (const s of c.subcategories) {
            if (s.id > maxId) maxId = s.id;
        }
    }

    const newSub: Subcategory = {
        id: maxId + 1,
        name: cleanName
    };

    cat.subcategories.push(newSub);
    scheduleSaveCategoriesToDisk();
    await saveCategoriesToTurso();
    invalidateProductsCache();
    return newSub;
}

export async function renameCustomSubcategory(sectionSlug: string, subcategoryId: number, newName: string): Promise<Subcategory | null> {
    await syncCategoriesFromTurso(true);
    const normalized = normalizeCategorySlug(sectionSlug);
    const cat = CATEGORIES[normalized];
    if (!cat) return null;

    const cleanName = newName.trim();
    if (!cleanName) return null;

    const target = cat.subcategories.find(s => s.id === Number(subcategoryId));
    if (!target) return null;

    target.name = cleanName;
    const turso = await import('@/lib/turso');
    if (turso.isTursoConfigured()) {
        await ensureCatalogProductsTableSeeded();
        await turso.updateCatalogSubcategoryNameInTurso(normalized, Number(subcategoryId), cleanName);
    }
    for (const p of MOCK_PRODUCTS) {
        if (normalizeCategorySlug(p.categoria_slug) === normalized && Number(p.subcategoria_id) === Number(subcategoryId)) {
            p.subcategoria_nombre = cleanName;
        }
    }
    scheduleSaveCategoriesToDisk();
    await saveCategoriesToTurso();
    invalidateProductsCache();
    return target;
}

export async function deleteCustomSubcategory(sectionSlug: string, subcategoryId: number): Promise<boolean> {
    await syncCategoriesFromTurso(true);
    const normalized = normalizeCategorySlug(sectionSlug);
    const cat = CATEGORIES[normalized];
    if (!cat) return false;

    const initialLen = cat.subcategories.length;
    cat.subcategories = cat.subcategories.filter(s => s.id !== Number(subcategoryId));
    if (cat.subcategories.length < initialLen) {
        const turso = await import('@/lib/turso');
        if (turso.isTursoConfigured()) {
            await ensureCatalogProductsTableSeeded();
            await turso.clearCatalogSubcategoryInTurso(normalized, Number(subcategoryId));
        }
        for (const p of MOCK_PRODUCTS) {
            if (normalizeCategorySlug(p.categoria_slug) === normalized && Number(p.subcategoria_id) === Number(subcategoryId)) {
                delete p.subcategoria_id;
                delete p.subcategoria_nombre;
            }
        }
        scheduleSaveCategoriesToDisk();
        await saveCategoriesToTurso();
        invalidateProductsCache();
        return true;
    }
    return false;
}

export interface SectionInput {
    title: string;
    navLabel?: string;
    description?: string;
    subtitle?: string;
    tag?: string;
    priceNote?: string;
    icon?: string;
    image?: string;
}

export async function createSection(input: SectionInput): Promise<CategoryInfo | null> {
    await syncCategoriesFromTurso(true);
    const title = String(input.title || '').trim();
    if (!title) return null;

    const baseSlug = slugifySectionTitle(title) || `seccion-${Date.now()}`;
    let slug = baseSlug;
    let suffix = 2;
    while (CATEGORIES[slug]) {
        slug = `${baseSlug}-${suffix++}`;
    }

    const existingOrders = Object.values(CATEGORIES).map(c => c.order ?? 0);
    const nextOrder = existingOrders.length > 0 ? Math.max(...existingOrders) + 1 : 0;

    const navLabel = String(input.navLabel || title).trim() || title;
    const newSection: CategoryInfo = {
        id: slug,
        title,
        navLabel,
        description: String(input.description || '').trim() || `Explora nuestra colección de ${title.toLowerCase()} diseñada para brindarte confort y estilo en tu labor diaria.`,
        subtitle: String(input.subtitle || '').trim() || 'Diseños exclusivos Boheme',
        tag: String(input.tag || '').trim() || `★ ${navLabel.toUpperCase()}`,
        priceNote: String(input.priceNote || '').trim() || 'Explorar',
        icon: String(input.icon || '').trim() || '✨',
        image: String(input.image || '').trim() || '/cat_accesorios.png',
        order: nextOrder,
        isSystem: false,
        subcategories: []
    };

    CATEGORIES[slug] = newSection;
    scheduleSaveCategoriesToDisk();
    await saveCategoriesToTurso();
    invalidateProductsCache();
    return newSection;
}

export async function updateSection(slugParam: string, updates: Partial<SectionInput>): Promise<CategoryInfo | null> {
    await syncCategoriesFromTurso(true);
    const slug = normalizeCategorySlug(slugParam);
    const existing = CATEGORIES[slug];
    if (!existing) return null;

    const nextTitle = updates.title !== undefined ? String(updates.title).trim() : existing.title;
    if (!nextTitle) return null;

    // If title changed and caller didn't explicitly supply a different navLabel, keep navLabel synced when it previously matched title (or update if provided)
    let nextNavLabel = existing.navLabel || existing.title;
    if (updates.navLabel !== undefined && String(updates.navLabel).trim()) {
        nextNavLabel = String(updates.navLabel).trim();
    } else if (updates.title !== undefined) {
        nextNavLabel = nextTitle;
    }

    const updated: CategoryInfo = {
        ...existing,
        title: nextTitle,
        navLabel: nextNavLabel,
        description: updates.description !== undefined && String(updates.description).trim()
            ? String(updates.description).trim()
            : existing.description,
        subtitle: updates.subtitle !== undefined ? String(updates.subtitle).trim() : existing.subtitle,
        tag: updates.tag !== undefined && String(updates.tag).trim() ? String(updates.tag).trim() : existing.tag,
        priceNote: updates.priceNote !== undefined && String(updates.priceNote).trim() ? String(updates.priceNote).trim() : existing.priceNote,
        icon: updates.icon !== undefined && String(updates.icon).trim() ? String(updates.icon).trim() : existing.icon,
        image: updates.image !== undefined && String(updates.image).trim() ? String(updates.image).trim() : existing.image
    };

    CATEGORIES[slug] = updated;
    scheduleSaveCategoriesToDisk();
    await saveCategoriesToTurso();
    invalidateProductsCache();
    return updated;
}

export async function reorderSections(orderedSlugs: string[]): Promise<CategoryInfo[]> {
    await syncCategoriesFromTurso(true);
    let idx = 0;
    const seen = new Set<string>();
    for (const rawSlug of orderedSlugs) {
        const slug = normalizeCategorySlug(rawSlug);
        if (CATEGORIES[slug] && !seen.has(slug)) {
            CATEGORIES[slug].order = idx++;
            seen.add(slug);
        }
    }
    for (const [slug, cat] of Object.entries(CATEGORIES)) {
        if (!seen.has(slug)) {
            cat.order = idx++;
        }
    }
    scheduleSaveCategoriesToDisk();
    await saveCategoriesToTurso();
    return getOrderedSections();
}

export async function deleteSection(slugParam: string): Promise<{ deleted: boolean; error?: string }> {
    await syncCategoriesFromTurso(true);
    const slug = normalizeCategorySlug(slugParam);
    const existing = CATEGORIES[slug];
    if (!existing) {
        return { deleted: false, error: 'Sección no encontrada.' };
    }
    if (existing.isSystem) {
        return { deleted: false, error: 'Las secciones base del sistema no se pueden eliminar, pero puedes editar su nombre.' };
    }

    delete CATEGORIES[slug];
    scheduleSaveCategoriesToDisk();
    await saveCategoriesToTurso();
    invalidateProductsCache();
    return { deleted: true };
}

// --- TURSO CLOUD DATABASE PERSISTENCE ---
const TURSO_META_TTL_MS = 5_000; // 5s TTL for tiny categories/orders payloads

const ID_TO_TURSO_IMG_MAP: Record<string, string> = {
    '1': 'id_2', // Cinta Metrica Retractil
    '2': 'id_3', // Adipometro
    '3': 'id_6', // Calculadora Casio
    '4': 'id_7', // Calculadora Economica
    '5': 'id_8', // Mini Calculadora
    '6': 'id_9', // Carpeta Basica
    '7': 'id_10', // Carpeta Almacenamiento
    '8': 'id_11', // Caliper EKG
    '9': 'id_12', // Diapason 128 HZ
    '10': 'id_13', // Diapason Set 128HZ
    '11': 'id_14', // Martillo Taylor
    '12': 'id_16', // Martillo Buck
    '13': 'id_15', // Martillo Set
    '14': 'id_18', // Estuche Littmann
    '15': 'id_22', // Goniometro 360
    '16': 'id_24', // Atomizador Alcohol
    '17': 'id_25', // Atomizador Perfume
    '18': 'id_26', // Maxi Koala
    '19': 'id_27', // Koala Clasico
    '20': 'id_28', // Koala Enfermeria
    '21': 'id_29', // Pad Practica
    '22': 'id_30', // Kit sutura 5
    '23': 'id_31', // Kit sutura 11
    '24': 'id_32', // Torniquete Automatico
    '25': 'id_33', // Torniquete Plano
    '26': 'id_35', // Rompeampolla Animado
    '27': 'id_36', // Rompeampolla Silicon
    '28': 'id_38', // Tijera Trauma
    '29': 'id_34', // Rompeampolla Basico
    '30': 'id_40', // Llaveros Animados
    '31': 'id_39', // Tinta Sello
    '32': 'id_42', // Pines Bata
    '33': 'id_43', // Pines Estetoscopio
    '35': 'id_41', // Mesa Laptop
    '404': 'id_40' // Llaveros acrílicos
};

function enrichProductsWithOriginalImages(products: Product[], originalImgs: Record<string, string>): Product[] {
    return products.map(p => {
        if (p.image_url && !p.image_url.includes('/cat_')) {
            return p;
        }
        const mappedKey = ID_TO_TURSO_IMG_MAP[p.id];
        if (mappedKey && originalImgs[mappedKey]) {
            return { ...p, image_url: originalImgs[mappedKey] };
        }
        const cleanName = (p.name || '').toLowerCase().trim();
        if (originalImgs[`name_${cleanName}`]) {
            return { ...p, image_url: originalImgs[`name_${cleanName}`] };
        }
        return p;
    });
}

let catalogTableSeeded = false;
let inflightCatalogSeedPromise: Promise<boolean> | null = null;

/**
 * Ensures the relational `CatalogProducts` table exists and is migrated/seeded ONCE.
 * - If `CatalogProducts` already has rows -> returns immediately (NEVER overwrites).
 * - If `CatalogProducts` is empty (first migration) -> tries migrating from legacy `boheme_catalog_products`
 *   in AppState FIRST. If reading legacy fails (`ok === false`), aborts without overwriting anything.
 * - Only seeds defaults if BOTH `CatalogProducts` is empty AND `boheme_catalog_products` genuinely does not exist.
 */
export async function ensureCatalogProductsTableSeeded(): Promise<boolean> {
    if (typeof window !== 'undefined') return false;
    if (catalogTableSeeded) return true;
    if (inflightCatalogSeedPromise) return inflightCatalogSeedPromise;

    inflightCatalogSeedPromise = (async () => {
        try {
            const turso = await import('@/lib/turso');
            if (!turso.isTursoConfigured()) return false;

            const countRes = await turso.getCatalogProductsCount();
            if (!countRes.ok) {
                return false;
            }
            if (countRes.count > 0) {
                catalogTableSeeded = true;
                return true;
            }

            // First-time migration from legacy AppState blob (if present)
            const legacyRes = await turso.getAppStateStrict<Product[]>('boheme_catalog_products');
            if (!legacyRes.ok) {
                // Read error -> NEVER seed defaults over a potentially valid legacy store
                console.error('Aborted CatalogProducts seed because legacy AppState read failed.');
                return false;
            }

            let sourceProducts: Product[];
            if (legacyRes.found && Array.isArray(legacyRes.value) && legacyRes.value.length > 0) {
                sourceProducts = legacyRes.value;
            } else {
                const originalImgs = await turso.getOriginalTursoProductImages();
                sourceProducts = enrichProductsWithOriginalImages(MOCK_PRODUCTS, originalImgs);
            }

            const enriched = sourceProducts.map(enrichProductWithCategoryName);
            const seedRes = await turso.seedCatalogProductsIfEmpty(enriched);
            if (seedRes.ok) {
                catalogTableSeeded = true;
                return true;
            }
            return false;
        } catch (err) {
            console.error('Error ensuring CatalogProducts table:', err);
            return false;
        } finally {
            inflightCatalogSeedPromise = null;
        }
    })();

    return inflightCatalogSeedPromise;
}

export async function syncProductsFromTurso(force = false): Promise<void> {
    if (typeof window !== 'undefined') return;
    try {
        const turso = await import('@/lib/turso');
        if (!turso.isTursoConfigured()) return;
        await ensureCatalogProductsTableSeeded();
        if (force) {
            invalidateProductsCache();
        }
        await getOrFetchCatalogProducts(force);
    } catch {
        // Never overwrite Turso on transient error
    }
}

export async function saveProductsToTurso(): Promise<void> {
    // Deprecated: All product writes are now atomic single-row SQL operations on `CatalogProducts`.
    // Kept as a no-op so nothing can ever overwrite the full catalog as a single JSON blob again.
    return;
}

let categoriesTursoLoaded = false;
let lastCategoriesTursoSync = 0;

export async function syncCategoriesFromTurso(force = false): Promise<void> {
    if (typeof window !== 'undefined') return;
    const now = Date.now();
    if (!force && categoriesTursoLoaded && (now - lastCategoriesTursoSync < TURSO_META_TTL_MS)) {
        return;
    }
    try {
        const { getAppStateStrict, seedAppStateIfMissing, setAppState } = await import('@/lib/turso');
        const res = await getAppStateStrict<Record<string, CategoryInfo>>('boheme_categories');
        if (!res.ok) {
            // Read error -> NEVER overwrite Turso with defaults
            return;
        }
        if (res.found && res.value && typeof res.value === 'object' && Object.keys(res.value).length > 0) {
            const tursoCats = res.value;
            const entries = Object.entries(tursoCats);
            const hasOrderMetadata = entries.some(([, c]) => typeof c?.order === 'number');
            let needsSaveBack = !hasOrderMetadata;

            const hydratedMap: Record<string, CategoryInfo> = {};
            let fallbackIdx = 0;
            for (const [slug, cat] of entries) {
                hydratedMap[slug] = hydrateCategoryInfo(slug, cat, fallbackIdx++);
            }

            // One-time upgrade migration: ensure 'papeleria' is seeded when migrating from old 5-section payload
            if (!hasOrderMetadata && !hydratedMap['papeleria']) {
                hydratedMap['papeleria'] = {
                    ...DEFAULT_SECTION_METADATA['papeleria'],
                    subcategories: []
                };
                needsSaveBack = true;
            }

            // Replace keys of CATEGORIES in place so deleted custom sections don't linger
            for (const existingKey of Object.keys(CATEGORIES)) {
                if (!hydratedMap[existingKey]) {
                    delete CATEGORIES[existingKey];
                }
            }
            for (const [slug, hydrated] of Object.entries(hydratedMap)) {
                CATEGORIES[slug] = hydrated;
            }

            if (needsSaveBack) {
                await setAppState('boheme_categories', CATEGORIES);
            }

            categoriesTursoLoaded = true;
            lastCategoriesTursoSync = now;
            scheduleSaveCategoriesToDisk();
        } else if (!res.found && Object.keys(CATEGORIES).length > 0) {
            // Key genuinely does not exist -> safe INSERT OR IGNORE
            await seedAppStateIfMissing('boheme_categories', CATEGORIES);
            categoriesTursoLoaded = true;
            lastCategoriesTursoSync = now;
        }
    } catch {
        // Fall back to memory/disk
    }
}

export async function saveCategoriesToTurso(): Promise<void> {
    if (typeof window !== 'undefined') return;
    try {
        const { setAppState } = await import('@/lib/turso');
        await setAppState('boheme_categories', CATEGORIES);
        categoriesTursoLoaded = true;
        lastCategoriesTursoSync = Date.now();
    } catch (err) {
        console.error('Failed to save categories to Turso:', err);
    }
}

const ORDERS_TURSO_KEY = IS_CLEAN_PRODUCTION ? 'boheme_orders_prod' : 'boheme_orders_dev';
let ordersTursoLoaded = false;
let lastOrdersTursoSync = 0;

export async function syncOrdersFromTurso(force = false): Promise<void> {
    if (typeof window !== 'undefined') return;
    const now = Date.now();
    if (!force && ordersTursoLoaded && (now - lastOrdersTursoSync < TURSO_META_TTL_MS)) {
        return;
    }
    try {
        const { getAppStateStrict, seedAppStateIfMissing } = await import('@/lib/turso');
        const res = await getAppStateStrict<Order[]>(ORDERS_TURSO_KEY);
        if (!res.ok) {
            // Read error -> NEVER overwrite Turso orders
            return;
        }
        if (res.found && Array.isArray(res.value)) {
            ORDERS = res.value;
            const maxNum = ORDERS.reduce((max: number, o: Order) => {
                const match = o.numero_factura?.match(/BHM-(\d+)/i);
                return match ? Math.max(max, parseInt(match[1], 10)) : max;
            }, IS_CLEAN_PRODUCTION ? 1000 : 1004);
            INVOICE_COUNTER = Math.max(INVOICE_COUNTER, maxNum);
            ordersTursoLoaded = true;
            lastOrdersTursoSync = now;
            scheduleSaveOrdersToDisk();
        } else if (!res.found && ORDERS.length > 0) {
            // Key genuinely does not exist -> safe INSERT OR IGNORE
            await seedAppStateIfMissing(ORDERS_TURSO_KEY, ORDERS);
            ordersTursoLoaded = true;
            lastOrdersTursoSync = now;
        }
    } catch {
        // Fall back to memory/disk
    }
}

export async function saveOrdersToTurso(): Promise<void> {
    if (typeof window !== 'undefined') return;
    try {
        const { setAppState } = await import('@/lib/turso');
        await setAppState(ORDERS_TURSO_KEY, ORDERS);
        ordersTursoLoaded = true;
        lastOrdersTursoSync = Date.now();
    } catch (err) {
        console.error('Failed to save orders to Turso:', err);
    }
}

function scheduleSaveProductsToDisk() {
    const fs = getFsModule();
    if (!fs) return;
    try {
        const payload = JSON.stringify(MOCK_PRODUCTS, null, 2);
        fs.writeFileSync(PRODUCTS_FILE, payload, 'utf-8');
        try {
            const stat = fs.statSync(PRODUCTS_FILE);
            lastProductsMtimeMs = stat.mtimeMs;
            lastProductsDiskCheck = Date.now();
        } catch {}
    } catch (err) {
        console.error('Error saving products to disk:', err);
    }
}

// Initial server-side load
loadCategoriesFromDisk(true);
loadProductsFromDisk(true);
loadOrdersFromDisk(true);

export async function fetchOrders(): Promise<Order[]> {
    loadOrdersFromDisk(false);
    await syncOrdersFromTurso(false);
    return [...ORDERS];
}

export async function fetchPaginatedOrders(options?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
}): Promise<{ orders: Order[]; pagination: PaginationMeta }> {
    loadOrdersFromDisk(false);
    await syncOrdersFromTurso(false);
    let filtered = [...ORDERS];

    if (options?.status && options.status !== 'all') {
        filtered = filtered.filter(o => o.estado_pago === options.status);
    }
    if (options?.search && options.search.trim()) {
        const q = options.search.trim().toLowerCase();
        filtered = filtered.filter(
            o =>
                o.numero_factura.toLowerCase().includes(q) ||
                o.cliente_nombre.toLowerCase().includes(q) ||
                o.cliente_apellido.toLowerCase().includes(q) ||
                o.cliente_cedula.toLowerCase().includes(q) ||
                o.referencia_pago.toLowerCase().includes(q)
        );
    }

    const limit = Math.min(200, Math.max(1, Number(options?.limit) || 25));
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    const page = Math.min(Math.max(1, Number(options?.page) || 1), totalPages);
    const start = (page - 1) * limit;

    return {
        orders: filtered.slice(start, start + limit),
        pagination: {
            page,
            limit,
            totalItems,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        }
    };
}

export async function createOrder(
    orderData: Omit<Order, 'id' | 'numero_factura' | 'created_at'> & { id?: string; numero_factura?: string; created_at?: string }
): Promise<Order> {
    loadOrdersFromDisk(false);
    await syncOrdersFromTurso(true);

    // Idempotency guard: if the exact same customer & reference submitted within the last 45s (e.g. double-click under load), return existing order
    if (!orderData.es_manual && orderData.referencia_pago && orderData.cliente_cedula) {
        const nowMs = Date.now();
        const cleanRef = orderData.referencia_pago.trim().toLowerCase();
        const cleanCed = orderData.cliente_cedula.trim().toLowerCase();
        const duplicate = ORDERS.find(o => {
            const ageMs = nowMs - new Date(o.created_at).getTime();
            return (
                ageMs >= 0 &&
                ageMs < 45000 &&
                o.referencia_pago?.trim().toLowerCase() === cleanRef &&
                o.cliente_cedula?.trim().toLowerCase() === cleanCed &&
                Number(o.monto_usd) === Number(orderData.monto_usd)
            );
        });
        if (duplicate) {
            return duplicate;
        }
    }

    // Snapshot exact product images & metadata BEFORE any stock deduction or automatic product deletion
    await syncProductsFromTurso(false);
    const snapshottedItems = enrichOrderItemsWithProductSnapshot(orderData.items || []);

    INVOICE_COUNTER += 1;
    const uniqueSuffix = Math.random().toString(36).slice(2, 6);
    const newOrder: Order = {
        ...orderData,
        items: snapshottedItems,
        id: orderData.id || `ord-${Date.now()}-${uniqueSuffix}`,
        numero_factura: orderData.numero_factura || `BHM-${INVOICE_COUNTER}`,
        created_at: orderData.created_at || new Date().toISOString(),
        estado_pago: orderData.estado_pago || 'por_verificar',
        estado_taller: orderData.estado_taller || (
            snapshottedItems.some(i => i.is_personalizado || i.nombre_personalizado || (i.categoria_slug === 'gorros' && !i.name.toLowerCase().includes('básico'))) 
                ? 'por_disenar' 
                : (snapshottedItems.some(i => i.categoria_slug === 'gorros')) 
                    ? 'por_coser' 
                    : 'pedido_solicitado'
        ),
        pedido_cerrado: orderData.pedido_cerrado || false
    };

    ORDERS.unshift(newOrder);
    scheduleSaveOrdersToDisk();
    await saveOrdersToTurso();

    // Deduct stock for purchased items; if a Stock Gorro (70) or Stock Lanyard (5) is sold, delete it automatically (since it is a unique single product)
    if (Array.isArray(newOrder.items) && newOrder.items.length > 0) {
        for (const item of newOrder.items) {
            if (!item.id) continue;
            const currentProd = await fetchProductById(item.id);
            if (!currentProd) continue;

            const isStockGorOrLan = isEphemeralStockItem(currentProd);
            if (isStockGorOrLan) {
                await deleteProduct(currentProd.id);
                continue;
            }

            const isTrackedStock =
                currentProd.categoria_slug === 'accesorios-medicos' ||
                currentProd.categoria_slug === 'equipos-medicos' ||
                currentProd.categoria_slug === 'papeleria' ||
                (normalizeCategorySlug(currentProd.categoria_slug) === 'lanyards' && Number(currentProd.subcategoria_id) === 7);

            if (isTrackedStock) {
                const currentStock = currentProd.stock !== undefined ? Number(currentProd.stock) : 20;
                const soldQty = Math.max(1, Number(item.quantity) || 1);
                const remainingStock = Math.max(0, currentStock - soldQty);
                await updateProduct(currentProd.id, { stock: remainingStock });
            }
        }
    }

    return newOrder;
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order | null> {
    loadOrdersFromDisk(false);
    await syncOrdersFromTurso(true);
    const orderIndex = ORDERS.findIndex(o => o.id === id);
    if (orderIndex === -1) return null;

    ORDERS[orderIndex] = {
        ...ORDERS[orderIndex],
        ...updates
    };

    scheduleSaveOrdersToDisk();
    await saveOrdersToTurso();
    return ORDERS[orderIndex];
}

export async function updateOrderStatus(
    id: string, 
    estado_pago: 'por_verificar' | 'verificada' | 'rechazada' | 'pendiente' | 'verificado' | 'rechazado', 
    notas_admin?: string
): Promise<Order | null> {
    return updateOrder(id, {
        estado_pago,
        ...(notas_admin !== undefined ? { notas_admin } : {})
    });
}

export async function deleteOrder(id: string): Promise<boolean> {
    loadOrdersFromDisk(false);
    await syncOrdersFromTurso(true);
    const initialLen = ORDERS.length;
    ORDERS = ORDERS.filter(o => o.id !== id);
    const didDelete = ORDERS.length < initialLen;
    if (didDelete) {
        scheduleSaveOrdersToDisk();
        await saveOrdersToTurso();
    }
    return didDelete;
}


