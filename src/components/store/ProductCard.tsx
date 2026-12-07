"use client";

import React from "react";
import Image from "next/image";
import { Plus, Eye, Clock, CheckCircle } from "lucide-react";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  featuredLarge?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenDetails,
  onQuickAdd,
  featuredLarge = false,
}) => {
  return (
    <article
      className={`zine-card relative flex flex-col justify-between overflow-hidden ${
        featuredLarge ? "md:col-span-2 md:row-span-2 bg-[#f2ebd9]" : "bg-[#E9E1D4]"
      }`}
    >
      {/* Decorative Duct Tape Badge on the top corner */}
      <div className="absolute top-2 left-2 z-10 duct-tape px-2.5 py-0.5 text-[10px] font-bold text-[#2E2E2E] uppercase tracking-widest pointer-events-none">
        {product.categoryName || "Artesanal"}
      </div>

      {/* Image Container */}
      <div
        className="relative w-full aspect-square bg-[#ded5c5] cursor-pointer overflow-hidden border-b-2 border-[#2E2E2E]"
        onClick={() => onOpenDetails(product)}
      >
        <Image
          src={product.images[0] || "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80"}
          alt={product.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover grayscale-[15%] contrast-105 hover:scale-105 hover:grayscale-0 transition-all duration-300"
        />

        {/* Status Tag Overlay (Pronta Entrega / Sob Encomenda) */}
        <div className="absolute bottom-2 right-2">
          {product.isMadeToOrder ? (
            <span className="flex items-center gap-1 bg-[#B5A642] text-[#2E2E2E] text-[11px] font-bold px-2 py-0.5 border border-[#2E2E2E] shadow-[2px_2px_0px_#2E2E2E]">
              <Clock className="w-3 h-3" />
              {product.productionDays}d de confecção
            </span>
          ) : (
            <span className="flex items-center gap-1 bg-[#6B8E23] text-[#E9E1D4] text-[11px] font-bold px-2 py-0.5 border border-[#2E2E2E] shadow-[2px_2px_0px_#2E2E2E]">
              <CheckCircle className="w-3 h-3 text-[#E9E1D4]" />
              Pronta Entrega
            </span>
          )}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <h2
            onClick={() => onOpenDetails(product)}
            className="text-base md:text-lg font-bold text-[#2E2E2E] leading-snug cursor-pointer hover:underline"
          >
            {product.title}
          </h2>

          <p className="text-xs text-[#7A7A7A] mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Color Chips preview */}
          {product.availableColors && product.availableColors.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2.5">
              {product.availableColors.slice(0, 3).map((color, idx) => (
                <span
                  key={idx}
                  className="text-[10px] uppercase font-bold text-[#2E2E2E] bg-[#ded5c5] px-1.5 py-0.5 border border-[#7A7A7A]"
                >
                  {color}
                </span>
              ))}
              {product.availableColors.length > 3 && (
                <span className="text-[10px] font-bold text-[#7A7A7A] px-1">
                  +{product.availableColors.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Pricing and Action Buttons */}
        <div className="pt-3 border-t border-dashed border-[#7A7A7A] flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#7A7A7A] block">
              Valor da Peça
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg md:text-xl font-bold text-[#2E2E2E]">
                {formatCurrency(product.price)}
              </span>
              {product.promotionalPrice && (
                <span className="text-xs text-[#8C2727] line-through font-bold">
                  {formatCurrency(product.promotionalPrice)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onOpenDetails(product)}
              className="p-2 border border-[#2E2E2E] bg-[#E9E1D4] hover:bg-[#ded5c5] text-[#2E2E2E] shadow-[2px_2px_0px_#2E2E2E] active:translate-x-[1px] active:translate-y-[1px]"
              title="Ver detalhes da peça"
              aria-label="Ver detalhes"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onQuickAdd(product)}
              className="flex items-center gap-1 px-3 py-2 bg-[#2E2E2E] text-[#E9E1D4] font-bold text-xs border border-[#2E2E2E] shadow-[2px_2px_0px_#8C2727] hover:bg-[#3d3d3d] active:translate-x-[1px] active:translate-y-[1px]"
              aria-label="Adicionar à Sacola"
            >
              <Plus className="w-3.5 h-3.5 text-[#B5A642]" />
              <span className="hidden xs:inline">Sacola</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
