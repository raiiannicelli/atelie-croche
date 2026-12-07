"use client";

import React from "react";
import { Category } from "@/types";

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2">
      <div className="flex items-center gap-2.5 min-w-max pb-2">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.slug;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.slug)}
              className={`px-3.5 py-1.5 text-xs uppercase font-bold tracking-wider border-2 transition-all ${
                isSelected
                  ? "bg-[#2E2E2E] text-[#E9E1D4] border-[#2E2E2E] shadow-[3px_3px_0px_#8C2727]"
                  : "bg-[#E9E1D4] text-[#2E2E2E] border-[#2E2E2E] hover:bg-[#ded5c5] shadow-[2px_2px_0px_rgba(46,46,46,0.3)]"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
