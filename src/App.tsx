import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProductsSection from "./components/ProductsSection";
import ProductDetailsModal from "./components/ProductDetailsModal";
import CartSidebar from "./components/CartSidebar";
import CheckoutModal from "./components/CheckoutModal";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import { Product, CartItem, Order } from "./types";
import { ShieldCheck, Sparkles, Award, Clock } from "lucide-react";

export default function App() {
  // Navigation View Toggle: 'shop' | 'admin'
  const [currentTab, setCurrentTab] = useState<'shop' | 'admin'>('shop');
  
  // Storage arrays
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [fetchingProducts, setFetchingProducts] = useState<boolean>(true);
  
  // Modal togglers
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);

  // Administrative Authority
  const [adminToken, setAdminToken] = useState<string | null>(localStorage.getItem("novier_admin_token"));
  const [adminUser, setAdminUser] = useState<string | null>(localStorage.getItem("novier_admin_user"));
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);

  // Startup verification loads
  useEffect(() => {
    fetchProducts();
    verifyAdminTokenOnStartup();

    // Reload persisted cart bag
    const savedCart = localStorage.getItem("novier_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {
        // ignore
      }
    }
  }, []);

  const fetchProducts = async () => {
    setFetchingProducts(true);
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error("Failed to connect with timepiece records:", e);
    } finally {
      setFetchingProducts(false);
    }
  };

  const verifyAdminTokenOnStartup = async () => {
    const token = localStorage.getItem("novier_admin_token");
    if (!token) {
      setIsAdminAuthenticated(false);
      return;
    }
    try {
      const res = await fetch("/api/admin/verify", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.authenticated) {
        setIsAdminAuthenticated(true);
        setAdminToken(token);
        setAdminUser(data.username);
      } else {
        handleAdminLogout();
      }
    } catch {
      setIsAdminAuthenticated(false);
    }
  };

  const handleAdminLoginSuccess = (token: string, username: string) => {
    localStorage.setItem("novier_admin_token", token);
    localStorage.setItem("novier_admin_user", username);
    setAdminToken(token);
    setAdminUser(username);
    setIsAdminAuthenticated(true);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("novier_admin_token");
    localStorage.removeItem("novier_admin_user");
    setAdminToken(null);
    setAdminUser(null);
    setIsAdminAuthenticated(false);
    setCurrentTab('shop');
  };

  const handleAddToCart = (product: Product, color: string) => {
    // Check stock bounds
    if (product.stock <= 0) return;

    const existingIndex = cart.findIndex(
      (item) => item.product.id === product.id && item.selectedColor === color
    );

    let updatedCart = [...cart];
    if (existingIndex > -1) {
      // Increment
      updatedCart[existingIndex].quantity += 1;
    } else {
      updatedCart.push({
        product,
        quantity: 1,
        selectedColor: color
      });
    }

    setCart(updatedCart);
    localStorage.setItem("novier_cart", JSON.stringify(updatedCart));
    setIsCartOpen(true); // Open drawer instantly for delightful UX
  };

  const handleUpdateCartQuantity = (productId: string, selectedColor: string, delta: number) => {
    let updatedCart = cart.map((item) => {
      if (item.product.id === productId && item.selectedColor === selectedColor) {
        const nextQty = item.quantity + delta;
        const maxStock = item.product.stock || 5;
        return {
          ...item,
          quantity: Math.max(1, Math.min(nextQty, maxStock))
        };
      }
      return item;
    });

    setCart(updatedCart);
    localStorage.setItem("novier_cart", JSON.stringify(updatedCart));
  };

  const handleRemoveCartItem = (productId: string, selectedColor: string) => {
    const updatedCart = cart.filter(
      (item) => !(item.product.id === productId && item.selectedColor === selectedColor)
    );
    setCart(updatedCart);
    localStorage.setItem("novier_cart", JSON.stringify(updatedCart));
  };

  const handleBuyNow = (product: Product, color: string) => {
    // Empty standard cart and instantly stage this custom buy now product
    const buyNowCart: CartItem[] = [{
      product,
      quantity: 1,
      selectedColor: color
    }];
    setCart(buyNowCart);
    localStorage.setItem("novier_cart", JSON.stringify(buyNowCart));
    setSelectedProduct(null); // Close detail modal
    setIsCheckoutOpen(true); // Fire up checkout overlay
  };

  const handleOrderSuccess = (order: Order) => {
    // Update local products state (reduce stock)
    setProducts((prevProducts) => {
      return prevProducts.map((p) => {
        const matchItem = order.items.find((item) => item.productId === p.id);
        if (matchItem) {
          return {
            ...p,
            stock: Math.max(0, p.stock - matchItem.quantity)
          };
        }
        return p;
      });
    });
  };

  const handleClearCart = () => {
    setCart([]);
    localStorage.removeItem("novier_cart");
  };

  // Safe scroll view helper
  const scrollToCollections = () => {
    const el = document.getElementById("collections-showcase");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const cartCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div className="min-h-screen bg-black text-white selection:bg-[#D4AF37]/30 selection:text-[#D4AF37]">
      {/* Premium Navbar */}
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        currentTab={currentTab}
        onChangeTab={(tab) => setCurrentTab(tab)}
        isAdminAuthenticated={isAdminAuthenticated}
      />

      {/* VIEW DECK: SHOP EXPERIENCE VS ADMINISTRATION PANEL */}
      {currentTab === 'shop' ? (
        <div className="space-y-4">
          {/* Main Visual landing banner */}
          <Hero onExploreClick={scrollToCollections} />

          {/* Product Grid section */}
          {fetchingProducts ? (
            <div className="text-center py-36">
              <Clock className="w-8 h-8 text-[#D4AF37] mx-auto animate-spin mb-3" />
              <p className="text-xs uppercase tracking-widest text-[#D4AF37] font-mono">Loading Geneva Inventories...</p>
            </div>
          ) : (
            <ProductsSection
              products={products}
              onViewProduct={(prod) => setSelectedProduct(prod)}
              onAddToCart={handleAddToCart}
            />
          )}

          {/* Brand Philosophy Overlay banner */}
          <section className="bg-black py-20 px-6 border-b border-[#D4AF37]/10 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(212,175,55,0.05)_0%,transparent_50%)]" />
            <div className="max-w-3xl mx-auto space-y-4 relative z-10">
              <Award className="w-8 h-8 text-[#D4AF37] mx-auto opacity-70 mb-2" />
              <h2 className="text-2xl font-serif text-white uppercase tracking-widest">OUR PHILOSOPHY</h2>
              <p className="text-sm sm:text-base text-gray-400 max-w-2xl leading-relaxed mx-auto font-sans font-light">
                Every watch tells a story of style, elegance, and personal taste.
                <br />
                We bring together timeless and modern designs chosen to add a premium touch to your look while offering the quality and value you deserve.
              </p>
            </div>
          </section>

          {/* Luxury Footer */}
          <footer className="bg-black/80 py-12 px-6 border-t border-white/5 text-center text-xs text-gray-600 font-mono tracking-widest uppercase">
            <p className="mb-2">⚜ NOVIER WATCHES GENÉVE ⚜</p>
            <p className="text-[10px] text-gray-700">© 2026 NOVIER Watchmaking Atelier. Egypt Executive secure deliveries enabled.</p>
          </footer>
        </div>
      ) : (
        /* ADMINISTRATION ROUTE */
        <div>
          {isAdminAuthenticated ? (
            <AdminDashboard
              token={adminToken}
              onLogout={handleAdminLogout}
            />
          ) : (
            <AdminLogin
              onLoginSuccess={handleAdminLoginSuccess}
            />
          )}
        </div>
      )}

      {/* PORTALS MODALS OVERLAYS */}
      {/* 1. Watch Details modal */}
      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      {/* 2. Visual shopping cart sidebar slider */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* 3. Customer logistics & upload Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        onOrderSuccess={handleOrderSuccess}
        clearCart={handleClearCart}
      />
    </div>
  );
}
