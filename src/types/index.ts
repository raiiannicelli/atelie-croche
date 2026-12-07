export interface Category {
  id: string;
  name: string;
  slug: string;
  displayOrder: number;
  active: boolean;
}

export interface ProductImageItem {
  id?: string;
  imageUrl: string;
  colorName?: string | null;
  isCover?: boolean;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName?: string;
  price: number;
  promotionalPrice?: number | null;
  description: string;
  isMadeToOrder: boolean;
  productionDays: number;
  availableColors: string[];
  availableSizes?: string[];
  inStock: boolean;
  featured: boolean;
  active: boolean;
  images: string[];
  gallery?: ProductImageItem[];
  createdAt: string;
}

export interface CartItem {
  id: string; // unique item key: `${productId}-${selectedColor}`
  productId: string;
  title: string;
  price: number;
  imageUrl: string;
  selectedColor?: string;
  selectedSize?: string;
  isMadeToOrder: boolean;
  productionDays?: number;
  quantity: number;
}

export interface StoreSettings {
  name: string;
  whatsappNumber: string; // Ex: "11999998888"
  pixKey?: string;
  greetingMessage?: string;
  instagramHandle?: string;
}
