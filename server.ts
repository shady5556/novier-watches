import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";

interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  description: string;
  category: string;
  image: string;
  images: string[];
  colors: string[];
  specifications: string[];
  stock: number;
  rating?: number;
}

interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  selectedColor: string;
}

interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  governorate: string;
  notes?: string;
  items: OrderItem[];
  shippingFee: number;
  totalAmount: number;
  paymentScreenshot: string;
  status: 'pending' | 'processing' | 'shipped' | 'cancelled';
  createdAt: string;
}

const JWT_SECRET = process.env.JWT_SECRET || "novier_secret_essence_of_luxury_watchmaker_2026";
const ADMIN_PASSWORD_HASH = crypto.createHash("sha256").update(process.env.ADMIN_PASSWORD || "01027121333").digest("hex");

// Local DB Path
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial default luxury watch catalog in Egyptian Pounds (EGP)
const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "prod_grand_heritage",
    name: "Novier Grand Heritage",
    brand: "NOVIER GENÉVE",
    price: 145000,
    category: "Metal Watches",
    description: "An exquisite tribute to Swiss mechanical precision, featuring an obsidian-black sunburst face, elegant gold indices, a case of solid 18-karat yellow gold, and our signature fluted bezel. Equipped with the legendary calibre Noel automatic movement.",
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800",
    images: [
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800",
      "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800",
      "https://images.unsplash.com/photo-1539874754764-5a96559165b0?q=80&w=800"
    ],
    colors: ["#D4AF37", "#C0C0C0"],
    specifications: [
      "Movement: Swiss Automatic Perpetual",
      "Power Reserve: 72 Hours",
      "Case Diameter: 41 millimeter",
      "Waterproofing: 100 meters / 330 feet",
      "Strap: 18k Gold Clasp Jubilee Bracelet"
    ],
    stock: 5,
    rating: 4.9
  },
  {
    id: "prod_royal_sport",
    name: "Novier Royal Oak Sport",
    brand: "NOVIER CHRONOS",
    price: 198000,
    category: "Luxury Watches",
    description: "Designed for those with a flair for active high refinement. It sets state-of-the-art tapisserie dials inside an ultra-fine titanium casing with gold-plated hexagon bezel screws and an glass-back view of our bespoke skeleton mechanical wheel.",
    image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800",
    images: [
      "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800",
      "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=800"
    ],
    colors: ["#C0C0C0", "#1C1C1E", "#D4AF37"],
    specifications: [
      "Movement: Skeleton Self-Winding Caliber",
      "Power Reserve: 62 Hours",
      "Case Diameter: 42 millimeter",
      "Waterproofing: 50 meters / 165 feet",
      "Crystal: Raised Scratch-Resistant Sapphire"
    ],
    stock: 3,
    rating: 5.0
  },
  {
    id: "prod_lelegance",
    name: "Novier L'Elegance Dress",
    brand: "NOVIER ATELIER",
    price: 110000,
    category: "Leather Watches",
    description: "An elegant masterclass in luxurious understatement. Deepest black dial face styled with sand-brushed rose gold contours and high-grade alligator-embossed French calfskin strap for executive dinners.",
    image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800",
    images: [
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800",
      "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=800"
    ],
    colors: ["#E5C1CD", "#C0C0C0"],
    specifications: [
      "Movement: Hand-Wound Minimal Caliber",
      "Power Reserve: 40 Hours",
      "Case Thickness: 6.8 millimeters (Ultra-Thin)",
      "Strap: Double-Fold Alligator Calfskin",
      "Hands: Premium Diamond-Cut Sword Profiles"
    ],
    stock: 8,
    rating: 4.8
  },
  {
    id: "prod_cosmo_chrono",
    name: "Novier Cosmograph Chrono",
    brand: "NOVIER RACING",
    price: 220000,
    category: "Luxury Watches",
    description: "Built for competitive visionaries and racing masters. This striking chronograph offers functional precision tri-compax subdials, a polished jet-black ceramic tachymeter scale bezel, and high-contrast dual subseconds.",
    image: "https://images.unsplash.com/photo-1622434641406-a158123450f9?q=80&w=800",
    images: [
      "https://images.unsplash.com/photo-1622434641406-a158123450f9?q=80&w=800",
      "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=800"
    ],
    colors: ["#1C1C1E", "#C0C0C0"],
    specifications: [
      "Movement: Official COSC Certified Chronograph",
      "Power Reserve: 72 Hours",
      "Functions: Dual Interval Sweeper Stopwatch",
      "Waterproofing: 100 meters / 330 feet",
      "Indices: High-intensity Phosphor Lume"
    ],
    stock: 4,
    rating: 4.9
  }
];

