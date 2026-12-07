"use client";

import React, { useState, useMemo } from "react";
import { Header } from "@/components/store/Header";
import { CategoryFilter } from "@/components/store/CategoryFilter";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductModal } from "@/components/store/ProductModal";
import { CartDrawer } from "@/components/store/CartDrawer";
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_STORE_SETTINGS } from "@/data/mock-products";
import { Category, Product } from "@/types";
import { useCartStore } from "@/lib/store/useCartStore";
import { Sparkles, MessageCircle, Heart, ShieldCheck } from "lucide-react";

import { getProductsAction } from "@/app/actions/products";
import { getStoreSettingsAction, getCategoriesAction } from "@/app/actions/store";

export default function StorefrontPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [storeSettings, setStoreSettings] = useState(INITIAL_STORE_SETTINGS);
  const [selectedCategory, setSelectedCategory] = useState<string>("todas");
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCartStore();

  React.useEffect(() => {
    async function load() {
      try {
        const [fetchedProducts, fetchedSettings, fetchedCategories] = await Promise.all([
          getProductsAction(),
          getStoreSettingsAction(),
          getCategoriesAction(),
        ]);
        if (fetchedProducts) {
          setProducts(fetchedProducts);
        }
        if (fetchedSettings) {
          setStoreSettings(fetchedSettings);
        }
        if (fetchedCategories && fetchedCategories.length > 0) {
          const formatted = [
            { id: "all", name: "Todas as Peças", slug: "todas", displayOrder: 0, active: true },
            ...fetchedCategories.map((c: Category) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              displayOrder: c.displayOrder || 1,
              active: true,
            })),
          ];
          setCategories(formatted);
        }
      } catch (err) {
        console.error("Erro ao carregar catálogo da vitrine:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredProducts = useMemo(() => {
    const activeProducts = products.filter((p) => p.inStock);
    if (selectedCategory === "todas") return activeProducts;
    const cat = categories.find((c) => c.slug === selectedCategory);
    if (!cat) return activeProducts;
    return activeProducts.filter((p) => p.categoryId === cat.id || p.categoryName === cat.name);
  }, [products, selectedCategory, categories]);

  const handleQuickAdd = (product: Product) => {
    addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      imageUrl: product.images[0],
      selectedColor: product.availableColors[0] || "Padrão",
      selectedSize: product.availableSizes ? product.availableSizes[0] : "Único",
      isMadeToOrder: product.isMadeToOrder,
      productionDays: product.productionDays,
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-[100dvh]">
      {/* Navigation Header */}
      <Header
        storeName={storeSettings.name}
        instagramHandle={storeSettings.instagramHandle}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 md:py-10 space-y-8">
        {/* Zine Grunge Hero Section */}
        <section className="relative zine-card p-6 md:p-10 bg-[#E9E1D4] border-4 border-[#2E2E2E] overflow-hidden">
          {/* Decorative Tape Accents */}
          <div className="absolute -top-3 left-8 duct-tape px-4 py-1 text-xs font-bold text-[#2E2E2E] uppercase">
            DROP DE COLEÇÃO 2026
          </div>
          <div className="hidden sm:block absolute -top-3 right-10 duct-tape-right px-4 py-1 text-xs font-bold text-[#2E2E2E] uppercase">
            FEITO À MÃO NO BRASIL
          </div>

          <div className="max-w-3xl space-y-4">
            <span className="inline-block text-xs font-bold tracking-widest uppercase text-[#8C2727]">
              [Manifesto Artesanal]
            </span>

            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[#2E2E2E] leading-tight">
              CROCHÊ COM ALMA, TEXTURA REAL E ZERO FRICÇÃO.
            </h1>

            <p className="text-sm md:text-base text-[#2E2E2E] leading-relaxed max-w-2xl">
              Esqueça cadastros intermináveis e carrinhos esquecidos. Aqui você navega
              pelas nossas peças autorais, escolhe suas cores favoritas e manda o pedido
              pronto diretamente para o WhatsApp do nosso ateliê.
            </p>

            {/* Quick Guarantees Badges */}
            <div className="pt-2 flex flex-wrap gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#2E2E2E] text-[#E9E1D4] border border-[#2E2E2E]">
                <Sparkles className="w-3.5 h-3.5 text-[#B5A642]" />
                100% Manual & Autoral
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#ded5c5] text-[#2E2E2E] border border-[#2E2E2E]">
                <MessageCircle className="w-3.5 h-3.5 text-[#6B8E23]" />
                Atendimento Direto no WhatsApp
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#ded5c5] text-[#2E2E2E] border border-[#2E2E2E]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8C2727]" />
                Pagamento Seguro via PIX
              </span>
            </div>
          </div>
        </section>

        {/* Categories Bar */}
        <section className="space-y-2">
          <div className="flex items-center justify-between border-b-2 border-[#2E2E2E] pb-2">
            <h2 className="text-sm md:text-base font-bold uppercase tracking-wider text-[#2E2E2E]">
              Filtrar por Categoria
            </h2>
            <span className="text-xs text-[#7A7A7A] font-bold">
              {filteredProducts.length} peças encontradas
            </span>
          </div>

          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </section>

        {/* Asymmetric Product Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredProducts.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              featuredLarge={idx === 0} // Asymmetric emphasis on the first piece
              onOpenDetails={(p) => setActiveModalProduct(p)}
              onQuickAdd={handleQuickAdd}
            />
          ))}
        </section>

        {/* Artisan Care & Info Section */}
        <section className="mt-12 p-6 md:p-8 bg-[#2E2E2E] text-[#E9E1D4] border-2 border-[#2E2E2E] shadow-[6px_6px_0px_#8C2727] space-y-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#B5A642]" />
            <h2 className="text-lg md:text-xl font-bold uppercase tracking-wider text-[#E9E1D4]">
              Como Funciona a Sua Encomenda?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-relaxed pt-2">
            <div className="space-y-1.5 p-3 bg-[#3d3d3d] border border-[#7A7A7A]">
              <span className="font-bold text-[#B5A642] block text-sm">
                1. ESCOLHA NA VITRINE
              </span>
              <p className="text-[#E9E1D4]">
                Adicione suas peças favoritas à sacola. Você pode selecionar cores e ver se é pronta entrega ou sob encomenda.
              </p>
            </div>

            <div className="space-y-1.5 p-3 bg-[#3d3d3d] border border-[#7A7A7A]">
              <span className="font-bold text-[#B5A642] block text-sm">
                2. DISPARE NO WHATSAPP
              </span>
              <p className="text-[#E9E1D4]">
                Ao clicar em finalizar, o WhatsApp abre com o pedido montado e valores calculados. Sem necessidade de login ou senha.
              </p>
            </div>

            <div className="space-y-1.5 p-3 bg-[#3d3d3d] border border-[#7A7A7A]">
              <span className="font-bold text-[#B5A642] block text-sm">
                3. COMBINE ENVIO & PIX
              </span>
              <p className="text-[#E9E1D4]">
                A artesã confirma a disponibilidade, calcula o frete para seu CEP e passa a chave PIX diretamente na conversa.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-[#2E2E2E] text-[#E9E1D4] border-t-4 border-[#2E2E2E] py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-[#7A7A7A]">
            © 2026 {storeSettings.name}. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[#B5A642] font-bold">
              WhatsApp: {storeSettings.whatsappNumber}
            </span>
            <span className="text-[#7A7A7A]">|</span>
            <span className="text-[#E9E1D4]">
              {storeSettings.instagramHandle}
            </span>
          </div>
        </div>
      </footer>

      {/* Interactive Global Modals */}
      <ProductModal
        product={activeModalProduct}
        onClose={() => setActiveModalProduct(null)}
      />

      <CartDrawer whatsappNumber={storeSettings.whatsappNumber} />
    </div>
  );
}
