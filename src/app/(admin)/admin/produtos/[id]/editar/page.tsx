"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ColorImageUploader } from "@/components/admin/ColorImageUploader";
import { INITIAL_CATEGORIES } from "@/data/mock-products";
import { getProductByIdAction, updateProductAction } from "@/app/actions/products";
import { getCategoriesAction } from "@/app/actions/store";
import { Category, ProductImageItem } from "@/types";
import { ArrowLeft, Check, Sparkles, AlertCircle, Loader2 } from "lucide-react";

interface EditProductPageProps {
  params: { id: string };
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const router = useRouter();
  const { id } = params;

  const [categories, setCategories] = useState(INITIAL_CATEGORIES.filter((c) => c.slug !== "todas"));
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(INITIAL_CATEGORIES[1]?.id || "");
  const [price, setPrice] = useState("");
  const [promotionalPrice, setPromotionalPrice] = useState("");
  const [isMadeToOrder, setIsMadeToOrder] = useState(false);
  const [productionDays, setProductionDays] = useState(5);
  const [availableColors, setAvailableColors] = useState("Cru, Terracota");
  const [description, setDescription] = useState("");
  const [gallery, setGallery] = useState<ProductImageItem[]>([]);
  const [inStock, setInStock] = useState(true);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [prod, fetchedCats] = await Promise.all([
          getProductByIdAction(id),
          getCategoriesAction(),
        ]);
        const validCats = fetchedCats.filter((c: Category) => c.slug !== "todas");
        if (validCats && validCats.length > 0) {
          setCategories(validCats);
        }
        if (prod) {
          setTitle(prod.title);
          setCategoryId(prod.categoryId || (validCats[0] ? validCats[0].id : INITIAL_CATEGORIES[1].id));
          setPrice(prod.price.toString());
          setPromotionalPrice(prod.promotionalPrice ? prod.promotionalPrice.toString() : "");
          setIsMadeToOrder(prod.isMadeToOrder);
          setProductionDays(prod.productionDays || 5);
          setAvailableColors(prod.availableColors?.join(", ") || "Cru, Terracota");
          setDescription(prod.description || "");
          setInStock(prod.inStock);

          if (prod.gallery && prod.gallery.length > 0) {
            setGallery(prod.gallery);
          } else if (prod.images && prod.images.length > 0) {
            setGallery(
              prod.images.map((img, i) => ({
                imageUrl: img,
                colorName: prod.availableColors[i] || null,
                isCover: i === 0,
              }))
            );
          }
        } else {
          setErrorMsg("Peça não encontrada.");
        }
      } catch (err) {
        setErrorMsg("Erro ao carregar dados da peça.");
      } finally {
        setLoadingInitial(false);
      }
    }

    loadData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    try {
      const coverImage = gallery.find((g) => g.isCover)?.imageUrl || gallery[0]?.imageUrl || "";

      const result = await updateProductAction(id, {
        title,
        categoryId,
        price: Number(price),
        promotionalPrice: promotionalPrice ? Number(promotionalPrice) : undefined,
        isMadeToOrder,
        productionDays: Number(productionDays),
        availableColors,
        description,
        imageUrl: coverImage,
        gallery,
        inStock,
        featured: false,
      });

      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push("/admin");
          router.refresh();
        }, 1000);
      } else {
        setErrorMsg(result.error || "Não foi possível atualizar a peça.");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="min-h-[100dvh] bg-[#E9E1D4] flex flex-col">
        <AdminHeader />
        <div className="flex-1 flex items-center justify-center">
          <div className="p-6 bg-[#f2ebd9] border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#2E2E2E] flex items-center gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-[#8C2727]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E]">
              Carregando dados da peça...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#E9E1D4] flex flex-col">
      <AdminHeader />

      <main className="max-w-3xl w-full mx-auto p-4 md:p-8 space-y-6 flex-1">
        {/* Back navigation */}
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E2E2E] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para Lista de Peças</span>
        </Link>

        {/* Title */}
        <div className="border-b-2 border-[#2E2E2E] pb-3">
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#2E2E2E]">
            EDITAR PEÇA DE CROCHÊ
          </h1>
          <p className="text-xs text-[#7A7A7A] uppercase font-bold tracking-wider">
            [Atualize preços, disponibilidade ou fotos da peça]
          </p>
        </div>

        {/* Success Alert */}
        {success && (
          <div className="p-4 bg-[#6B8E23] text-[#E9E1D4] font-bold text-sm border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#2E2E2E] flex items-center gap-2">
            <Check className="w-5 h-5 text-[#B5A642]" />
            <span>Peça atualizada com sucesso! Redirecionando...</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-4 bg-[#8C2727] text-[#E9E1D4] font-bold text-sm border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#2E2E2E] flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#f2ebd9] border-4 border-[#2E2E2E] shadow-[6px_6px_0px_#2E2E2E] p-6 space-y-6"
        >
          {/* Title */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
              Nome da Peça *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Bolsa Clutch Fio Náutico"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
          </div>

          {/* Category & Pricing */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
                Categoria *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 text-xs font-bold bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
                Preço de Venda (R$) *
              </label>
              <input
                type="number"
                step="0.50"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#7A7A7A] block mb-1">
                Preço Promo (Opcional)
              </label>
              <input
                type="number"
                step="0.50"
                placeholder="129.90"
                value={promotionalPrice}
                onChange={(e) => setPromotionalPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
              />
            </div>
          </div>

          {/* Delivery Mode (Pronta Entrega vs Sob Encomenda) */}
          <div className="p-4 bg-[#E9E1D4] border-2 border-[#2E2E2E] space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block">
              Disponibilidade da Peça:
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsMadeToOrder(false)}
                className={`p-3 text-left border-2 font-bold transition-all ${!isMadeToOrder
                    ? "bg-[#6B8E23] text-[#E9E1D4] border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E]"
                    : "bg-[#f2ebd9] text-[#2E2E2E] border-[#7A7A7A]"
                  }`}
              >
                <span className="text-sm block">Pronta Entrega</span>
                <span className="text-[10px] font-normal block opacity-90">
                  A peça já está tecida e pronta para despacho imediato.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setIsMadeToOrder(true)}
                className={`p-3 text-left border-2 font-bold transition-all ${isMadeToOrder
                    ? "bg-[#B5A642] text-[#2E2E2E] border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E]"
                    : "bg-[#f2ebd9] text-[#2E2E2E] border-[#7A7A7A]"
                  }`}
              >
                <span className="text-sm block">Sob Encomenda</span>
                <span className="text-[10px] font-normal block opacity-90">
                  Feita sob medida com prazo de confecção.
                </span>
              </button>
            </div>

            {isMadeToOrder && (
              <div className="pt-2">
                <label className="text-xs font-bold uppercase text-[#2E2E2E] block mb-1">
                  Prazo de Produção (em dias úteis):
                </label>
                <input
                  type="number"
                  min="1"
                  max="45"
                  value={productionDays}
                  onChange={(e) => setProductionDays(Number(e.target.value))}
                  className="w-32 px-3 py-1.5 text-sm bg-[#f2ebd9] border-2 border-[#2E2E2E]"
                />
              </div>
            )}
          </div>

          {/* Colors */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
              Cores Disponíveis (separadas por vírgula) *
            </label>
            <input
              type="text"
              placeholder="Cru, Terracota, Mostarda, Verde Oliva"
              value={availableColors}
              onChange={(e) => setAvailableColors(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
            <span className="text-[10px] text-[#7A7A7A] mt-1 block">
              Digite as cores aqui para poder vinculá-las a cada foto do ensaio abaixo.
            </span>
          </div>

          {/* Color-based Photo Uploader */}
          <div className="space-y-2">
            <div className="border-b-2 border-[#2E2E2E] pb-1">
              <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block">
                Fotos do Ensaio & Vinculação por Cor *
              </label>
              <p className="text-[10px] text-[#7A7A7A] uppercase font-semibold">
                [Suba as fotos da peça e escolha a cor de cada uma. Quando a cliente clicar na cor, a vitrine mostra a foto certa]
              </p>
            </div>
            <ColorImageUploader
              gallery={gallery}
              availableColors={availableColors.split(",")}
              onChange={setGallery}
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
              Descrição dos Detalhes & Cuidados
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#E9E1D4] border-2 border-[#2E2E2E] text-[#2E2E2E] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
          </div>

          {/* Submit CTA */}
          <div className="pt-4 border-t-2 border-[#2E2E2E] flex items-center justify-end gap-3">
            <Link
              href="/admin"
              className="px-4 py-2.5 text-xs font-bold uppercase text-[#7A7A7A] hover:text-[#2E2E2E]"
            >
              Cancelar
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-[#2E2E2E] text-[#E9E1D4] font-bold text-xs uppercase tracking-wider border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#8C2727] hover:bg-[#3d3d3d] active:translate-x-[2px] active:translate-y-[2px] flex items-center gap-2 transition-all"
            >
              <Sparkles className="w-4 h-4 text-[#B5A642]" />
              <span>{saving ? "Salvando Alterações..." : "Atualizar Peça no Catálogo"}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
