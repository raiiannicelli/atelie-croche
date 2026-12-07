"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, ShoppingBag, Clock, CheckCircle, Sparkles } from "lucide-react";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/lib/store/useCartStore";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  const { addItem } = useCartStore();
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [addedNotice, setAddedNotice] = useState(false);

  if (!product) return null;

  const currentColor = selectedColor || product.availableColors[0] || "Padrão";
  const currentSize = selectedSize || (product.availableSizes ? product.availableSizes[0] : "Único");

  // Quando o usuário seleciona uma cor, busca foto correspondente na galeria
  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    if (product.gallery && product.gallery.length > 0) {
      const matchIdx = product.gallery.findIndex(
        (g) => g.colorName && g.colorName.toLowerCase() === color.toLowerCase()
      );
      if (matchIdx !== -1) {
        setActiveImageIdx(matchIdx);
      }
    }
  };

  const handleAddToCart = () => {
    const currentImageUrl =
      product.images[activeImageIdx] || product.images[0];

    addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      imageUrl: currentImageUrl,
      selectedColor: currentColor,
      selectedSize: currentSize,
      isMadeToOrder: product.isMadeToOrder,
      productionDays: product.productionDays,
    });

    setAddedNotice(true);
    setTimeout(() => {
      setAddedNotice(false);
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E2E2E]/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#E9E1D4] border-4 border-[#2E2E2E] shadow-[8px_8px_0px_#2E2E2E] max-h-[90dvh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 p-2 bg-[#2E2E2E] text-[#E9E1D4] hover:bg-[#8C2727] border border-[#2E2E2E] shadow-[2px_2px_0px_#2E2E2E] transition-colors"
          aria-label="Fechar Detalhes"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-square w-full bg-[#ded5c5] border-2 border-[#2E2E2E] overflow-hidden">
              <Image
                src={product.images[activeImageIdx] || product.images[0]}
                alt={product.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIdx(i)}
                    className={`relative w-16 h-16 border-2 overflow-hidden ${
                      activeImageIdx === i ? "border-[#2E2E2E] shadow-[2px_2px_0px_#8C2727]" : "border-[#7A7A7A] opacity-70"
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details & Options */}
          <div className="flex flex-col justify-between space-y-4">
            <div>
              <div className="duct-tape inline-block px-3 py-1 text-xs font-bold text-[#2E2E2E] uppercase tracking-wider mb-2">
                {product.categoryName || "Crochê Feito à Mão"}
              </div>

              <h2 className="text-xl md:text-2xl font-bold text-[#2E2E2E] leading-tight">
                {product.title}
              </h2>

              {/* Status Badge */}
              <div className="mt-2.5">
                {product.isMadeToOrder ? (
                  <span className="inline-flex items-center gap-1.5 bg-[#B5A642] text-[#2E2E2E] text-xs font-bold px-2.5 py-1 border border-[#2E2E2E]">
                    <Clock className="w-3.5 h-3.5" />
                    Sob Encomenda: {product.productionDays} dias úteis
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 bg-[#6B8E23] text-[#E9E1D4] text-xs font-bold px-2.5 py-1 border border-[#2E2E2E]">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Pronta Entrega (Envio Imediato)
                  </span>
                )}
              </div>

              {/* Price */}
              <div className="mt-3 py-2 border-y border-dashed border-[#7A7A7A]">
                <span className="text-2xl font-bold text-[#2E2E2E]">
                  {formatCurrency(product.price)}
                </span>
                <span className="text-xs text-[#7A7A7A] block font-semibold">
                  *Fechamento e pagamento via PIX no WhatsApp
                </span>
              </div>

              {/* Description */}
              <p className="text-xs md:text-sm text-[#2E2E2E] mt-3 leading-relaxed">
                {product.description}
              </p>

              {/* Color Selection */}
              {product.availableColors && product.availableColors.length > 0 && (
                <div className="mt-4">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-2">
                    Escolha a Cor da Peça:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.availableColors.map((color) => {
                      const isSel = (selectedColor || product.availableColors[0]) === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => handleSelectColor(color)}
                          className={`px-3 py-1.5 text-xs font-bold uppercase border-2 transition-all ${
                            isSel
                              ? "bg-[#2E2E2E] text-[#E9E1D4] border-[#2E2E2E] shadow-[2px_2px_0px_#B5A642]"
                              : "bg-[#E9E1D4] text-[#2E2E2E] border-[#2E2E2E] hover:bg-[#ded5c5]"
                          }`}
                        >
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Action CTA */}
            <div className="pt-4 border-t-2 border-[#2E2E2E]">
              <button
                onClick={handleAddToCart}
                disabled={addedNotice}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#2E2E2E] text-[#E9E1D4] font-bold text-sm uppercase tracking-wider border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#8C2727] hover:bg-[#3d3d3d] active:translate-x-[2px] active:translate-y-[2px] transition-all"
              >
                {addedNotice ? (
                  <>
                    <Sparkles className="w-4 h-4 text-[#B5A642]" />
                    <span>Adicionado à Sacola!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-[#B5A642]" />
                    <span>Colocar na Sacola</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
