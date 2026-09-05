const app = require('./app');
const { connectDB } = require('./config/db');
const Category = require('./models/Category');
const seedDatabase = require('./scripts/seed');

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed if database is empty
    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      console.log('[B-UNIQ Server] Database is empty. Seeding catalog dataset...');
      // Inline seed without process.exit
      await seedDatabaseCore();
      console.log('[B-UNIQ Server] Catalog dataset seeded successfully.');
    }

    app.listen(PORT, HOST, () => {
      console.log(`[B-UNIQ Server] Luxury MERN API listening on ${HOST}:${PORT} (${process.env.NODE_ENV || 'development'} mode)`);
      console.log(`[B-UNIQ Server] Health check available at: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('[B-UNIQ Server] Failed to start server:', error);
    process.exit(1);
  }
};

async function seedDatabaseCore() {
  const User = require('./models/User');
  const Address = require('./models/Address');
  const Product = require('./models/Product');
  const ProductVariant = require('./models/ProductVariant');
  const Coupon = require('./models/Coupon');
  const Review = require('./models/Review');

  const categoriesData = [
    { slug: 'outerwear', name: 'Tailored Outerwear', itemCount: 14, imageUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80', description: 'Double-breasted virgin wool overcoats, structural trench silhouettes, and minimal storm coats.', displayOrder: 1 },
    { slug: 'knits', name: 'Luxury Knitwear', itemCount: 18, imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80', description: 'Grade-A Mongolian cashmere, heavyweight ribbed cardigans, and brushed alpaca crewnecks.', displayOrder: 2 },
    { slug: 'tailoring', name: 'Modern Suiting', itemCount: 12, imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80', description: 'Deconstructed wool-silk blazers, fluid pleated wide-leg trousers, and architectural smoking jackets.', displayOrder: 3 },
    { slug: 'denim', name: 'Japanese Selvedge', itemCount: 9, imageUrl: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=80', description: '14.5oz Kurabo raw shuttle-loom denim, clean rinse straight cuts, and tailored chore jackets.', displayOrder: 4 },
    { slug: 'shirts', name: 'Silk & Poplin Shirts', itemCount: 15, imageUrl: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80', description: '22-Momme mulberry silk Cuban collars, French cuff Egyptian cotton poplin, and relaxed draped tunics.', displayOrder: 5 },
    { slug: 'accessories', name: 'Leather Goods', itemCount: 11, imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80', description: 'Hand-burnished Italian calfskin totes, structural belts with brushed palladium hardware, and cardholders.', displayOrder: 6 }
  ];

  const categoryDocs = await Category.insertMany(categoriesData);
  const categoryMap = new Map(categoryDocs.map(c => [c.slug, c._id]));

  const productsData = [
    {
      productId: 'prod-01',
      name: 'Structured Double-Breasted Wool Coat',
      slug: 'structured-double-breasted-wool-coat',
      subtitle: 'Atelier Tailored Virgin Wool Overcoat in Obsidian Black',
      categorySlug: 'outerwear',
      gender: 'unisex',
      price: 480,
      originalPrice: 580,
      discountBadge: '-17%',
      rating: 4.9,
      reviewCount: 42,
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80', isPrimary: true },
        { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80', isPrimary: false }
      ],
      colors: [
        { name: 'Obsidian Black', hex: '#0B0B0B', inStock: true },
        { name: 'Camel Melange', hex: '#C19A6B', inStock: true },
        { name: 'Forest Slate', hex: '#2C3E35', inStock: false }
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      description: 'Engineered with sculptural padded shoulders and sharp peak lapels, this double-breasted overcoat is spun from 750gsm virgin Italian wool.',
      silhouette: 'Oversized tailored fit with drop-shoulder ease and knee-length drape.',
      materials: ['100% Biella Virgin Wool (Italy)', '100% Cupro Lining'],
      origin: 'Handcrafted in Florence, Italy',
      reviews: [{ author: 'Alexander M.', rating: 5, title: 'Architectural perfection', comment: ' Milanese masterpiece tailoring.', verified: true }]
    },
    {
      productId: 'prod-02',
      name: 'Heavyweight Ribbed Cashmere Knit',
      slug: 'heavyweight-ribbed-cashmere-knit',
      subtitle: '7-Gauge Grade-A Mongolian Cashmere Relaxed Sweater',
      categorySlug: 'knits',
      gender: 'unisex',
      price: 340,
      originalPrice: 420,
      discountBadge: '-19%',
      rating: 4.8,
      reviewCount: 29,
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      images: [
        { url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1000&q=80', isPrimary: true }
      ],
      colors: [
        { name: 'Raw Ecru', hex: '#F0EAE1', inStock: true },
        { name: 'Espresso Brown', hex: '#3B2F2F', inStock: true }
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      description: 'Spun from the finest combed Mongolian white cashmere fibers with an average micron count of 15.2µm.',
      silhouette: 'Relaxed boxy cut with subtle drop shoulders.',
      materials: ['100% Sustainably Sourced Mongolian Cashmere'],
      origin: 'Knit in Ulaanbaatar, Mongolia',
      reviews: []
    },
    {
      productId: 'prod-03',
      name: 'Fluid Wide-Leg Tailored Trousers',
      slug: 'fluid-wide-leg-tailored-trousers',
      subtitle: 'Pleated High-Rise Virgin Wool Crepe Trousers',
      categorySlug: 'tailoring',
      gender: 'unisex',
      price: 290,
      originalPrice: 350,
      discountBadge: '-17%',
      rating: 4.9,
      reviewCount: 35,
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: true,
      images: [{ url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80', isPrimary: true }],
      colors: [{ name: 'Obsidian Black', hex: '#0B0B0B', inStock: true }, { name: 'Slate Taupe', hex: '#8C857B', inStock: true }],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      description: 'Deep double forward pleats and extended waistband tab with concealed hook closures.',
      silhouette: 'High-rise with generous wide leg.',
      materials: ['98% High-Twist Virgin Wool', '2% Elastane'],
      origin: 'Porto, Portugal',
      reviews: []
    },
    {
      productId: 'prod-04',
      name: 'Mulberry Silk Cuban Collar Shirt',
      slug: 'mulberry-silk-cuban-collar-shirt',
      subtitle: '22-Momme Sandwashed Silk Relaxed Short Sleeve',
      categorySlug: 'shirts',
      gender: 'unisex',
      price: 260,
      originalPrice: 310,
      discountBadge: '-16%',
      rating: 4.7,
      reviewCount: 19,
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: true,
      images: [{ url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80', isPrimary: true }],
      colors: [{ name: 'Champagne Ochre', hex: '#D4AF37', inStock: true }, { name: 'Obsidian Black', hex: '#0B0B0B', inStock: true }],
      sizes: ['S', 'M', 'L', 'XL'],
      description: 'Sandwashed 22-Momme silk with mother-of-pearl buttons.',
      silhouette: 'Relaxed fluid cut.',
      materials: ['100% Grade 6A Mulberry Silk'],
      origin: 'Hangzhou, China',
      reviews: []
    },
    {
      productId: 'prod-05',
      name: '14.5oz Kurabo Selvedge Raw Denim',
      slug: '145oz-kurabo-selvedge-raw-denim',
      subtitle: 'Japanese Shuttle-Loom Narrow-Fit Rigid Jean',
      categorySlug: 'denim',
      gender: 'unisex',
      price: 240,
      originalPrice: 280,
      discountBadge: '-14%',
      rating: 4.9,
      reviewCount: 51,
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: true,
      images: [{ url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=80', isPrimary: true }],
      colors: [{ name: 'Raw Deep Indigo', hex: '#1A2A44', inStock: true }, { name: 'Sulfur Black Raw', hex: '#1C1C1C', inStock: true }],
      sizes: ['28', '30', '32', '34', '36'],
      description: 'Woven on vintage Toyoda shuttle looms in Kojima, Okayama with selvedge ticker ID.',
      silhouette: 'Mid-rise straight-tapered.',
      materials: ['100% Long-Staple Texas Cotton', '14.5oz Kurabo Selvedge'],
      origin: 'Okayama, Japan',
      reviews: []
    },
    {
      productId: 'prod-06',
      name: 'Minimalist Calfskin Architectural Tote',
      slug: 'minimalist-calfskin-architectural-tote',
      subtitle: 'Full-Grain Tuscan Leather Structured Carryall',
      categorySlug: 'accessories',
      gender: 'unisex',
      price: 490,
      originalPrice: 590,
      discountBadge: '-17%',
      rating: 5.0,
      reviewCount: 16,
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: true,
      images: [{ url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80', isPrimary: true }],
      colors: [{ name: 'Noir Black', hex: '#0B0B0B', inStock: true }, { name: 'Cognac Saddle', hex: '#9E5B32', inStock: true }],
      sizes: ['One Size'],
      description: 'Sculpted vegetable-tanned Tuscan calfskin with brushed palladium hardware.',
      silhouette: '42cm x 36cm x 14cm structured tote.',
      materials: ['100% Full-Grain Tuscan Calf Leather'],
      origin: 'Florence, Italy',
      reviews: []
    },
    {
      productId: 'prod-07',
      name: 'Deconstructed Wool Blazer',
      slug: 'deconstructed-wool-blazer',
      subtitle: 'Soft-Tailored Unstructured Virgin Wool Jacket',
      categorySlug: 'tailoring',
      gender: 'unisex',
      price: 450,
      originalPrice: 520,
      discountBadge: '-13%',
      rating: 4.8,
      reviewCount: 22,
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: true,
      images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80', isPrimary: true }],
      colors: [{ name: 'Charcoal Houndstooth', hex: '#333333', inStock: true }, { name: 'Obsidian Black', hex: '#0B0B0B', inStock: true }],
      sizes: ['S', 'M', 'L', 'XL'],
      description: 'Free of stiff shoulder pads and fused canvassing with four-season tropical wool.',
      silhouette: 'Unstructured contemporary drape.',
      materials: ['100% Tropical Virgin Wool'],
      origin: 'Naples, Italy',
      reviews: []
    },
    {
      productId: 'prod-08',
      name: 'Heavyweight Boxy Fleece Hoodie',
      slug: 'heavyweight-boxy-fleece-hoodie',
      subtitle: '500GSM Organic Loopback French Terry Hoodie',
      categorySlug: 'knits',
      gender: 'unisex',
      price: 180,
      originalPrice: 220,
      discountBadge: '-18%',
      rating: 4.9,
      reviewCount: 68,
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: false,
      images: [{ url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80', isPrimary: true }],
      colors: [{ name: 'Vintage Black', hex: '#1E1E1E', inStock: true }, { name: 'Heather Grey', hex: '#B0B0B0', inStock: true }],
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      description: 'Milled from ultra-dense 500gsm GOTS organic cotton fleece with crossover hood.',
      silhouette: 'Boxy drop-shoulder cut.',
      materials: ['100% GOTS Organic Cotton (500GSM)'],
      origin: 'Barcelos, Portugal',
      reviews: []
    }
  ];

  for (const p of productsData) {
    const categoryId = categoryMap.get(p.categorySlug);
    const productDoc = await Product.create({
      productId: p.productId,
      name: p.name,
      slug: p.slug,
      subtitle: p.subtitle,
      category: categoryId,
      gender: p.gender,
      price: p.price,
      originalPrice: p.originalPrice,
      discountBadge: p.discountBadge,
      rating: p.rating,
      reviewCount: p.reviewCount,
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
      isFeatured: p.isFeatured,
      isActive: true,
      images: p.images,
      description: p.description,
      silhouette: p.silhouette,
      materials: p.materials,
      origin: p.origin
    });

    const variantDocs = [];
    for (const col of p.colors) {
      for (const sz of p.sizes) {
        const cleanCol = col.name.replace(/[^a-zA-Z0-9]/g, '').substring(0, 4).toUpperCase();
        const cleanSz = sz.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
        const sku = `${p.productId.toUpperCase()}-${cleanCol}-${cleanSz}`;
        const stock = col.inStock ? 5 : 0;

        variantDocs.push({
          product: productDoc._id,
          sku,
          colorName: col.name,
          colorHex: col.hex,
          size: sz,
          stockQuantity: stock,
          isActive: true
        });
      }
    }
    await ProductVariant.insertMany(variantDocs);
  }

  await Coupon.insertMany([
    { code: 'BUNIQVIP', description: '15% VIP Discount', discountType: 'PERCENTAGE', discountValue: 15, minOrderAmount: 100, isActive: true },
    { code: 'WELCOME10', description: '10% Welcome Discount', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 50, isActive: true },
    { code: 'ATELIER50', description: '$50 Off Suiting & Outerwear Orders Over $400', discountType: 'FIXED', discountValue: 50, minOrderAmount: 400, isActive: true }
  ]);

  const demoUser = await User.create({
    username: 'manikanta',
    email: 'manikanta@buniq.com',
    password: 'BuniqPass2026!',
    firstName: 'Manikanta',
    lastName: 'VIP',
    phone: '+1 (415) 890-2341',
    memberTier: 'Obsidian VIP Club',
    points: 1850,
    role: 'customer'
  });

  await Address.create({
    user: demoUser._id,
    fullName: 'Manikanta',
    phone: '+1 (415) 890-2341',
    streetAddress: '14 Fashion Atelier Promenade',
    apartment: 'Suite 400',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94107',
    country: 'United States',
    isDefaultShipping: true,
    isDefaultBilling: true
  });

  await User.create({
    username: 'admin',
    email: 'admin@buniq.com',
    password: 'AdminBuniq2026!',
    firstName: 'Atelier',
    lastName: 'Admin',
    phone: '+1 (415) 890-0000',
    memberTier: 'Atelier Staff',
    points: 9999,
    role: 'admin'
  });
}

startServer();
