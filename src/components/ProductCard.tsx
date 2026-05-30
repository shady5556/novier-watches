import React from 'react';
import { motion } from "motion/react";
import { ShoppingBag, Eye, Award } from "lucide-react";
import { Product } from "../types";

interface ProductCardProps {
  product: Product;
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product, color: string) => void;
  key?: string;
}

export default function ProductCard({
  product,
  onViewProduct,
  onAddToCart,
}: ProductCardProps) {
  // Safe helper to format prices elegantly in EGP
  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(p);
  };

  return (
    <div
      className="group relative bg-[#0B0B0C] border border-white/5 md:hover:border-[#D4AF37]/30 transition-all md:duration-500 overflow-hidden flex flex-col h-full"
      id={`product-card-${product.id}`}
    >
      {/* Category Indicator Tag */}
      <span className="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur border border-[#D4AF37]/20 text-[9px] tracking-[0.2em] uppercase text-[#D4AF37] px-2.5 py-1">
        {product.category}
      </span>

      {/* Product Image & Micro Hover Scales */}
      <div 
        className="w-full h-80 overflow-hidden bg-gradient-to-b from-black to-[#0E0E10] flex items-center justify-center relative select-none cursor-pointer"
        onClick={() => onViewProduct(product)}
      >
        <img
          src={product.image || undefined}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover md:group-hover:scale-110 md:transition-transform md:duration-700 ease-out opacity-90 md:group-hover:opacity-100"
        />
        {/* Hover details shade */}
        <div className="absolute inset-0 bg-black/40 opacity-0 md:group-hover:opacity-100 md:transition-opacity md:duration-300 flex items-center justify-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewProduct(product);
            }}
            className="p-3 rounded-full bg-white text-black md:hover:bg-[#D4AF37] md:hover:text-black md:transition-all transform md:translate-y-4 md:group-hover:translate-y-0 md:duration-500 shadow-xl cursor-pointer"
            title="View Particular Details"
            id={`view-details-btn-${product.id}`}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info Panel */}
      <div className="p-6 flex flex-col flex-grow bg-[#0D0D0E]/80">
        <div className="text-[10px] tracking-[0.25em] text-[#D4AF37] uppercase font-mono mb-2">
          {product.brand}
        </div>
        
        <h3 
          onClick={() => onViewProduct(product)}
          className="text-base font-serif font-light tracking-wide text-white mb-2 cursor-pointer md:hover:text-[#D4AF37] md:transition-colors"
        >
          {product.name}
        </h3>
        
        <p className="text-gray-400 text-xs font-light line-clamp-2 max-w-sm mb-4 leading-relaxed tracking-wide">
          {product.description}
        </p>

        {/* Pricing & Cart Trigger */}
        <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[8px] tracking-widest text-gray-500 uppercase font-mono">Investment</span>
            <span className="text-sm font-light tracking-widest text-[#D4AF37]">
              {formatPrice(product.price)}
            </span>
          </div>

          <div className="flex gap-2">
            {product.stock > 0 ? (
              <button
                onClick={() => onAddToCart(product, product.colors[0] || "#C0C0C0")}
                className="px-4 py-2 bg-transparent text-gray-300 md:hover:text-black border border-white/10 md:hover:border-[#D4AF37] md:hover:bg-gradient-to-r md:hover:from-amber-300 md:hover:to-amber-500 md:transition-all font-sans text-[10px] tracking-[0.2em] uppercase rounded-none flex items-center gap-2 cursor-pointer"
                id={`add-to-cart-btn-${product.id}`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Add
              </button>
            ) : (
              <span className="text-[10px] tracking-widest text-[#ff4d4d]/70 px-3 py-1.5 border border-[#ff4d4d]/10 bg-[#ff4d4d]/5 font-mono uppercase">
                Acquired
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