// Load database state
function loadDatabase() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialData = { products: DEFAULT_PRODUCTS, orders: [] };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf8");
      return initialData;
    }
    const content = fs.readFileSync(DB_FILE, "utf8");
    const data = JSON.parse(content);
    
    // Ensure both keys exist
    if (!data.products) data.products = DEFAULT_PRODUCTS;
    if (!data.orders) data.orders = [];

    // Auto-migrate old categories to the new ones
    let migrated = false;
    data.products = data.products.map((p: any) => {
      let currentCat = p.category;
      let newCat = currentCat;
      if (currentCat === "Heritage") {
        newCat = "Metal Watches";
      } else if (currentCat === "Sport" || currentCat === "Chronograph") {
        newCat = "Luxury Watches";
      } else if (currentCat === "Minimalist") {
        newCat = "Leather Watches";
      }
      if (newCat !== currentCat) {
        migrated = true;
        return { ...p, category: newCat };
      }
      return p;
    });

    if (migrated) {
      console.log("Migrated database categories successfully.");
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
    }

    return data;
  } catch (error) {
    console.error("Database loading failed, fallback to defaults.", error);
    return { products: DEFAULT_PRODUCTS, orders: [] };
  }
}

// Save database state
function saveDatabase(data: { products: Product[]; orders: Order[] }) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Failed to persist database state:", error);
  }
}

