import React, { useState, useEffect } from "react";
import { 
  Home, Package, ShoppingCart, Plus, Edit, Trash2, LogOut, Check, X, ShieldAlert, 
  TrendingUp, ShieldCheck, DollarSign, Clock, Truck, Eye, UploadCloud, Info, AlertCircle 
} from "lucide-react";
import { Product, Order } from "../types";

interface AdminDashboardProps {
  token: string | null;
  onLogout: () => void;
}

const getColorName = (hex: string) => {
  const normalized = hex.toUpperCase().trim();
  const map: Record<string, string> = {
    "#E5C1CD": "Rose Gold",
    "#C0C0C0": "Silver Chrome",
    "#1C1C1E": "Obsidian Black",
    "#D4AF37": "Yellow Gold",
    "#B87333": "Antique Copper",
    "#FFFFFF": "Pure White",
    "GOLD": "Gold",
    "SILVER": "Silver"
  };
  return map[normalized] || hex;
};

export default function AdminDashboard({ token, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders'>('analytics');
  
  // States loads
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  // Product CRUD Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states for Product Add/Edit
  const [pName, setPName] = useState<string>("");
  const [pBrand, setPBrand] = useState<string>("");
  const [pCategory, setPCategory] = useState<string>("Metal Watches");
  const [pPrice, setPPrice] = useState<number>(0);
  const [pDescription, setPDescription] = useState<string>("");
  const [pImage, setPImage] = useState<string>("");
  const [pImages, setPImages] = useState<string[]>([]);
  const [pColors, setPColors] = useState<string>("#C0C0C0"); // comma separated
  const [pSpecs, setPSpecs] = useState<string>(""); // newline separated values
  const [pStock, setPStock] = useState<number>(5);

  // Order Details Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setActionError("");
    try {
      const headers = { "Authorization": `Bearer ${token}` };
      
      const prodRes = await fetch("/api/products");
      const prodData = await prodRes.json();
      if (prodRes.ok) setProducts(prodData);

      const orderRes = await fetch("/api/orders", { headers });
      const orderData = await orderRes.json();
      if (orderRes.ok) setOrders(orderData);
    } catch (err) {
      setActionError("Failed to synchronize inventory records from Geneva.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenProductModal = (prod: Product | null = null) => {
    setActionError("");
    setSuccessMsg("");
    if (prod) {
      setEditingProduct(prod);
      setPName(prod.name);
      setPBrand(prod.brand);
      setPCategory(prod.category);
      setPPrice(prod.price);
      setPDescription(prod.description);
      setPImage(prod.image);
      setPImages(prod.images || [prod.image]);
      setPColors(prod.colors.join(", "));
      setPSpecs(prod.specifications.join("\n"));
      setPStock(prod.stock);
    } else {
      setEditingProduct(null);
      setPName("");
      setPBrand("NOVIER GENÉVE");
      setPCategory("Metal Watches");
      setPPrice(0);
      setPDescription("");
      setPImage("");
      setPImages([]);
      setPColors("#C0C0C0, #D4AF37");
      setPSpecs("Movement: Swiss Automatic\nPower Reserve: 60 Hours\nCase Diameter: 42 millimeter");
      setPStock(5);
    }
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError("");
    setSuccessMsg("");

    if (!pName || !pPrice || !pImage) {
      setActionError("Please complete name, pricing, and display photograph.");
      return;
    }

    const payload = {
      name: pName,
      brand: pBrand,
      price: Number(pPrice),
      category: pCategory,
      description: pDescription,
      image: pImage,
      images: pImages.length > 0 ? pImages : [pImage],
      colors: pColors.split(",").map(c => c.trim()).filter(Boolean),
      specifications: pSpecs.split("\n").map(s => s.trim()).filter(Boolean),
      stock: Number(pStock)
    };

    try {
      const endpoint = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
      const method = editingProduct ? "PUT" : "POST";
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to store timepiece model in records.");
      }

      setSuccessMsg(editingProduct ? "Timepiece specification updated successfully." : "New master chronograph added to vault.");
      setIsProductModalOpen(false);
      fetchDashboardData();
    } catch (err: any) {
      setActionError(err.message || "An error occurred.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you certain you wish to remove this luxury watch record?")) return;
    setActionError("");
    setSuccessMsg("");
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        setSuccessMsg("Product item deleted from database.");
        fetchDashboardData();
      } else {
        const d = await response.json();
        throw new Error(d.error || "Failed to delete.");
      }
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: 'pending' | 'processing' | 'shipped' | 'cancelled') => {
    setActionError("");
    setSuccessMsg("");
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        setSuccessMsg("Order status changed and logged safely.");
        const updated = await response.json();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(updated);
        }
        fetchDashboardData();
      } else {
        throw new Error("Could not transition shipment status.");
      }
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("Are you sure you wish to delete this order file?")) return;
    setActionError("");
    setSuccessMsg("");
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (response.ok) {
        setSuccessMsg("Order records purged securely.");
        setSelectedOrder(null);
        fetchDashboardData();
      } else {
        throw new Error("Clear order logs failed.");
      }
    } catch (err: any) {
      setActionError(err.message);
    }
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPImage(reader.result as string);
        // Also put the main image in pImages if they want it in the gallery,
        // or let's keep them synced elegantly.
        setPImages(prev => {
          if (prev.length === 0 || !prev.includes(reader.result as string)) {
            return [reader.result as string, ...prev];
          }
          return prev;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdditionalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // Load all selected images in order
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPImages(prev => {
            if (!prev.includes(reader.result as string)) {
              return [...prev, reader.result as string];
            }
            return prev;
          });
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const calculateTotalRevenue = () => {
    return orders
      .filter(o => o.status !== "cancelled")
      .reduce((acc, curr) => acc + curr.totalAmount, 0);
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(p);
  };

  return (
    <div className="min-h-screen bg-[#030303] text-white flex flex-col md:flex-row relative" id="master-admin-dashboard">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.03)_0%,transparent_50%)] pointer-events-none" />

      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className="w-full md:w-64 bg-black border-b md:border-b-0 md:border-r border-white/5 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-8 border-b border-[#D4AF37]/10 pb-4">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
            <h2 className="text-xs font-serif uppercase tracking-[0.25em] text-[#D4AF37]">
              ADMIN DECK
            </h2>
          </div>

          <nav className="space-y-2 uppercase tracking-[0.15em] text-[10px]">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center gap-3 px-4 py-3 border transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? "bg-[#D4AF37]/5 border-[#D4AF37]/45 text-[#D4AF37] font-semibold"
                  : "bg-transparent border-transparent hover:border-white/10 text-gray-400 hover:text-white"
              }`}
              id="admin-tab-analytics"
            >
              <Home className="w-4 h-4" />
              Overview Matrix
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center gap-3 px-4 py-3 border transition-all cursor-pointer ${
                activeTab === 'products'
                  ? "bg-[#D4AF37]/5 border-[#D4AF37]/45 text-[#D4AF37] font-semibold"
                  : "bg-transparent border-transparent hover:border-white/10 text-gray-400 hover:text-white"
              }`}
              id="admin-tab-products"
            >
              <Package className="w-4 h-4" />
              Product Vault
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-3 px-4 py-3 border transition-all cursor-pointer ${
                activeTab === 'orders'
                  ? "bg-[#D4AF37]/5 border-[#D4AF37]/45 text-[#D4AF37] font-semibold"
                  : "bg-transparent border-transparent hover:border-white/10 text-gray-400 hover:text-white"
              }`}
              id="admin-tab-orders"
            >
              <ShoppingCart className="w-4 h-4" />
              Order Logs
              {orders.filter(o => o.status === 'pending').length > 0 && (
                <span className="ml-auto bg-[#D4AF37] text-black text-[9px] px-1.5 py-0.5 font-bold rounded-sm animate-pulse">
                  {orders.filter(o => o.status === 'pending').length}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* LOGOUT */}
        <div className="mt-8 pt-4 border-t border-white/5">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-500 hover:bg-red-500/5 transition-all text-[10px] tracking-[0.2em] uppercase cursor-pointer"
            id="admin-logout-btn"
          >
            <LogOut className="w-4 h-4" />
            Lock Session
          </button>
        </div>
      </aside>

      {/* PRIMARY WORKSPACE */}
      <main className="flex-1 p-6 md:p-12 space-y-8 z-10 max-h-screen overflow-y-auto no-scrollbar">
        {/* Banner */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/5">
          <div>
            <span className="text-[9px] tracking-[0.3em] uppercase text-[#D4AF37] font-mono">Operations Command</span>
            <h1 className="text-2xl font-serif text-white tracking-widest uppercase">
              {activeTab === 'analytics' ? "Executive Statistics" : activeTab === 'products' ? "Timepiece Inventory" : "Customer Escrows"}
            </h1>
          </div>
          {activeTab === 'products' && (
            <button
              onClick={() => handleOpenProductModal()}
              className="px-6 py-3 bg-gradient-to-r from-amber-300 to-amber-500 text-black font-semibold text-[10px] tracking-widest uppercase cursor-pointer flex items-center gap-2"
              id="admin-add-product-btn"
            >
              <Plus className="w-3.5 h-3.5" />
              Launch Chronograph
            </button>
          )}
        </div>

        {actionError && (
          <div className="p-4 bg-red-950/20 border border-red-500/10 text-red-400 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-950/20 border border-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center gap-2">
            <Check className="w-4 h-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* LOADING INDICATOR */}
        {loading ? (
          <div className="text-center py-20">
            <Clock className="w-8 h-8 text-[#D4AF37] mx-auto animate-spin mb-3" />
            <p className="text-xs uppercase tracking-widest text-gray-500 font-mono">Synchronizing vault logs...</p>
          </div>
        ) : (
          <>
            {/* VIEW 1: OVERVIEW METRIC MATRIX */}
            {activeTab === 'analytics' && (
              <div className="space-y-8">
                {/* METRICS ROW */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Revenue Card */}
                  <div className="p-6 bg-[#0E0E10] border border-white/5 flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[9px] tracking-widest text-gray-500 uppercase font-mono">Secure Settlement</span>
                      <h4 className="text-xl font-light tracking-widest text-[#D4AF37]">
                        {formatPrice(calculateTotalRevenue())}
                      </h4>
                    </div>
                    <div className="p-2 bg-gradient-to-br from-[#D4AF37]/5 to-[#D4AF37]/15 border border-[#D4AF37]/20 rounded-sm">
                      <DollarSign className="w-5 h-5 text-[#D4AF37]" />
                    </div>
                  </div>

                  {/* Orders Card */}
                  <div className="p-6 bg-[#0E0E10] border border-white/5 flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[9px] tracking-widest text-gray-500 uppercase font-mono">Total Orders Logs</span>
                      <h4 className="text-xl font-light tracking-normal text-white">
                        {orders.length} Orders
                      </h4>
                    </div>
                    <div className="p-2 bg-white/5 border border-white/10 rounded-sm">
                      <ShoppingCart className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>

                  {/* Active inventory Card */}
                  <div className="p-6 bg-[#0E0E10] border border-white/5 flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[9px] tracking-widest text-gray-500 uppercase font-mono">Catalog models</span>
                      <h4 className="text-xl font-light tracking-normal text-white">
                        {products.length} Pieces
                      </h4>
                    </div>
                    <div className="p-2 bg-white/5 border border-white/10 rounded-sm">
                      <Package className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>

                  {/* Pending Action Card */}
                  <div className="p-6 bg-[#0E0E10] border border-white/5 flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[9px] tracking-widest text-gray-400 uppercase font-mono">Pending verification</span>
                      <h4 className="text-xl font-medium tracking-normal text-amber-500">
                        {orders.filter(o => o.status === 'pending').length} Unprocessed
                      </h4>
                    </div>
                    <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-sm">
                      <Clock className="w-5 h-5 text-amber-500" />
                    </div>
                  </div>
                </div>

                {/* RECENT ORDERS TABLE */}
                <div className="bg-[#0A0A0B] border border-white/5 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-serif text-white tracking-widest uppercase mb-1">
                      Recent Shipments
                    </h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-[9px] tracking-widest text-[#D4AF37] uppercase font-mono hover:underline"
                    >
                      View All Files
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-gray-400 font-mono">
                      <thead className="border-b border-white/5 text-[9px] text-gray-500 uppercase tracking-wider bg-black/40">
                        <tr>
                          <th className="py-3 px-4">Order Code</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Logistics</th>
                          <th className="py-3 px-4">EGP Volume</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Evidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.03]">
                        {orders.slice(0, 5).map(o => (
                          <tr key={o.id} className="hover:bg-white/[0.01]">
                            <td className="py-3.5 px-4 text-[#D4AF37] font-semibold">{o.id}</td>
                            <td className="py-3.5 px-4 text-white font-sans font-light">{o.customerName}</td>
                            <td className="py-3.5 px-4">{o.governorate}</td>
                            <td className="py-3.5 px-4 text-[#D4AF37]">{formatPrice(o.totalAmount)}</td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 text-[8px] uppercase tracking-wider font-bold ${
                                o.status === 'shipped' ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-405" :
                                o.status === 'pending' ? "bg-amber-500/10 border border-amber-500/20 text-amber-500" :
                                o.status === 'processing' ? "bg-blue-500/10 border border-blue-500/20 text-blue-400" :
                                "bg-red-500/10 border border-red-500/20 text-red-400"
                              }`}>
                                {o.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              {o.paymentScreenshot ? (
                                <button
                                  onClick={() => setSelectedOrder(o)}
                                  className="text-[#D4AF37] hover:underline flex items-center gap-1 text-[9px] uppercase cursor-pointer"
                                  id={`evidence-btn-${o.id}`}
                                >
                                  {o.paymentScreenshot === "COD" ? "View COD details" : <><Eye className="w-3.5 h-3.5 inline mr-1" /> View Proof</>}
                                </button>
                              ) : (
                                <span className="text-gray-600">None</span>
                              )}
                            </td>
                          </tr>
                        ))}
                        {orders.length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center py-10 text-gray-600 uppercase text-[10px]">
                              Waiting for secure orders...
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 2: PRODUCT MANAGEMENT LIST */}
            {activeTab === 'products' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p) => (
                  <div key={p.id} className="bg-[#09090A] border border-white/5 hover:border-white/10 p-5 flex flex-col justify-between relative">
                    <div className="space-y-3">
                      <div className="h-44 bg-black overflow-hidden flex items-center justify-center relative">
                        <img
                          src={p.image || undefined}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2 left-2 bg-black/75 px-2 py-0.5 border border-white/10 text-[8px] text-[#D4AF37] uppercase font-mono tracking-widest">
                          {p.category}
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#D4AF37] font-mono uppercase tracking-widest">{p.brand}</span>
                        <h4 className="text-xs font-serif font-light text-white tracking-wider truncate mb-1">{p.name}</h4>
                        <p className="text-[#D4AF37] font-mono text-xs">{formatPrice(p.price)}</p>
                      </div>
                      <div className="flex gap-1">
                        <span className="text-[9px] text-gray-500 font-mono">STOCK QUANTITY:</span>
                        <span className={`text-[9px] font-mono font-bold ${p.stock > 0 ? "text-gray-300" : "text-red-400"}`}>
                          {p.stock} units
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-white/5 mt-4">
                      <button
                        onClick={() => handleOpenProductModal(p)}
                        className="flex-1 py-2 border border-white/10 hover:border-[#D4AF37] text-gray-300 hover:text-[#D4AF37] transition-all text-[9px] uppercase tracking-widest font-mono cursor-pointer flex items-center justify-center gap-1.5"
                        id={`edit-p-btn-${p.id}`}
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit Spec
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-2 border border-transparent hover:border-red-500/40 text-gray-500 hover:text-red-400 transition-all cursor-pointer"
                        title="Delete product"
                        id={`delete-p-btn-${p.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* VIEW 3: ORDERS MANAGEMENT HUB */}
            {activeTab === 'orders' && (
              <div className="bg-[#09090A] border border-white/5 p-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-gray-400 font-mono">
                    <thead className="border-b border-white/5 text-[9px] text-gray-500 uppercase tracking-widest bg-black/40">
                      <tr>
                        <th className="py-3.5 px-4">Logistics Code</th>
                        <th className="py-3.5 px-4">Contact</th>
                        <th className="py-3.5 px-4">Products Bought</th>
                        <th className="py-3.5 px-4">Amount EGP</th>
                        <th className="py-3.5 px-4">Status Pipeline</th>
                        <th className="py-3.5 px-4">Actions File</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      {orders.map((o) => (
                        <tr key={o.id} className="hover:bg-white/[0.01]">
                          <td className="py-4 px-4 font-mono text-white">
                            <span className="text-[#D4AF37] font-semibold">{o.id}</span>
                            <div className="text-[9px] text-gray-500 font-light font-sans mt-0.5">
                              {new Date(o.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="py-4 px-4 font-sans font-light text-white">
                            <p className="font-medium text-xs">{o.customerName}</p>
                            <p className="text-[10px] text-gray-500 font-mono">{o.phone}</p>
                            <p className="text-[10px] text-gray-500 truncate max-w-[150px]" title={`${o.address}, ${o.governorate}`}>{o.address}</p>
                          </td>
                          <td className="py-4 px-4">
                            <ul className="text-[10px] text-gray-300 space-y-1 font-sans">
                              {o.items.map((it, idx) => (
                                <li key={idx} className="flex flex-wrap items-center gap-1.5">
                                  <span>• {it.quantity}x {it.productName}</span>
                                  <span className="inline-flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] text-gray-400 font-mono uppercase">
                                    <span 
                                      className="w-2 h-2 rounded-full border border-white/15 inline-block" 
                                      style={{ backgroundColor: it.selectedColor }}
                                    />
                                    {getColorName(it.selectedColor)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </td>
                          <td className="py-4 px-4 text-[#D4AF37] font-semibold">
                            {formatPrice(o.totalAmount)}
                          </td>
                          <td className="py-4 px-4">
                            <select
                              value={o.status}
                              onChange={(e: any) => handleUpdateOrderStatus(o.id, e.target.value)}
                              className="bg-black/80 text-gray-300 border border-white/10 px-2 py-1 text-[10px] uppercase font-mono tracking-widest focus:outline-none"
                              id={`status-selector-${o.id}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="py-4 px-4 space-x-2">
                            {o.paymentScreenshot && (
                              <button
                                onClick={() => setSelectedOrder(o)}
                                className="px-3 py-1.5 bg-[#D4AF37]/10 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black border border-[#D4AF37]/25 text-[9px] uppercase hover:font-bold font-mono tracking-widest cursor-pointer transition-colors inline-block"
                                id={`evidence-zoom-btn-${o.id}`}
                              >
                                {o.paymentScreenshot === "COD" ? "Review COD Order" : "Review Proof"}
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteOrder(o.id)}
                              className="p-1 px-2 hover:bg-red-500/10 text-gray-600 hover:text-red-400 border border-transparent hover:border-red-500/20 transition-colors cursor-pointer inline-block"
                              id={`delete-o-btn-${o.id}`}
                              title="Delete Order Entry"
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-20 text-gray-500 font-mono uppercase text-xs tracking-wider">
                            No ledger transactions recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* MODAL WINDOW 1: ADD OR EDIT PRODUCT */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md cursor-zoom-out" onClick={() => setIsProductModalOpen(false)} />
          
          <div className="relative bg-[#09090A] border border-[#D4AF37]/35 p-8 max-w-xl w-full text-white z-10 shadow-2xl">
            <button
              onClick={() => setIsProductModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
            <h3 className="text-sm font-serif tracking-[0.2em] uppercase text-[#D4AF37] mb-6">
              {editingProduct ? "Modify Timepiece calibration" : "Craft Custom Chronicle Model"}
            </h3>

            <form onSubmit={handleProductSubmit} className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 mb-1">Timepiece Model Name</label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Novier Grand Master"
                    className="w-full bg-[#111113] border border-white/10 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Brand Atelier</label>
                  <input
                    type="text"
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    placeholder="NOVIER GENÉVE"
                    className="w-full bg-[#111113] border border-white/10 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-400 mb-1">Price (EGP)</label>
                  <input
                    type="number"
                    required
                    value={pPrice}
                    onChange={(e) => setPPrice(Number(e.target.value))}
                    className="w-full bg-[#111113] border border-white/10 px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full bg-[#111113] border border-white/10 px-3 py-2 text-white outline-none"
                  >
                    <option value="Metal Watches">Metal Watches</option>
                    <option value="Leather Watches">Leather Watches</option>
                    <option value="Luxury Watches">Luxury Watches</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">Stock quantity</label>
                  <input
                    type="number"
                    required
                    value={pStock}
                    onChange={(e) => setPStock(Number(e.target.value))}
                    className="w-full bg-[#111113] border border-white/10 px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Description Narrative</label>
                <textarea
                  rows={2}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  placeholder="Brand description here..."
                  className="w-full bg-[#111113] border border-white/10 px-3 py-2 text-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 mb-1">Colors Option (hex separated)</label>
                  <input
                    type="text"
                    value={pColors}
                    onChange={(e) => setPColors(e.target.value)}
                    placeholder="#D4AF37, #C0C0C0"
                    className="w-full bg-[#111113] border border-white/10 px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Spec specs (newline split)</label>
                  <textarea
                    rows={2}
                    value={pSpecs}
                    onChange={(e) => setPSpecs(e.target.value)}
                    placeholder="Case Thickness: 8mm&#10;Power: 60 Hours"
                    className="w-full bg-[#111113] border border-white/10 px-3 py-2 text-white resize-none"
                  />
                </div>
              </div>

              {/* Product photo upload (Base64 file or direct web URL) */}
              <div className="space-y-2">
                <label className="block text-gray-400">Timepiece Visual (Base64 or Public Image URL)</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="text"
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    placeholder="Insert HTTPS Image link here"
                    className="flex-grow bg-[#111113] border border-white/10 px-3 py-2 text-xs text-white"
                  />
                  <div className="relative cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <span className="px-3 py-2 border border-white/10 hover:border-[#D4AF37] bg-[#1C1C1E] text-white flex items-center gap-1.5 cursor-pointer">
                      <UploadCloud className="w-3.5 h-3.5 text-[#D4AF37]" /> Upload
                    </span>
                  </div>
                </div>
                {pImage && (
                  <div className="mt-2 text-center">
                    <img src={pImage || undefined} className="max-h-24 mx-auto object-contain border" alt="pre" />
                  </div>
                )}
              </div>

              {/* Additional Multiple Images for Gallery Showcase */}
              <div className="space-y-3 pt-2 border-t border-white/5">
                <div className="flex justify-between items-center">
                  <label className="block text-gray-400 font-sans tracking-wide text-[10px] uppercase">
                    Additional Gallery Images ({pImages.length})
                  </label>
                  <label className="text-[10px] text-gray-400 cursor-pointer hover:text-white flex items-center gap-1">
                    <UploadCloud className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Upload Multiple ⚜</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleAdditionalImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    id="new-gallery-url-input"
                    placeholder="Paste another public image link and press Enter"
                    className="flex-grow bg-[#111113] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = e.currentTarget.value.trim();
                        if (val) {
                          setPImages(prev => [...prev, val].filter((v, i, a) => a.indexOf(v) === i));
                          e.currentTarget.value = "";
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById("new-gallery-url-input") as HTMLInputElement;
                      if (input && input.value.trim()) {
                        const val = input.value.trim();
                        setPImages(prev => [...prev, val].filter((v, i, a) => a.indexOf(v) === i));
                        input.value = "";
                      }
                    }}
                    className="px-3 bg-white/5 border border-white/10 hover:border-[#D4AF37] hover:bg-white/10 text-xs font-semibold cursor-pointer text-white"
                  >
                    Add
                  </button>
                </div>

                {pImages.length > 0 && (
                  <div className="grid grid-cols-5 gap-2 max-h-36 overflow-y-auto p-1 bg-black/40 border border-white/5">
                    {pImages.map((imgUrl, index) => (
                      <div key={index} className="relative aspect-square border border-white/10 group bg-black flex items-center justify-center p-1 overflow-hidden">
                        <img src={imgUrl} className="max-h-full max-w-full object-contain" alt={`gallery-${index}`} />
                        <button
                          type="button"
                          onClick={() => {
                            setPImages(prev => prev.filter((_, idx) => idx !== index));
                          }}
                          className="absolute inset-0 bg-red-900/80 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity cursor-pointer duration-200"
                        >
                          ✕ Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4 border-t border-white/5 justify-end">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-6 py-2 border border-white/10 hover:bg-white/5 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-8 py-2 bg-gradient-to-r from-amber-300 to-amber-500 font-semibold text-black cursor-pointer"
                >
                  Commit Model
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL WINDOW 2: ORDER DETAILS & PAYMENT SCREENSHOT EXPLORER */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md cursor-zoom-out" onClick={() => setSelectedOrder(null)} />
          
          <div className="relative bg-[#09090A] border border-[#D4AF37]/35 max-w-3xl w-full text-white z-10 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
            
            {/* Left Col: Order Specifications details */}
            <div className="p-6 md:p-8 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] tracking-widest text-[#D4AF37] font-mono uppercase">ORDER DETAILS RECORD</span>
                  <h3 className="text-sm font-serif text-white tracking-widest uppercase">{selectedOrder.id}</h3>
                  <p className="text-[9px] text-gray-500 font-mono">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-4 text-xs font-mono text-gray-300">
                <div className="space-y-1.5">
                  <p className="text-gray-400">Customer Logistics:</p>
                  <p className="text-white font-sans font-light"><strong className="text-gray-500">Name:</strong> {selectedOrder.customerName}</p>
                  <p><strong className="text-gray-500">Phone:</strong> {selectedOrder.phone}</p>
                  <p><strong className="text-gray-500">Payment:</strong> {selectedOrder.paymentScreenshot === "COD" ? "Cash on Delivery (COD)" : "InstaPay / Mobile Wallet"}</p>
                  <p className="text-xs text-white max-w-xs"><strong className="text-gray-500">Address:</strong> {selectedOrder.address}, {selectedOrder.governorate}</p>
                  {selectedOrder.notes && <p className="italic text-gray-500 font-sans font-light bg-white/[0.02] p-2 text-[11px] border-l-2 border-[#D4AF37]"><strong className="text-gray-400 not-italic font-mono uppercase text-[9px]">Note:</strong> "{selectedOrder.notes}"</p>}
                </div>

                <div className="border-t border-white/5 pt-4">
                  <p className="text-gray-400 mb-2">Acquired Items Ledger:</p>
                  <ul className="space-y-2 text-[11px] text-gray-200">
                    {selectedOrder.items.map((it, idx) => (
                      <li key={idx} className="flex justify-between items-center py-1 border-b border-white/[0.02]">
                        <span className="flex items-center gap-1.5 flex-wrap">
                          <span>• {it.quantity}x {it.productName}</span>
                          <span className="inline-flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] text-gray-400 font-mono uppercase">
                            <span 
                              className="w-2 h-2 rounded-full border border-white/15 inline-block" 
                              style={{ backgroundColor: it.selectedColor }}
                            />
                            {getColorName(it.selectedColor)}
                          </span>
                        </span>
                        <span className="text-[#D4AF37]">{formatPrice(it.price * it.quantity)}</span>
                      </li>
                    ))}
                    <li className="flex justify-between text-gray-400 pt-2 border-t border-white/5">
                      <span>Delivery Fee:</span>
                      <span>{formatPrice(selectedOrder.shippingFee)}</span>
                    </li>
                    <li className="flex justify-between font-bold text-[#D4AF37] text-xs pt-2">
                      <span>TOTAL ESCROW VALUE:</span>
                      <span>{formatPrice(selectedOrder.totalAmount)}</span>
                    </li>
                  </ul>
                </div>

                <div className="border-t border-white/5 pt-4 space-y-2">
                  <p className="text-gray-500 text-[10px] uppercase">Verify Settlement Pipeline:</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleUpdateOrderStatus(selectedOrder.id, "processing")}
                      className={`px-3 py-1.5 text-[9px] uppercase tracking-widest border transition-all cursor-pointer ${
                        selectedOrder.status === 'processing' ? "bg-blue-500/10 border-blue-500/40 text-blue-400" : "bg-transparent border-white/10 text-gray-400"
                      }`}
                    >
                      Process
                    </button>
                    <button
                      onClick={() => handleUpdateOrderStatus(selectedOrder.id, "shipped")}
                      className={`px-3 py-1.5 text-[9px] uppercase tracking-widest border transition-all cursor-pointer ${
                        selectedOrder.status === 'shipped' ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400" : "bg-transparent border-white/10 text-gray-400"
                      }`}
                    >
                      Ship
                    </button>
                    <button
                      onClick={() => handleUpdateOrderStatus(selectedOrder.id, "cancelled")}
                      className={`px-3 py-1.5 text-[9px] uppercase tracking-widest border transition-all cursor-pointer ${
                        selectedOrder.status === 'cancelled' ? "bg-red-500/10 border-red-500/40 text-red-500" : "bg-transparent border-white/10 text-gray-400"
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col: Interactive Visual Evidence zoom panel */}
            <div className="p-6 md:p-8 bg-[#0E0E10] border-t md:border-t-0 md:border-l border-white/5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] tracking-widest text-[#D4AF37] font-mono uppercase mb-2 block">VERIFIED EVIDENCE PREVIEW</span>
                <p className="text-[10px] text-gray-500 font-sans font-light mb-4">Zoom proof image of Bank or Wallet statement uploaded by {selectedOrder.customerName}.</p>
                
                {selectedOrder.paymentScreenshot && selectedOrder.paymentScreenshot !== "COD" ? (
                  <div className="w-full bg-black border border-white/10 flex items-center justify-center relative overflow-hidden group shadow-inner">
                    <img
                      src={selectedOrder.paymentScreenshot || undefined}
                      alt="Bank Statement Upload"
                      className="max-h-80 max-w-full object-contain p-2"
                    />
                  </div>
                ) : selectedOrder.paymentScreenshot === "COD" ? (
                  <div className="border border-[#D4AF37]/30 bg-black/60 p-6 text-center space-y-3">
                    <div className="text-[#D4AF37] text-2xl">🚚</div>
                    <p className="text-[11px] font-semibold text-[#D4AF37] font-mono uppercase tracking-widest">
                      CASH ON DELIVERY
                    </p>
                    <p className="text-[10px] text-gray-400 font-sans leading-relaxed">
                      Customer requested physical inspection and Cash on Delivery. Collect a total of <strong className="text-white font-mono">{formatPrice(selectedOrder.totalAmount)}</strong> at the doorstep.
                    </p>
                  </div>
                ) : (
                  <div className="border border-dashed border-white/10 p-10 text-center text-gray-600 uppercase text-[10px]">
                    No image uploaded.
                  </div>
                )}
              </div>

              <div className="pt-6 border-t border-white/5 flex gap-4">
                <button
                  onClick={() => handleDeleteOrder(selectedOrder.id)}
                  className="px-4 py-2 text-red-400 border border-transparent hover:border-red-500/30 text-[10px] tracking-widest uppercase font-mono cursor-pointer"
                >
                  Purge order
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 py-2 bg-[#D4AF37] hover:bg-amber-400 text-black font-semibold text-[10px] tracking-widest uppercase cursor-pointer"
                >
                  Close records
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
