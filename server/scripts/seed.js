const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Address = require('../models/Address');
const Category = require('../models/Category');
const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');

const seedDatabase = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await connectDB();

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      Category.deleteMany({}),
      Product.deleteMany({}),
      ProductVariant.deleteMany({}),
      Coupon.deleteMany({}),
      Review.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      Order.deleteMany({}),
      Address.deleteMany({}),
      User.deleteMany({})
    ]);

    // 1. Seed Categories
    console.log('[Seed] Seeding categories...');
    const categoriesData = [
      {
        slug: 'outerwear',
        name: 'Tailored Outerwear',
        itemCount: 14,
        imageUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80',
        description: 'Double-breasted virgin wool overcoats, structural trench silhouettes, and minimal storm coats.',
        displayOrder: 1
      },
      {
        slug: 'knits',
        name: 'Luxury Knitwear',
        itemCount: 18,
        imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80',
        description: 'Grade-A Mongolian cashmere, heavyweight ribbed cardigans, and brushed alpaca crewnecks.',
        displayOrder: 2
      },
      {
        slug: 'tailoring',
        name: 'Modern Suiting',
        itemCount: 12,
        imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
        description: 'Deconstructed wool-silk blazers, fluid pleated wide-leg trousers, and architectural smoking jackets.',
        displayOrder: 3
      },
      {
        slug: 'denim',
        name: 'Japanese Selvedge',
        itemCount: 9,
        imageUrl: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=80',
        description: '14.5oz Kurabo raw shuttle-loom denim, clean rinse straight cuts, and tailored chore jackets.',
        displayOrder: 4
      },
      {
        slug: 'shirts',
        name: 'Silk & Poplin Shirts',
        itemCount: 15,
        imageUrl: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
        description: '22-Momme mulberry silk Cuban collars, French cuff Egyptian cotton poplin, and relaxed draped tunics.',
        displayOrder: 5
      },
      {
        slug: 'accessories',
        name: 'Leather Goods',
        itemCount: 11,
        imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
        description: 'Hand-burnished Italian calfskin totes, structural belts with brushed palladium hardware, and cardholders.',
        displayOrder: 6
      }
    ];

    const categoryDocs = await Category.insertMany(categoriesData);
    const categoryMap = new Map(categoryDocs.map(c => [c.slug, c._id]));
    console.log(`[Seed] ✓ Inserted ${categoryDocs.length} categories`);

    // 2. Seed Products
    console.log('[Seed] Seeding products & variants...');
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
          { url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80', altText: 'Wool Coat Front', isPrimary: true },
          { url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80', altText: 'Wool Coat Detail', isPrimary: false },
          { url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80', altText: 'Wool Coat Profile', isPrimary: false },
          { url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80', altText: 'Wool Coat Atelier', isPrimary: false }
        ],
        colors: [
          { name: 'Obsidian Black', hex: '#0B0B0B', inStock: true },
          { name: 'Camel Melange', hex: '#C19A6B', inStock: true },
          { name: 'Forest Slate', hex: '#2C3E35', inStock: false }
        ],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        description: 'Engineered with sculptural padded shoulders and sharp peak lapels, this double-breasted overcoat is spun from 750gsm virgin Italian wool. The relaxed yet tailored drape creates a commanding silhouette that effortlessly transcends formal and modern street aesthetics.',
        silhouette: 'Oversized tailored fit with drop-shoulder ease and knee-length drape.',
        materials: ['100% Biella Virgin Wool (Italy)', '100% Cupro Breathable Bemberg Lining', 'Natural Horn Buttons'],
        care: ['Dry clean only by luxury garment specialist', 'Store on structured wooden hanger', 'Steam gently, do not iron directly'],
        origin: 'Handcrafted in Florence, Italy',
        sustainability: '100% Mulesing-Free Certified Wool • Zero chemical water recycling',
        reviews: [
          {
            author: 'Alexander M.',
            rating: 5,
            title: 'Architectural perfection and supreme warmth',
            comment: 'The weight of the wool is incredible. It falls exactly like a bespoke piece from Milan. Worth every single cent.',
            verified: true
          },
          {
            author: 'Elena R.',
            rating: 5,
            title: 'Stunning minimalist cut',
            comment: 'I wear this both to business summits and casual weekend galleries. Beautiful horn button details and silky cupro lining.',
            verified: true
          }
        ]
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
          { url: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1000&q=80', altText: 'Cashmere Knit Front', isPrimary: true },
          { url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80', altText: 'Cashmere Knit Texture', isPrimary: false },
          { url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80', altText: 'Cashmere Knit Editorial', isPrimary: false }
        ],
        colors: [
          { name: 'Raw Ecru', hex: '#F0EAE1', inStock: true },
          { name: 'Espresso Brown', hex: '#3B2F2F', inStock: true },
          { name: 'Heather Charcoal', hex: '#4A4A4A', inStock: true }
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        description: 'Spun from the finest combed Mongolian white cashmere fibers with an average micron count of 15.2µm, this chunky 7-gauge knit provides peerless cloud-like insulation without excessive bulk. Finished with elongated ribbed cuffs.',
        silhouette: 'Relaxed boxy cut with subtle drop shoulders.',
        materials: ['100% Sustainably Sourced Mongolian Cashmere', '7-Gauge Heavy Rib Weave'],
        care: ['Hand wash in cold water with wool detergent', 'Dry flat on towel', 'Do not tumble dry'],
        origin: 'Knit in Ulaanbaatar, Mongolia',
        sustainability: 'Certified Sustainable Cashmere Standard • Direct pastoral co-op partnership',
        reviews: [
          {
            author: 'Julian K.',
            rating: 5,
            title: 'The softest sweater in my wardrobe',
            comment: 'No pilling whatsoever after 20 wears. Incredibly warm yet breathes naturally.',
            verified: true
          }
        ]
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
        images: [
          { url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80', altText: 'Wide-Leg Trousers Front', isPrimary: true },
          { url: 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=1000&q=80', altText: 'Wide-Leg Trousers Fit', isPrimary: false }
        ],
        colors: [
          { name: 'Obsidian Black', hex: '#0B0B0B', inStock: true },
          { name: 'Slate Taupe', hex: '#8C857B', inStock: true },
          { name: 'Midnight Navy', hex: '#1C2833', inStock: true }
        ],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        description: 'Featuring deep double forward pleats and an extended waistband tab with concealed hook closures. Spun from high-twist wool crepe that boasts incredible wrinkle recovery and a fluid, sweeping break over footwear.',
        silhouette: 'High-rise with generous wide leg and full drape.',
        materials: ['98% High-Twist Virgin Wool', '2% Elastane for natural give', 'Cotton twill pocket bags'],
        care: ['Specialist dry clean', 'Press with damp cloth'],
        origin: 'Crafted in Porto, Portugal',
        sustainability: 'OEKO-TEX Standard 100 Certified dyehouse',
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
        images: [
          { url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80', altText: 'Silk Shirt Front', isPrimary: true },
          { url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80', altText: 'Silk Shirt Detail', isPrimary: false }
        ],
        colors: [
          { name: 'Champagne Ochre', hex: '#D4AF37', inStock: true },
          { name: 'Obsidian Black', hex: '#0B0B0B', inStock: true },
          { name: 'Ivory Pearl', hex: '#FFFFF0', inStock: true }
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        description: 'Sandwashed to achieve a matte, velvety peach-skin tactile feel. Featuring an open convertible camp collar, straight split hem, and genuine iridescent mother-of-pearl buttons.',
        silhouette: 'Relaxed fluid cut designed to drape effortlessly.',
        materials: ['100% Grade 6A Mulberry Silk', 'Natural Mother-of-Pearl Buttons'],
        care: ['Gentle hand wash in lukewarm water with silk shampoo', 'Line dry in shade'],
        origin: 'Hangzhou, China',
        sustainability: 'Organic sericulture farm certified',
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
        images: [
          { url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=80', altText: 'Selvedge Denim Front', isPrimary: true },
          { url: 'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=1000&q=80', altText: 'Selvedge Detail', isPrimary: false }
        ],
        colors: [
          { name: 'Raw Deep Indigo', hex: '#1A2A44', inStock: true },
          { name: 'Sulfur Black Raw', hex: '#1C1C1C', inStock: true }
        ],
        sizes: ['28', '30', '32', '34', '36'],
        description: 'Woven slowly on vintage Toyoda vintage shuttle looms in Kojima, Okayama. Features a distinctive red and silver selvedge ticker ID, copper donut buttons, hidden back pocket rivets, and vegetable-tanned leather waistband patch.',
        silhouette: 'Modern mid-rise straight-tapered silhouette.',
        materials: ['100% Long-Staple Texas Cotton yarn', '14.5oz Kurabo Selvedge Mills (Japan)'],
        care: ['Wear 6 months before first wash for personalized fading', 'Soak cold inside-out'],
        origin: 'Okayama, Japan',
        sustainability: 'Zero indigo wastewater discharge mill',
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
        images: [
          { url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80', altText: 'Leather Tote Front', isPrimary: true },
          { url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80', altText: 'Leather Tote Texture', isPrimary: false }
        ],
        colors: [
          { name: 'Noir Black', hex: '#0B0B0B', inStock: true },
          { name: 'Cognac Saddle', hex: '#9E5B32', inStock: true }
        ],
        sizes: ['One Size'],
        description: 'Sculpted from vegetable-tanned Tuscan calfskin that develops a rich, luminous patina over time. Features hand-painted edge finishes, magnetic bridge closure, and interior zippered laptop sleeve accommodating up to 16" devices.',
        silhouette: 'Clean geometric structured tote: 42cm x 36cm x 14cm.',
        materials: ['100% Full-Grain Tuscan Calf Leather', 'Microfiber Suede Lining', 'Brushed Palladium Hardware'],
        care: ['Condition with organic beeswax leather balm annually', 'Store in cotton dustbag'],
        origin: 'Florence, Italy',
        sustainability: 'Consorzio Vera Pelle Italiana Conciata al Vegetale Certified',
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
        images: [
          { url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80', altText: 'Wool Blazer Front', isPrimary: true },
          { url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80', altText: 'Wool Blazer Atelier', isPrimary: false }
        ],
        colors: [
          { name: 'Charcoal Houndstooth', hex: '#333333', inStock: true },
          { name: 'Obsidian Black', hex: '#0B0B0B', inStock: true }
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        description: 'Free of stiff shoulder pads and fused canvassing, this jacket hugs the natural silhouette with fluid elegance. Crafted from breathable four-season Italian tropical wool with patch pockets and surgeon cuffs.',
        silhouette: 'Unstructured contemporary drape with natural shoulder.',
        materials: ['100% Tropical Virgin Wool', 'Half-lined in Bemberg Cupro'],
        care: ['Dry clean only'],
        origin: 'Naples, Italy',
        sustainability: 'Traceable ZQ Merino Wool',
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
        images: [
          { url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80', altText: 'Fleece Hoodie Front', isPrimary: true },
          { url: 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=80', altText: 'Fleece Hoodie Texture', isPrimary: false }
        ],
        colors: [
          { name: 'Vintage Black', hex: '#1E1E1E', inStock: true },
          { name: 'Heather Grey', hex: '#B0B0B0', inStock: true },
          { name: 'Bone White', hex: '#EBE6DE', inStock: true }
        ],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        description: 'Milled from ultra-dense 500gsm GOTS organic cotton fleece with a double-layered crossover hood and zero drawstrings for an uninterrupted minimalist profile. Pre-shrunk with flatlock seam reinforcements throughout.',
        silhouette: 'Boxy drop-shoulder cut with cropped waistline ribbing.',
        materials: ['100% GOTS Organic Cotton (500GSM)'],
        care: ['Machine wash cold gentle', 'Hang dry'],
        origin: 'Barcelos, Portugal',
        sustainability: 'GOTS Certified Organic • Fair Trade Factory',
        reviews: []
      }
    ];

    let totalVariantsCount = 0;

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
        care: p.care,
        origin: p.origin,
        sustainability: p.sustainability
      });

      // Create ProductVariants for each color & size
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
          totalVariantsCount++;
        }
      }

      await ProductVariant.insertMany(variantDocs);

      // Create initial Reviews
      if (p.reviews && p.reviews.length > 0) {
        for (const r of p.reviews) {
          await Review.create({
            product: productDoc._id,
            author: r.author,
            rating: r.rating,
            title: r.title,
            comment: r.comment,
            verified: r.verified,
            isApproved: true
          });
        }
      }
    }

    console.log(`[Seed] ✓ Inserted ${productsData.length} products and ${totalVariantsCount} authoritative variants`);

    // 3. Seed Promotional Coupons
    console.log('[Seed] Seeding promotional coupons...');
    const couponsData = [
      {
        code: 'BUNIQVIP',
        description: 'Exclusive 15% Atelier VIP Discount for Club Members',
        discountType: 'PERCENTAGE',
        discountValue: 15,
        minOrderAmount: 100,
        isActive: true
      },
      {
        code: 'WELCOME10',
        description: 'Welcome 10% Discount for First Atelier Purchase',
        discountType: 'PERCENTAGE',
        discountValue: 10,
        minOrderAmount: 50,
        isActive: true
      },
      {
        code: 'ATELIER50',
        description: '$50 Off Suiting & Outerwear Orders Over $400',
        discountType: 'FIXED',
        discountValue: 50,
        minOrderAmount: 400,
        isActive: true
      }
    ];

    const couponDocs = await Coupon.insertMany(couponsData);
    console.log(`[Seed] ✓ Inserted ${couponDocs.length} coupons (including 'BUNIQVIP')`);

    // 4. Seed VIP Demo User & Admin User
    console.log('[Seed] Seeding users...');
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

    const adminUser = await User.create({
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

    console.log(`[Seed] ✓ Inserted VIP Demo User (manikanta@buniq.com) and Admin User (admin@buniq.com)`);
    console.log('[Seed] Database seeding completed successfully!');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[Seed] Error seeding database:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
