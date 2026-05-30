import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Minus, Trash2, ShoppingBag, ShieldCheck } from "lucide-react";
import { CartItem } from "../types";

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, selectedColor: string, delta: number) => void;
  onRemoveItem: (productId: string, selectedColor: string) => void;
  onCheckout: () => void;
}

export default function CartSidebar({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartSidebarProps) {
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = subtotal > 0 ? 80 : 0; // Fixed shipping rate in EGP
  const total = subtotal + shippingFee;

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(p);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop Shadow overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
          />

          {/* Drawer Slide */}
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="w-screen max-w-md bg-[#09090A]/95 backdrop-blur-md border-l border-[#D4AF37]/20 text-white flex flex-col justify-between shadow-2xl"
              id="cart-sidebar-drawer"
            >
              {/* Header */}
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
                  <h2 className="text-sm tracking-[0.25em] font-serif uppercase text-white">
                    VALUED BAG VAULT
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 px-2 hover:bg-white/5 text-gray-400 hover:text-white border border-transparent hover:border-white/10 transition-all cursor-pointer"
                  id="close-cart-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Shopping List Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
                {cartItems.length > 0 ? (
                  cartItems.map((item, index) => (
                    <div
                      key={`${item.product.id}-${item.selectedColor}-${index}`}
                      className="flex gap-4 p-4 bg-white/[0.01] border border-white/5 relative"
                      id={`cart-item-${item.product.id}`}
                    >
                      {/* Product View Panel */}
                      <div className="w-20 h-20 bg-black flex items-center justify-center overflow-hidden border border-white/5 flex-shrink-0">
                        <img
                          src={item.product.image || undefined}
                          alt={item.product.name}
                          className="object-cover w-full h-full"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Decscription list */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-[9px] tracking-[0.2em] uppercase text-[#D4AF37] font-mono mb-1">
                            {item.product.brand}
                          </div>
                          <h4 className="text-xs font-serif font-light text-white tracking-wider truncate max-w-[150px]">
                            {item.product.name}
                          </h4>
                          
                          {/* Selected Finish color preview */}
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[9px] text-gray-500 font-mono">FINISH:</span>
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black"
                              style={{ backgroundColor: item.selectedColor }}
                              title={item.selectedColor}
                            />
                          </div>
                        </div>

                        {/* Adjust qty & price */}
                        <div className="flex items-center justify-between mt-3">
                          {/* Qty Adjustment pills */}
                          <div className="flex items-center border border-white/10 bg-black/50">
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedColor, -1)}
                              className="p-1 px-2.5 hover:text-[#D4AF37] text-gray-400 font-mono transition-colors cursor-pointer text-xs"
                              id={`qty-dec-${item.product.id}`}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 py-0.5 text-xs font-mono text-gray-200">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedColor, 1)}
                              className="p-1 px-2.5 hover:text-[#D4AF37] text-gray-400 font-mono transition-colors cursor-pointer text-xs"
                              id={`qty-inc-${item.product.id}`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-xs font-light text-[#D4AF37] font-mono">
                            {formatPrice(item.product.price * item.quantity)}
                          </div>
                        </div>
                      </div>

                      {/* Trash action button */}
                      <button
                        onClick={() => onRemoveItem(item.product.id, item.selectedColor)}
                        className="absolute top-3 right-3 p-1.5 text-gray-500 hover:text-red-400 transition-colors cursor-pointer"
                        title="Remove product"
                        id={`remove-item-${item.product.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center py-20">
                    <ShoppingBag className="w-10 h-10 text-gray-700 mb-4 animate-pulse" />
                    <h3 className="text-xs tracking-widest uppercase text-white font-serif mb-1">
                      Your Vault details are vacant
                    </h3>
                    <p className="text-[11px] text-gray-500 max-w-[200px]">
                      Add bespoke luxury references to list select movements here.
                    </p>
                  </div>
                )}
              </div>

              {/* Checkout Financial summary Footer */}
              <div className="p-6 bg-[#000000] border-t border-white/5 space-y-4">
                <div className="space-y-2.5 text-xs font-mono text-gray-400">
                  <div className="flex justify-between">
                    <span>Selected Vault Items Total:</span>
                    <span className="text-white">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between.">
                    <span className="flex items-center gap-1.5">
                      Fixed Swiss Secure Delivery:
                    </span>
                    <span className="text-white text-right float-right">
                      {shippingFee > 0 ? formatPrice(shippingFee) : "0 EGP"}
                    </span>
                  </div>
                  <div className="border-t border-white/5 pt-3 flex justify-between text-sm">
                    <span className="text-gray-300 font-serif tracking-widest uppercase">Investment Total:</span>
                    <span className="text-[#D4AF37] font-semibold text-base">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>

                {/* Confirm order checkout button */}
                <button
                  onClick={onCheckout}
                  disabled={cartItems.length === 0}
                  className={`w-full py-4 text-center font-sans text-xs tracking-[0.25em] transition-all duration-300 uppercase ${
                    cartItems.length > 0
                      ? "bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black font-semibold shadow-[0_4px_15px_rgba(212,175,55,0.2)]"
                      : "bg-white/5 border border-white/10 text-gray-600 cursor-not-allowed"
                  }`}
                  id="cart-checkout-btn"
                >
                  Proceed to Secure Checkout
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[9px] text-gray-500 uppercase font-mono tracking-widest pt-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]/60" /> Secure 256-Bit Encrypted Order Tunnel
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
