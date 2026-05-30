import { useState } from "react";
import { Filter, Search, ShieldCheck } from "lucide-react";
import { Product } from "../types";
import ProductCard from "./ProductCard";

interface ProductsSectionProps {
  products: Product[];
  onViewProduct: (product: Product) => void;
  onAddToCart: (product: Product, color: string) => void;
}

export default function ProductsSection({
  products,
  onViewProduct,
  onAddToCart,
}: ProductsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = ["All", "Metal Watches", "Leather Watches", "Luxury Watches"];

  // Perform client side search and categorization query
  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      activeCategory === "All" || p.category.toLowerCase() === activeCategory.toLowerCase();
    
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <section className="bg-black py-24 px-6 border-b border-[#D4AF37]/10" id="collections-showcase">
      <div className="max-w-7xl mx-auto">
        {/* Collection Header */}
        <div className="text-center mb-16 relative">
          <div className="text-[10px] tracking-[0.4em] text-[#D4AF37] uppercase font-mono mb-3">
            ⚜ Swiss Excellence ⚜
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif text-white tracking-widest uppercase mb-4">
            Curated Collections
          </h2>
          <div className="w-16 h-[1.5px] bg-[#D4AF37] mx-auto opacity-70 mb-4" />
          <p className="text-gray-400 font-light text-sm max-w-xl mx-auto leading-relaxed">
            Carefully selected timepieces featuring elegant designs, premium materials, and timeless style for every occasion.
          </p>
        </div>

        {/* Filters and Search Dashboard */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 pb-8 border-b border-white/5">
          {/* Categories Horizontal Scrubber */}
          <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto py-2 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase transition-all duration-300 rounded-none cursor-pointer border ${
                  activeCategory === cat
                    ? "bg-[#D4AF37] text-black border-[#D4AF37] font-semibold"
                    : "bg-transparent text-gray-400 border-white/10 hover:border-gray-500 hover:text-white"
                }`}
                id={`filter-cat-${cat.toLowerCase()}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Luxury Search Input */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
              <Search className="w-4 h-4 text-[#D4AF37]/60" />
            </span>
            <input
              type="text"
              placeholder="Search Timepieces..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[#0E0E10] border border-white/10 hover:border-[#D4AF37]/30 focus:border-[#D4AF37] text-white placeholder-gray-500 text-xs tracking-widest focus:outline-none transition-colors font-sans rounded-none"
              id="search-watches-input"
            />
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewProduct={onViewProduct}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border border-dashed border-white/5 bg-[#09090A]/40">
            <Filter className="w-8 h-8 text-[#D4AF37] mx-auto opacity-40 mb-3" />
            <h3 className="text-sm font-serif tracking-widest text-white uppercase mb-1">
              No matching pieces found
            </h3>
            <p className="text-xs text-gray-400 font-light max-w-xs mx-auto">
              Refine your collection queries or contact our Geneva assistant for custom watches.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
