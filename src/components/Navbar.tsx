import { ShoppingBag, Shield, Menu, X, Landmark } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  currentTab: 'shop' | 'admin';
  onChangeTab: (tab: 'shop' | 'admin') => void;
  isAdminAuthenticated: boolean;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  currentTab,
  onChangeTab,
  isAdminAuthenticated,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-black/95 border-b border-[#D4AF37]/10 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Brand identity */}
        <button
          onClick={() => onChangeTab('shop')}
          className="flex flex-col items-center tracking-[0.3em] font-sans text-white group cursor-pointer"
          id="navbar-brand-btn"
        >
          <div className="text-xs text-[#D4AF37] font-medium tracking-[0.4em] flex items-center gap-1.5 mb-1 justify-center">
            <span>⚜</span> NOVIER <span>⚜</span>
          </div>
          <span className="text-lg font-light tracking-[0.25em] group-hover:text-[#D4AF37] transition-colors">
            W A T C H E S
          </span>
        </button>

        {/* Navigation Items */}
        <nav className="hidden md:flex items-center space-x-10 text-xs tracking-widest text-gray-400">
          <button
            onClick={() => onChangeTab('shop')}
            className={`cursor-pointer transition-colors tracking-[0.2em] uppercase ${
              currentTab === 'shop' ? "text-[#D4AF37]" : "hover:text-white"
            }`}
            id="nav-shop-btn"
          >
            Collections
          </button>
          
          <button
            onClick={() => onChangeTab('admin')}
            className={`flex items-center gap-2 cursor-pointer transition-colors tracking-[0.2em] uppercase ${
              currentTab === 'admin' ? "text-[#D4AF37]" : "hover:text-white"
            }`}
            id="nav-admin-btn"
          >
            <Shield className="w-3.5 h-3.5" />
            {isAdminAuthenticated ? "Management" : "Admin Panel"}
          </button>
        </nav>

        {/* Actions (Cart & Admin) */}
        <div className="flex items-center space-x-6">
          <button
            onClick={() => onChangeTab('admin')}
            className="md:hidden text-gray-400 hover:text-white transition-colors cursor-pointer"
            title="Admin Dashboard"
            id="nav-mobile-admin-btn"
          >
            <Shield className="w-5 h-5 text-[#D4AF37]" />
          </button>

          <button
            onClick={onOpenCart}
            className="relative p-2.5 text-gray-300 hover:text-[#D4AF37] transition-all rounded-full bg-white/5 border border-white/10 hover:border-[#D4AF37]/40 cursor-pointer"
            aria-label="Shopping Cart"
            id="navbar-cart-trigger"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#D4AF37] text-black text-[10px] font-extrabold w-5 h-5 flex items-center justify-center rounded-full animate-pulse">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