// Token Verification Utilities
function generateToken(username: string): string {
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  const payload = { username, expiresAt };
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${signature}`;
}

function verifyTokenPayload(token: string): { username: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const computedSignature = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64url");
    if (computedSignature !== signature) return null;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (payload.expiresAt < Date.now()) return null;
    return { username: payload.username };
  } catch {
    return null;
  }
}

// Protect API with custom Admin token
function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Access denied. Premium credentials required." });
  }
  const token = authHeader.substring(7);
  const validated = verifyTokenPayload(token);
  if (!validated) {
    return res.status(403).json({ error: "Session expired or invalid token." });
  }
  next();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Configure high size limit to support Base64 images for payment statements
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // 1. PRODUCTS API
  app.get("/api/products", (req, res) => {
    const db = loadDatabase();
    res.json(db.products);
  });

  app.get("/api/products/:id", (req, res) => {
    const db = loadDatabase();
    const prod = db.products.find((p: Product) => p.id === req.params.id);
    if (!prod) return res.status(404).json({ error: "Watches item not found" });
    res.json(prod);
  });

  app.post("/api/products", requireAdmin, (req, res) => {
    const db = loadDatabase();
    const { name, brand, price, description, category, image, images, colors, specifications, stock } = req.body;
    
    if (!name || !price || !image) {
      return res.status(400).json({ error: "Specifications mismatch: Name, Price, and Brand are mandatory." });
    }

    const newProduct: Product = {
      id: "prod_" + crypto.randomBytes(4).toString("hex"),
      name,
      brand: brand || "NOVIER GENÉVE",
      price: Number(price),
      description: description || "Signature luxury watchmanship timepiece.",
      category: category || "Heritage",
      image,
      images: Array.isArray(images) && images.length > 0 ? images : [image],
      colors: Array.isArray(colors) && colors.length > 0 ? colors : ["#C0C0C0"],
      specifications: Array.isArray(specifications) ? specifications : [],
      stock: stock !== undefined ? Number(stock) : 5,
      rating: 5.0
    };

    db.products.unshift(newProduct);
    saveDatabase(db);
    res.status(201).json(newProduct);
  });

  app.put("/api/products/:id", requireAdmin, (req, res) => {
    const db = loadDatabase();
    const index = db.products.findIndex((p: Product) => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Timepiece does not exist." });

    const updated = {
      ...db.products[index],
      ...req.body,
      price: req.body.price !== undefined ? Number(req.body.price) : db.products[index].price,
      stock: req.body.stock !== undefined ? Number(req.body.stock) : db.products[index].stock,
    };

    db.products[index] = updated;
    saveDatabase(db);
    res.json(updated);
  });

  app.delete("/api/products/:id", requireAdmin, (req, res) => {
    const db = loadDatabase();
    const initialLen = db.products.length;
    db.products = db.products.filter((p: Product) => p.id !== req.params.id);
    if (db.products.length === initialLen) {
      return res.status(404).json({ error: "Product item not found" });
    }
    saveDatabase(db);
    res.json({ success: true, message: "Luxury product deleted successfully." });
  });

  // 2. ORDERS API
  app.get("/api/orders", requireAdmin, (req, res) => {
    const db = loadDatabase();
    res.json(db.orders);
  });

  app.post("/api/orders", (req, res) => {
    const db = loadDatabase();
    const { customerName, phone, address, governorate, notes, items, paymentScreenshot } = req.body;

    if (!customerName || !phone || !address || !governorate || !items || !items.length) {
      return res.status(400).json({ error: "Order rejected. Please provide clean logistics details." });
    }

    // Double check prices and calculate
    let subtotal = 0;
    const validatedItems = items.map((clientItem: any) => {
      const match = db.products.find((p: Product) => p.id === clientItem.productId);
      const originalPrice = match ? match.price : clientItem.price;
      subtotal += originalPrice * clientItem.quantity;

      // Reduce product stock if enough is available
      if (match) {
        match.stock = Math.max(0, match.stock - clientItem.quantity);
      }

      return {
        productId: clientItem.productId,
        productName: clientItem.productName,
        price: originalPrice,
        quantity: clientItem.quantity,
        selectedColor: clientItem.selectedColor || "#C0C0C0"
      };
    });

    const shippingFee = 80; // Fixed EGP
    const totalAmount = subtotal + shippingFee;

    const newOrder: Order = {
      id: "NOV-" + Math.floor(100000 + Math.random() * 900000).toString(),
      customerName,
      phone,
      address,
      governorate,
      notes,
      items: validatedItems,
      shippingFee,
      totalAmount,
      paymentScreenshot: paymentScreenshot || "",
      status: "pending",
      createdAt: new Date().toISOString()
    };

    db.orders.unshift(newOrder);
    saveDatabase(db);
    res.status(201).json(newOrder);
  });

  app.put("/api/orders/:id/status", requireAdmin, (req, res) => {
    const db = loadDatabase();
    const orderIndex = db.orders.findIndex((o: Order) => o.id === req.params.id);
    if (orderIndex === -1) return res.status(404).json({ error: "Order does not exist" });

    const { status } = req.body;
    if (!["pending", "processing", "shipped", "cancelled"].includes(status)) {
      return res.status(400).json({ error: "Illegal status transit." });
    }

    db.orders[orderIndex].status = status;
    saveDatabase(db);
    res.json(db.orders[orderIndex]);
  });

  app.delete("/api/orders/:id", requireAdmin, (req, res) => {
    const db = loadDatabase();
    const initialLen = db.orders.length;
    db.orders = db.orders.filter((o: Order) => o.id !== req.params.id);
    if (db.orders.length === initialLen) {
      return res.status(404).json({ error: "Order not found" });
    }
    saveDatabase(db);
    res.json({ success: true, message: "Order records deleted safely." });
  });

  // 3. ADMIN AUTH API
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Please enter your administrative credentials." });
    }

    const inputHash = crypto.createHash("sha256").update(password).digest("hex");
    if (username === "shady" && inputHash === ADMIN_PASSWORD_HASH) {
      const token = generateToken("shady");
      return res.json({ token, username: "shady", success: true });
    }

    res.status(401).json({ error: "Incorrect administrative password or luxury level passcode." });
  });

  app.get("/api/admin/verify", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.json({ authenticated: false });
    }
    const token = authHeader.substring(7);
    const payload = verifyTokenPayload(token);
    if (!payload) {
      return res.json({ authenticated: false });
    }
    res.json({ authenticated: true, username: payload.username });
  });

  // Vite middleware for dev or standard express routers in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        watch: {
          ignored: ["**/data/**", "**/db.json"]
        }
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NOVIER WATCHES server is gliding gracefully onto port: ${PORT}`);
  });
}

startServer();
