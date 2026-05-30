import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ShieldCheck, Landmark, UploadCloud, ChevronRight, CheckCircle, Smartphone, MapPin, NotepadText } from "lucide-react";
import { CartItem, Order } from "../types";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onOrderSuccess: (order: Order) => void;
  clearCart: () => void;
}

const EGYPT_GOVERNORATES = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Qalyubia",
  "Dakahlia",
  "Suez",
  "Port Said",
  "Red Sea",
  "Sharqia",
  "Gharbia",
  "Monufia",
  "Beheira",
  "Fayoum",
  "Beni Suef",
  "Minya",
  "Asyut",
  "Sohag",
  "Qena",
  "Luxor",
  "Aswan",
  "Damietta",
  "Ismaillia"
];

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  onOrderSuccess,
  clearCart,
}: CheckoutModalProps) {
  // Multistep index: 1 = Shipping info, 2 = Payment Upload Proof, 3 = Complete & Send
  const [step, setStep] = useState<number>(1);
  const [fullName, setFullName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [governorate, setGovernorate] = useState<string>("Cairo");
  const [notes, setNotes] = useState<string>("");
  const [screenshotBase64, setScreenshotBase64] = useState<string>("");
  const [uploading, setUploading] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'transfer'>('cod');
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = 80; // Fixed EGP rate
  const total = subtotal + shippingFee;

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(p);
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !address || !governorate) {
      setValidationError("Please fill out all mandatory logistics fields.");
      return;
    }
    setValidationError("");
    setStep(2);
  };

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotBase64(reader.result as string);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotBase64(reader.result as string);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFinalOrderSubmit = async () => {
    if (paymentMethod === 'transfer' && !screenshotBase64) {
      setValidationError("Please upload a bank or wallet payment transfer screenshot to proceed.");
      return;
    }

    try {
      const orderData = {
        customerName: fullName,
        phone,
        address,
        governorate,
        notes,
        items: cartItems.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          selectedColor: item.selectedColor
        })),
        paymentScreenshot: paymentMethod === 'cod' ? "COD" : screenshotBase64
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        throw new Error("Failed to process transaction with Geneva servers.");
      }

      const orderResult: Order = await response.json();
      
      // Clear errors
      setValidationError("");
      setLastPlacedOrder(orderResult);

      // Trigger success lifecycle
      onOrderSuccess(orderResult);
      clearCart();
      setStep(3);
    } catch (err: any) {
      setValidationError(err.message || "Something went wrong.");
    }
  };

  const sendWhatsAppNotification = (order: Order) => {
    const watchList = order.items.map(item => {
      return `   - ${item.quantity}x ${item.productName} (${item.selectedColor} finish) @ ${formatPrice(item.price)} each`;
    }).join("\n");

    const message = `⚜ NOVIER WATCHES - NEW SECURE ORDER ⚜
-------------------------------------------
Order Number: ${order.id}
Client Name: ${order.customerName}
Phone Number: ${order.phone}
Logistics Address: ${order.address}
Governorate: ${order.governorate}
Special Instructions: ${order.notes || "None"}

-------------------------------------------
ACQUIRED TIMEPIECES:
${watchList}

-------------------------------------------
FINANCIAL SUMMARY:
Items Subtotal: ${formatPrice(order.totalAmount - order.shippingFee)}
Fixed Secured Shipping: ${formatPrice(order.shippingFee)}
-------------------------------------------
★ ACQUISITION TOTAL: ${formatPrice(order.totalAmount)}
-------------------------------------------
Payment Method: ${order.paymentScreenshot === "COD" ? "Cash on Delivery" : "InstaPay / Vodafone Cash"}
-------------------------------------------
Note: The customer will contact us to follow up on the order.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=201062018266&text=${encodedMessage}`;
    window.open(whatsappUrl, "_blank");
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={step === 3 ? undefined : onClose}
          className={`fixed inset-0 bg-black/95 backdrop-blur-md ${step === 3 ? "cursor-default" : "cursor-pointer"}`}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-[#0A0A0B] border border-[#D4AF37]/30 max-w-lg w-full text-white overflow-hidden shadow-[0_25px_60px_-15px_rgba(212,175,55,0.2)] z-10"
          id="checkout-modal-form"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <h2 className="text-xs tracking-[0.25em] font-serif uppercase text-white">
                NOVIER SECURE CHECKOUT
              </h2>
            </div>
            {step < 3 && (
              <button
                onClick={onClose}
                className="p-1 px-2 hover:bg-white/5 text-gray-400 hover:text-white border border-transparent hover:border-white/10 transition-all cursor-pointer"
                id="close-checkout-btn"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Stepper progress */}
          <div className="bg-black/40 px-6 py-2 border-b border-white/5 flex justify-between text-[10px] tracking-widest text-gray-500 uppercase font-mono">
            <span className={step === 1 ? "text-[#D4AF37] font-semibold" : ""}>1. Logistics</span>
            <span className="text-gray-700">➔</span>
            <span className={step === 2 ? "text-[#D4AF37] font-semibold" : ""}>2. Payment Proof</span>
            <span className="text-gray-700">➔</span>
            <span className={step === 3 ? "text-[#D4AF37] font-semibold" : ""}>3. Confirmed</span>
          </div>

          {/* Main Content Areas */}
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto no-scrollbar">
            {validationError && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono tracking-wide flex items-center gap-2 rounded-none">
                <span>⚠️</span> {validationError}
              </div>
            )}

            {step === 1 && (
              <form onSubmit={handleStep1Submit} className="space-y-4">
                <div>
                  <label className="block text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-1.5 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-[#D4AF37]" /> Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full bg-[#111113] border border-white/10 hover:border-white/20 focus:border-[#D4AF37] text-white text-xs px-4 py-3 placeholder-gray-500 focus:outline-none focus:ring-0 rounded-none transition-colors"
                    id="checkout-fullname-input"
                  />
                </div>

                <div>
                  <label className="block text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-1.5 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-[#D4AF37]" /> Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 01062018266"
                    className="w-full bg-[#111113] border border-white/10 hover:border-white/20 focus:border-[#D4AF37] text-white text-xs px-4 py-3 placeholder-gray-500 focus:outline-none focus:ring-0 rounded-none transition-colors"
                    id="checkout-phone-input"
                  />
                </div>

                <div>
                  <label className="block text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" /> Delivery Address
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street name, Building number, Apartment"
                    className="w-full bg-[#111113] border border-white/10 hover:border-white/20 focus:border-[#D4AF37] text-white text-xs px-4 py-3 placeholder-gray-500 focus:outline-none focus:ring-0 rounded-none transition-colors"
                    id="checkout-address-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-1.5 flex items-center gap-1.5">
                      Governorate
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="w-full bg-[#111113] border border-white/10 hover:border-white/20 focus:border-[#D4AF37] text-white text-xs px-4 py-3 focus:outline-none focus:ring-0 rounded-none transition-colors"
                      id="checkout-governorate-input"
                    >
                      {EGYPT_GOVERNORATES.map((gov) => (
                        <option key={gov} value={gov} className="bg-[#0A0A0B]">
                          {gov}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-1.5 flex items-center gap-1.5">
                      Fixed Shipping Fee
                    </label>
                    <div className="w-full bg-white/[0.02] border border-white/5 text-[#D4AF37] text-xs px-4 py-3 font-mono font-medium">
                      80 EGP
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-1.5 flex items-center gap-1.5">
                    <NotepadText className="w-3.5 h-3.5 text-[#D4AF37]" /> Chrono Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="E.g. security codes, preferred delivery time"
                    className="w-full bg-[#111113] border border-white/10 hover:border-white/20 focus:border-[#D4AF37] text-white text-xs px-4 py-3 placeholder-gray-500 focus:outline-none focus:ring-0 rounded-none transition-colors resize-none"
                    id="checkout-notes-input"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 mt-6 bg-gradient-to-r from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black font-semibold tracking-widest uppercase text-[11px] rounded-none focus:outline-none cursor-pointer flex items-center justify-center gap-1"
                  id="checkout-next-btn"
                >
                  Proceed to Escrow Wire <ChevronRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-6">
                {/* Segment Selector */}
                <div className="flex border border-white/5 bg-black/40 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('cod');
                      setValidationError('');
                    }}
                    className={`flex-1 py-2.5 text-[10px] tracking-widest font-mono uppercase text-center cursor-pointer transition-all ${
                      paymentMethod === 'cod'
                        ? "bg-[#D4AF37] text-black font-semibold shadow-[0_2px_8px_rgba(212,175,55,0.2)]"
                        : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
                    }`}
                  >
                    Cash on Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('transfer');
                      setValidationError('');
                    }}
                    className={`flex-1 py-2.5 text-[10px] tracking-widest font-mono uppercase text-center cursor-pointer transition-all ${
                      paymentMethod === 'transfer'
                        ? "bg-[#D4AF37] text-black font-semibold shadow-[0_2px_8px_rgba(212,175,55,0.2)]"
                        : "text-gray-400 hover:text-white hover:bg-white/[0.02]"
                    }`}
                  >
                    InstaPay / Vodafone Cash
                  </button>
                </div>

                {paymentMethod === 'cod' ? (
                  <div className="p-5 bg-gradient-to-br from-[#0F0F10] to-[#070708] border border-[#D4AF37]/20 space-y-4">
                    <div className="flex items-center gap-2.5 text-[#D4AF37]">
                      <span>🚚</span>
                      <span className="text-[11px] font-semibold uppercase tracking-widest">
                        CASH ON DELIVERY (COD)
                      </span>
                    </div>
                    <div className="text-xs text-gray-300 leading-relaxed space-y-3 font-sans">
                      <p>
                        Inspect your luxury watch package physically at your doorstep before issuing any cash payment to the courier. We support smooth physical inspections on delivery.
                      </p>
                      <p className="font-mono text-[10px] text-[#D4AF37] border-t border-white/5 pt-3">
                        Total Cash Amount: <span className="text-white font-semibold">{formatPrice(total)}</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Bank Escrow info box */}
                    <div className="p-4 bg-[#0E0E10] border border-[#D4AF37]/20 text-[#D4AF37] space-y-3">
                      <div className="flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-[#D4AF37]" />
                        <span className="text-[11px] font-semibold uppercase tracking-widest">
                          EGYPT WIRE INSTRUCTIONS
                        </span>
                      </div>
                      <div className="text-xs space-y-1.5 tracking-wide text-gray-300 font-mono">
                        <p>💳 <strong className="text-white">InstaPay Address:</strong> 01062018266</p>
                        <p>📱 <strong className="text-white">Vodafone Cash:</strong> 01062018266</p>
                        <p>💵 <strong className="text-white">Amount to Pay (Fixed Inc):</strong> {formatPrice(total)}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-[11px] tracking-widest uppercase text-gray-400 font-mono mb-1.5">
                        Upload Bank Transfer Screenshot
                      </label>
                      
                      {/* Drag and Drop Box */}
                      <div
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        className="border-2 border-dashed border-white/10 bg-[#0E0E10] hover:border-[#D4AF37]/50 active:border-[#D4AF37] p-8 text-center transition-colors cursor-pointer relative"
                      >
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleScreenshotUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          id="screenshot-file-picker"
                        />
                        
                        {screenshotBase64 ? (
                          <div className="space-y-4">
                            <img
                              src={screenshotBase64 || undefined}
                              alt="Screenshot Preview"
                              className="max-h-56 mx-auto object-contain border border-[#D4AF37]/20"
                              id="uploaded-screenshot-preview"
                            />
                            <p className="text-[10px] text-[#D4AF37] uppercase font-mono tracking-widest">
                              ✓ Transfer proof uploaded successfully
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-2 text-gray-400 flex flex-col items-center">
                            <UploadCloud className="w-8 h-8 text-[#D4AF37]/70" />
                            <span className="text-xs tracking-wider font-light">
                              Drag and drop proof screenshot, or <strong className="text-[#D4AF37] font-medium">browse</strong>
                            </span>
                            <span className="text-[9px] text-gray-600 uppercase font-mono">
                              Image size (JPEG/PNG) up to 10MB
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                <div className="flex gap-4 pt-4 border-t border-white/5">
                  <button
                    onClick={() => setStep(1)}
                    className="px-6 py-4 bg-transparent border border-white/10 text-gray-300 hover:text-white hover:border-white/30 text-xs uppercase tracking-widest font-mono cursor-pointer"
                    id="checkout-prev-btn"
                  >
                    Logistics
                  </button>

                  <button
                    onClick={handleFinalOrderSubmit}
                    disabled={paymentMethod === 'transfer' && (!screenshotBase64 || uploading)}
                    className={`flex-1 py-4 text-center text-xs tracking-[0.2em] font-semibold uppercase cursor-pointer rounded-none transition-all ${
                      paymentMethod === 'cod' || (screenshotBase64 && !uploading)
                        ? "bg-gradient-to-r from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black shadow-lg shadow-[#D4AF37]/15"
                        : "bg-white/5 border border-white/10 text-gray-600 cursor-not-allowed"
                    }`}
                    id="checkout-finalize-btn"
                  >
                    Place Secure Order
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="text-center py-8 space-y-6">
                <CheckCircle className="w-16 h-16 text-[#D4AF37] mx-auto animate-pulse" />
                <div>
                  <h3 className="text-lg font-serif tracking-widest text-white uppercase mb-2">
                    GENEVA ESCROW ACQUIRED
                  </h3>
                  <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                    Your luxury order has been stored in NOVIER secure records. 
                    You can optionally track your shipment and connect with our customer assistant directly on WhatsApp.
                  </p>
                </div>

                <div className="p-4 bg-[#0E0E10] border border-white/5 max-w-sm mx-auto font-mono text-left text-xs space-y-2 text-gray-300">
                  <p>⚜ <strong className="text-white">Customer Name:</strong> {fullName}</p>
                  <p>📱 <strong className="text-white">Phone:</strong> {phone}</p>
                  <p>💵 <strong className="text-white">Total Amount Paid:</strong> {lastPlacedOrder ? formatPrice(lastPlacedOrder.totalAmount) : formatPrice(total)}</p>
                  <p>🚚 <strong className="text-white">Shipping Governorate:</strong> {governorate}</p>
                </div>

                <div className="flex flex-col gap-3 max-w-sm mx-auto pt-2">
                  <button
                    onClick={() => {
                      if (lastPlacedOrder) {
                        sendWhatsAppNotification(lastPlacedOrder);
                      }
                    }}
                    className="w-full py-3.5 bg-[#25D366] text-black font-semibold text-[10px] tracking-widest uppercase hover:bg-[#20ba59] transition-colors cursor-pointer rounded-none flex items-center justify-center gap-2"
                    id="checkout-complete-whatsapp-btn"
                  >
                    <Smartphone className="w-4 h-4" /> Track Order on WhatsApp (Optional)
                  </button>

                  <button
                    onClick={onClose}
                    className="w-full py-3.5 bg-transparent border border-white/10 text-gray-400 hover:text-white hover:border-white/30 text-[10px] tracking-widest uppercase cursor-pointer rounded-none transition-colors"
                    id="checkout-complete-close-btn"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
