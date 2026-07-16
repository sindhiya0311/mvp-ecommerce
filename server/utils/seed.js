// Seed script: populates the database with demo users, categories, and products.
// This is a drop-in replacement for server/utils/seed.js — it contains 18 demo products.
// Run with: npm run seed  (from inside the /server folder)
const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");

const IMG = (seed) => ({
  url: `https://picsum.photos/seed/${seed}/800/800`,
  publicId: `seed-${seed}`,
});

const run = async () => {
  await connectDB();
  console.log("Clearing existing data...");
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Coupon.deleteMany({}),
  ]);

  console.log("Creating users...");
  const admin = await User.create({
    name: "Admin User",
    email: "admin@demo.com",
    password: "password123",
    role: "admin",
  });

  const seller1 = await User.create({
    name: "Alex Rivera",
    email: "seller1@demo.com",
    password: "password123",
    role: "seller",
    sellerProfile: {
      storeName: "Rivera Electronics",
      storeDescription: "Premium electronics and gadgets.",
      approvalStatus: "approved",
    },
  });

  const seller2 = await User.create({
    name: "Priya Nair",
    email: "seller2@demo.com",
    password: "password123",
    role: "seller",
    sellerProfile: {
      storeName: "Nair Home & Living",
      storeDescription: "Curated home decor and furniture.",
      approvalStatus: "approved",
    },
  });

  const seller3 = await User.create({
    name: "Jordan Kim",
    email: "seller3@demo.com",
    password: "password123",
    role: "seller",
    sellerProfile: {
      storeName: "Kim Athletic Co.",
      storeDescription: "Performance sportswear.",
      approvalStatus: "pending",
    },
  });

  const seller4 = await User.create({
    name: "Morgan Ellis",
    email: "seller4@demo.com",
    password: "password123",
    role: "seller",
    sellerProfile: {
      storeName: "Ellis & Co. Apparel",
      storeDescription: "Everyday fashion essentials, thoughtfully made.",
      approvalStatus: "approved",
    },
  });

  const buyer = await User.create({
    name: "Sam Buyer",
    email: "buyer@demo.com",
    password: "password123",
    role: "buyer",
    addresses: [
      {
        label: "Home",
        fullName: "Sam Buyer",
        phone: "9999999999",
        line1: "221B Baker Street",
        city: "Coimbatore",
        state: "Tamil Nadu",
        postalCode: "641001",
        country: "India",
        isDefault: true,
      },
    ],
  });

  console.log("Creating categories...");
  const categories = await Category.insertMany([
    {
      name: "Electronics",
      description: "Phones, laptops, audio, and more",
      image: IMG("electronics"),
    },
    {
      name: "Home & Living",
      description: "Furniture, decor, and kitchenware",
      image: IMG("home"),
    },
    {
      name: "Sportswear",
      description: "Activewear and equipment",
      image: IMG("sport"),
    },
    {
      name: "Fashion",
      description: "Apparel and accessories",
      image: IMG("fashion"),
    },
  ]);

  const [electronics, home, sport, fashion] = categories;

  console.log("Creating products...");
  // 18 demo products spread across sellers and categories, including a mix of
  // approved / pending items and healthy / low / out-of-stock levels so every
  // buyer, seller, and admin flow has something realistic to work with.
  const productDefs = [
    // Electronics — Rivera Electronics (seller1)
    {
      name: "Aurora Wireless Headphones",
      category: electronics,
      brand: "Aurora",
      price: 149.99,
      discount: 15,
      stock: 42,
      seller: seller1,
      tags: ["audio", "wireless"],
    },
    {
      name: "Pulse Smartwatch Series 4",
      category: electronics,
      brand: "Pulse",
      price: 229.0,
      discount: 10,
      stock: 18,
      seller: seller1,
      tags: ["wearable", "fitness"],
    },
    {
      name: 'Nimbus 14" Ultrabook',
      category: electronics,
      brand: "Nimbus",
      price: 999.0,
      discount: 5,
      stock: 8,
      seller: seller1,
      tags: ["laptop"],
    },
    {
      name: "Beacon Portable Speaker",
      category: electronics,
      brand: "Beacon",
      price: 59.99,
      discount: 0,
      stock: 3,
      seller: seller1,
      tags: ["audio", "portable"],
    },
    {
      name: "Halo Noise-Cancelling Earbuds",
      category: electronics,
      brand: "Halo",
      price: 89.0,
      discount: 20,
      stock: 55,
      seller: seller1,
      tags: ["audio", "wireless", "earbuds"],
    },
    {
      name: 'Vector 27" 4K Monitor',
      category: electronics,
      brand: "Vector",
      price: 349.0,
      discount: 0,
      stock: 0,
      seller: seller1,
      tags: ["display", "work"],
    },
    {
      name: "Ampere Fast-Charge Power Bank",
      category: electronics,
      brand: "Ampere",
      price: 39.99,
      discount: 10,
      stock: 70,
      seller: seller1,
      tags: ["charging", "travel"],
    },

    // Home & Living — Nair Home & Living (seller2)
    {
      name: "Oakwood Accent Chair",
      category: home,
      brand: "Oakwood",
      price: 249.5,
      discount: 20,
      stock: 12,
      seller: seller2,
      tags: ["furniture", "living-room"],
    },
    {
      name: "Linen Weave Throw Blanket",
      category: home,
      brand: "Nair Living",
      price: 39.0,
      discount: 0,
      stock: 60,
      seller: seller2,
      tags: ["decor", "textile"],
    },
    {
      name: "Ceramic Pour-Over Set",
      category: home,
      brand: "Nair Living",
      price: 34.5,
      discount: 10,
      stock: 4,
      seller: seller2,
      tags: ["kitchen", "coffee"],
    },
    {
      name: "Terra Table Lamp",
      category: home,
      brand: "Terra",
      price: 74.0,
      discount: 0,
      stock: 25,
      seller: seller2,
      tags: ["lighting", "decor"],
    },
    {
      name: "Willow Rattan Storage Basket",
      category: home,
      brand: "Willow",
      price: 28.0,
      discount: 0,
      stock: 45,
      seller: seller2,
      tags: ["storage", "decor"],
    },
    {
      name: "Solace 6-Piece Dinnerware Set",
      category: home,
      brand: "Solace",
      price: 89.0,
      discount: 15,
      stock: 6,
      seller: seller2,
      tags: ["kitchen", "dining"],
    },

    // Sportswear — Kim Athletic Co. (seller3, pending approval)
    {
      name: "Momentum Running Shorts",
      category: sport,
      brand: "Kim Athletic",
      price: 28.0,
      discount: 0,
      stock: 100,
      seller: seller3,
      tags: ["running", "apparel"],
      status: "pending",
    },
    {
      name: "Flex Yoga Mat Pro",
      category: sport,
      brand: "Kim Athletic",
      price: 45.0,
      discount: 15,
      stock: 30,
      seller: seller3,
      tags: ["yoga", "equipment"],
      status: "pending",
    },
    {
      name: "Summit Trail Running Shoes",
      category: sport,
      brand: "Kim Athletic",
      price: 119.0,
      discount: 10,
      stock: 22,
      seller: seller3,
      tags: ["running", "footwear"],
    },

    // Fashion — Ellis & Co. Apparel (seller4)
    {
      name: "Ellis Classic Denim Jacket",
      category: fashion,
      brand: "Ellis & Co.",
      price: 78.0,
      discount: 10,
      stock: 33,
      seller: seller4,
      tags: ["jacket", "denim"],
    },
    {
      name: "Meridian Merino Wool Sweater",
      category: fashion,
      brand: "Ellis & Co.",
      price: 96.0,
      discount: 0,
      stock: 5,
      seller: seller4,
      tags: ["sweater", "winter"],
    },
  ];

  const created = [];
  for (const def of productDefs) {
    const p = await Product.create({
      name: def.name,
      description: `${def.name} — a top pick from ${def.seller.sellerProfile.storeName}, built for everyday performance and reliability. Carefully sourced materials, rigorous quality checks, and a design that just works.`,
      category: def.category._id,
      brand: def.brand,
      price: def.price,
      discount: def.discount,
      stock: def.stock,
      seller: def.seller._id,
      images: [IMG(def.name.replace(/\s/g, "-").toLowerCase())],
      tags: def.tags,
      status: def.status || "approved",
    });
    created.push(p);
  }

  // Add a couple of sample reviews to the first few approved products
  const reviewTargets = created
    .filter((p) => p.status === "approved")
    .slice(0, 3);
  const sampleReviews = [
    {
      rating: 5,
      comment: "Excellent quality, very comfortable for everyday use.",
    },
    { rating: 4, comment: "Good value for the price, would buy again." },
    { rating: 5, comment: "Exceeded my expectations — fast shipping too." },
  ];
  for (let i = 0; i < reviewTargets.length; i++) {
    const p = reviewTargets[i];
    const r = sampleReviews[i];
    p.reviews.push({
      user: buyer._id,
      name: buyer.name,
      rating: r.rating,
      comment: r.comment,
    });
    p.numReviews = p.reviews.length;
    p.ratings =
      p.reviews.reduce((sum, rv) => sum + rv.rating, 0) / p.reviews.length;
    await p.save();
  }

  console.log("Creating coupons...");
  await Coupon.create([
    {
      code: "WELCOME10",
      seller: null,
      discountPercent: 10,
      minOrderValue: 20,
      maxUses: 500,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
    {
      code: "RIVERA20",
      seller: seller1._id,
      discountPercent: 20,
      minOrderValue: 100,
      maxUses: 50,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    {
      code: "ELLIS15",
      seller: seller4._id,
      discountPercent: 15,
      minOrderValue: 50,
      maxUses: 100,
      expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log(
    `\nSeed complete! Created ${created.length} products across ${categories.length} categories.`,
  );
  console.log("Demo accounts (password: password123):");
  console.log("  Admin:   admin@demo.com");
  console.log("  Seller:  seller1@demo.com (approved — Electronics)");
  console.log("  Seller:  seller2@demo.com (approved — Home & Living)");
  console.log("  Seller:  seller3@demo.com (pending approval — Sportswear)");
  console.log("  Seller:  seller4@demo.com (approved — Fashion)");
  console.log("  Buyer:   buyer@demo.com");

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
