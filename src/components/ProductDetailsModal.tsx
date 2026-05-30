import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ShoppingBag, Landmark, Award, ArrowLeftRight, Check, Hammer } from "lucide-react";
import { Product } from "../types";

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, color: string) => void;
  onBuyNow: (product: Product, color: string) => void;
}

export default function ProductDetailsModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductDetailsModalProps) {
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);

  // Initialize state once product changes
  useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setSelectedColor(product.colors[0] || "#C0C0C0");
      setActiveImageIdx(0);
    }
  }, [product]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (!product) return null;

  const allImages = product.images && product.images.length > 0
    ? product.images
    : [product.image];

  const handleSliderScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const scrollPosition = target.scrollLeft;
    const slideWidth = target.clientWidth;
    if (slideWidth > 0) {
      const activeIdx = Math.round(scrollPosition / slideWidth);
      setActiveImageIdx(activeIdx);
    }
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(p);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 2000);
  };

  const backdropAnimation = isMobile
    ? {}
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };

  const modalAnimation = isMobile
    ? {}
    : {
        initial: { opacity: 0, scale: 0.95, y: 20 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.95, y: 20 },
        transition: { duration: 0.5, ease: "easeOut" },
      };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 overflow-y-auto">
        {/* Backdrop Shadow overlay */}
        <motion.div
          {...backdropAnimation}
          onClick={onClose}
          className="fixed inset-0 bg-black/95 backdrop-blur-md cursor-zoom-out"
        />

        {/* Modal Window Container */}
        <motion.div
          {...modalAnimation}
          className="relative bg-[#0A0A0B] border-0 md:border border-[#D4AF37]/30 w-full h-full md:h-auto md:max-h-[90vh] md:max-w-6xl text-white overflow-y-auto no-scrollbar shadow-[0_25px_60px_-15px_rgba(212,175,55,0.15)] z-10"
          id="product-details-modal"
        >
          {/* Close button top right (mobile only, or as a general fallback) */}
          <button
            onClick={onClose}
            className="md:hidden absolute top-4 right-4 p-2 rounded-full bg-black/50 border border-white/10 text-gray-400 hover:text-white hover:border-[#D4AF37] transition-all cursor-pointer z-50"
            id="close-details-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 relative items-start">
            {/* LEFT SIDE: Luxury Scrollable Image Deck - Shopify Style */}
            <div className="col-span-1 md:col-span-7 p-4 md:p-8 bg-gradient-to-b from-[#0F0F10] to-black w-full relative flex flex-col gap-4">
              <div
                onScroll={handleSliderScroll}
                className={`w-full flex ${
                  allImages.length > 1
                    ? "flex-row overflow-x-auto snap-x snap-mandatory gap-6 no-scrollbar scroll-smooth"
                    : "flex-col gap-6"
                }`}
                id="product-images-slider"
              >
                {allImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="h-[70vh] md:h-[650px] w-full flex-shrink-0 flex items-center justify-center relative overflow-hidden bg-black/45 shadow-inner border border-white/5 snap-center"
                  >
                    <img
                      src={img || undefined}
                      alt={`${product.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain p-4 md:hover:scale-105 transition-transform duration-500"
                    />

                    {/* Floating Counter Badge */}
                    {allImages.length > 1 && (
                      <span className="absolute bottom-4 right-4 bg-black/75 px-3 py-1 text-[10px] font-mono tracking-widest text-[#D4AF37] border border-white/10 select-none">
                        {idx + 1} / {allImages.length}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Shopify-style horizontal dot navigation indicators below */}
              {allImages.length > 1 && (
                <div className="flex justify-center items-center gap-1.5 mt-2">
                  {allImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        const slider = document.getElementById("product-images-slider");
                        if (slider) {
                          const child = slider.children[idx] as HTMLElement;
                          if (child) {
                            slider.scrollTo({
                              left: child.offsetLeft - slider.offsetLeft,
                              behavior: "smooth",
                            });
                          }
                        }
                      }}
                      className={`h-1.5 transition-all duration-300 rounded-none cursor-pointer ${
                        activeImageIdx === idx ? "w-8 bg-[#D4AF37]" : "w-3 bg-white/20 hover:bg-white/40"
                      }`}
                      title={`Go to image ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT SIDE: Narrative & Specifications (Sticky) */}
            <div className="col-span-1 md:col-span-5 p-6 md:p-10 md:sticky md:top-0 md:self-start w-full flex flex-col justify-start gap-6">
              {/* Brand and Desktop Close Button */}
              <div className="flex justify-between items-center md:items-start flex-row gap-4">
                {/* Brand */}
                <div className="text-[10px] tracking-[0.4em] text-[#D4AF37] font-mono uppercase flex items-center gap-1.5 py-1">
                  <Award className="w-3.5 h-3.5" />
                  {product.brand}
                </div>
                
                {/* Close Button on Desktop inside sticky container to be always visible */}
                <button
                  onClick={onClose}
                  className="hidden md:flex p-2 rounded-full bg-black/50 border border-white/10 text-gray-400 hover:text-white hover:border-[#D4AF37] transition-all cursor-pointer"
                  id="close-details-modal-desktop-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Name */}
              <h1 className="text-2xl sm:text-3xl font-serif tracking-widest uppercase text-white leading-tight">
                {product.name}
              </h1>

              {/* Category & Status */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] tracking-widest text-gray-400 bg-white/5 border border-white/10 px-2.5 py-1 uppercase">
                  Collection: {product.category}
                </span>
                {product.stock > 0 ? (
                  <span className="text-[10px] tracking-widest text-[#D4AF37] bg-[#D4AF37]/5 border border-[#D4AF37]/20 px-2.5 py-1 uppercase font-mono">
                    In Stock
                  </span>
                ) : (
                  <span className="text-[10px] tracking-widest text-red-400 bg-red-400/5 border border-red-400/20 px-2.5 py-1 uppercase font-mono">
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Investment Price */}
              <div className="p-4 bg-white/[0.02] border border-white/5 flex flex-col">
                <span className="text-[9px] tracking-widest text-gray-400 uppercase font-mono mb-1">Guaranteed Investment Valuation</span>
                <span className="text-2xl font-light text-[#D4AF37] tracking-widest">
                  {formatPrice(product.price)}
                </span>
              </div>

              {/* Details sections scroll inside the sticky panel if they are long, to never overflow */}
              <div className="space-y-6 md:max-h-[35vh] md:overflow-y-auto no-scrollbar pr-1">
                {/* Description */}
                <div>
                  <h3 className="text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-2">
                    Heritage Description
                  </h3>
                  <p className="text-gray-300 font-sans font-light text-xs sm:text-sm leading-relaxed tracking-wide">
                    {product.description}
                  </p>
                </div>

                {/* Active Color Dots */}
                <div>
                  <h3 className="text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-3">
                    Selected Material Finish
                  </h3>
                  <div className="flex gap-4">
                    {product.colors.map((col) => (
                      <button
                        key={col}
                        onClick={() => setSelectedColor(col)}
                        style={{ backgroundColor: col }}
                        className={`w-8 h-8 rounded-full border cursor-pointer relative flex items-center justify-center transition-all ${
                          selectedColor === col
                            ? "border-amber-400 scale-110 shadow-[0_0_10px_rgba(212,175,55,0.4)]"
                            : "border-black hover:border-white/50"
                        }`}
                        title={col}
                      >
                        {selectedColor === col && (
                          <Check className="w-3.5 h-3.5 text-black filter invert drop-shadow" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dynamic Specifications list */}
                {product.specifications && product.specifications.length > 0 && (
                  <div>
                    <h3 className="text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-3 flex items-center gap-1.5">
                      <Hammer className="w-3.5 h-3.5" /> Technical Caliber Metadata
                    </h3>
                    <ul className="space-y-2.5 text-xs text-gray-400 font-mono">
                      {product.specifications.map((spec, i) => (
                        <li key={i} className="flex justify-between py-1 border-b border-white/5 pb-2">
                          <span className="text-gray-500">{spec.split(":")[0]}:</span>
                          <span className="text-gray-200 text-right">{spec.split(":")[1] || spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* ACTION BUYS: Direct Buy Now or Traditional Cart adding */}
              <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row gap-4 w-full mt-auto">
                {product.stock > 0 ? (
                  <>
                    <button
                      onClick={() => onBuyNow(product, selectedColor)}
                      className="flex-1 py-4 bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-600 font-sans text-xs font-semibold tracking-[0.25em] text-black uppercase cursor-pointer transition-all duration-300 text-center"
                      id="details-buy-now-btn"
                    >
                      Buy Instantly Now
                    </button>
                    
                    <button
                      onClick={() => onAddToCart(product, selectedColor)}
                      className="flex-1 py-4 bg-transparent border border-white/10 hover:border-[#D4AF37] text-white hover:text-[#D4AF37] font-sans text-xs font-medium tracking-[0.25em] uppercase cursor-pointer transition-all flex items-center justify-center gap-2"
                      id="details-add-cart-btn"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Vault Bag
                    </button>
                  </>
                ) : (
                  <button
                    disabled
                    className="w-full py-4 text-center border border-red-500/15 bg-red-500/5 text-gray-500 font-sans text-xs tracking-widest uppercase cursor-not-allowed"
                  >
                    Watch currently reserved / Out of Stock
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
