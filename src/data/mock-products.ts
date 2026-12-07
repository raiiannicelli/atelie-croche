import { Category, Product, StoreSettings } from "@/types";

export const INITIAL_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Todas as Peças", slug: "todas", displayOrder: 0, active: true },
  { id: "cat-2", name: "Bolsas & Acessórios", slug: "bolsas", displayOrder: 1, active: true },
  { id: "cat-3", name: "Mesa Posta", slug: "mesa-posta", displayOrder: 2, active: true },
  { id: "cat-4", name: "Amigurumis & Kids", slug: "amigurumis", displayOrder: 3, active: true },
  { id: "cat-5", name: "Vestuário & Praia", slug: "vestuario", displayOrder: 4, active: true },
  { id: "cat-6", name: "Casa & Decoração", slug: "decoracao", displayOrder: 5, active: true },
];

export const INITIAL_STORE_SETTINGS: StoreSettings = {
  name: "Ateliê Fio & Trama",
  whatsappNumber: "11998765432",
  pixKey: "ateliefioetrama@pix.com.br",
  greetingMessage: "Olá! Adorei as peças artesanais e gostaria de encomendar:",
  instagramHandle: "@ateliefioetrama",
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    title: "Bolsa Clutch Mandala Náutica",
    slug: "bolsa-clutch-mandala-nautica",
    categoryId: "cat-2",
    categoryName: "Bolsas & Acessórios",
    price: 189.0,
    promotionalPrice: null,
    description: "Peça tecida artesanalmente em fio náutico de alta resistência. Acompanha alça em corrente grafite removível e fecho magnético de pressão.",
    isMadeToOrder: false, // Pronta Entrega
    productionDays: 0,
    availableColors: ["Terracota", "Cru", "Preto Grafite", "Verde Militar"],
    availableSizes: ["Único (24cm x 16cm)"],
    inStock: true,
    featured: true,
    active: true,
    images: [
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80"
    ],
    createdAt: "2026-11-01T10:00:00Z"
  },
  {
    id: "prod-2",
    title: "Kit 4x Sousplat Clássico em Ponto Russo",
    slug: "kit-sousplat-ponto-russo",
    categoryId: "cat-3",
    categoryName: "Mesa Posta",
    price: 140.0,
    promotionalPrice: null,
    description: "Jogo americano redondo para mesa posta. Fio 100% algodão natural mercerizado com acabamento de bico rendado. Diâmetro: 38cm.",
    isMadeToOrder: true, // Sob Encomenda
    productionDays: 5,
    availableColors: ["Cru Natural", "Mostarda Ocre", "Verde Oliva", "Bordô"],
    availableSizes: ["Kit 4 Peças", "Kit 6 Peças"],
    inStock: true,
    featured: true,
    active: true,
    images: [
      "https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=800&q=80"
    ],
    createdAt: "2026-11-02T12:00:00Z"
  },
  {
    id: "prod-3",
    title: "Amigurumi Urso Soninho com Naninha",
    slug: "amigurumi-urso-soninho",
    categoryId: "cat-4",
    categoryName: "Amigurumis & Kids",
    price: 110.0,
    promotionalPrice: 95.0,
    description: "Confeccionado com linha 100% algodão antialérgica, olhos com trava de segurança e enchimento de fibra siliconada. Altura: 26cm.",
    isMadeToOrder: true,
    productionDays: 8,
    availableColors: ["Caramelo & Bege", "Cinza Névoa", "Rosa Chá"],
    availableSizes: ["Tamanho Único"],
    inStock: true,
    featured: false,
    active: true,
    images: [
      "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=80"
    ],
    createdAt: "2026-11-03T15:00:00Z"
  },
  {
    id: "prod-4",
    title: "Bolsa Tote Bag Trama Aberta Verão",
    slug: "bolsa-tote-bag-trama-aberta",
    categoryId: "cat-2",
    categoryName: "Bolsas & Acessórios",
    price: 165.0,
    promotionalPrice: null,
    description: "Bolsa de ombro leve e espaçosa em barbante ecológico 8 fios. Perfeita para praia, passeios de fim de tarde e feiras artesanais.",
    isMadeToOrder: false,
    productionDays: 0,
    availableColors: ["Areia Natural", "Terracota Queimado", "Preto Carvão"],
    availableSizes: ["40cm x 35cm"],
    inStock: true,
    featured: true,
    active: true,
    images: [
      "https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=800&q=80"
    ],
    createdAt: "2026-11-04T09:00:00Z"
  },
  {
    id: "prod-5",
    title: "Cropped Bralette Bohemian Chic",
    slug: "cropped-bralette-bohemian",
    categoryId: "cat-5",
    categoryName: "Vestuário & Praia",
    price: 125.0,
    promotionalPrice: null,
    description: "Top cropped com amarração nas costas e detalhes geométricos. Possui forro embutido em microfibra macia de alta sustentação.",
    isMadeToOrder: true,
    productionDays: 7,
    availableColors: ["Branco Neve", "Terracota", "Cru", "Verde Musgo"],
    availableSizes: ["P (38/40)", "M (42)", "G (44)"],
    inStock: true,
    featured: false,
    active: true,
    images: [
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"
    ],
    createdAt: "2026-11-05T14:00:00Z"
  },
  {
    id: "prod-6",
    title: "Cesto Organizador Redondo em Fio de Malha",
    slug: "cesto-organizador-fio-malha",
    categoryId: "cat-6",
    categoryName: "Casa & Decoração",
    price: 75.0,
    promotionalPrice: null,
    description: "Cesto estruturado com base de MDF e alças em recouro. Excelente para organizar maquiagens, cosméticos ou plantas no ambiente.",
    isMadeToOrder: false,
    productionDays: 0,
    availableColors: ["Cinza Mescla", "Mostarda", "Azul Petróleo", "Terracota"],
    availableSizes: ["P (16x12cm)", "M (22x15cm)"],
    inStock: true,
    featured: false,
    active: true,
    images: [
      "https://images.unsplash.com/photo-1606857521015-7f9fcf423740?auto=format&fit=crop&w=800&q=80"
    ],
    createdAt: "2026-11-06T18:00:00Z"
  }
];
