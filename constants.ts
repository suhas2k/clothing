import { Product, Order } from './types';

export const BRAND_NAME = 'B-UNIQ';
export const BRAND_TAGLINE = 'Uncompromised Identity • Modern Atelier';

export const NAV_LINKS = [
  { name: 'Home', screen: 'home' },
  { name: 'Shop All', screen: 'shop', category: 'all' },
  { name: 'Men', screen: 'shop', category: 'men' },
  { name: 'Women', screen: 'shop', category: 'women' },
  { name: 'Outerwear', screen: 'shop', category: 'outerwear' },
  { name: 'New In', screen: 'shop', category: 'new' },
  { name: 'Editorial', screen: 'home', section: 'editorial' },
];

export const CATEGORIES = [
  {
    id: 'outerwear',
    name: 'Tailored Outerwear',
    itemCount: 14,
    image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80',
    description: 'Double-breasted virgin wool overcoats, structural trench silhouettes, and minimal storm coats.'
  },
  {
    id: 'knits',
    name: 'Luxury Knitwear',
    itemCount: 18,
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=900&q=80',
    description: 'Grade-A Mongolian cashmere, heavyweight ribbed cardigans, and brushed alpaca crewnecks.'
  },
  {
    id: 'tailoring',
    name: 'Modern Suiting',
    itemCount: 12,
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
    description: 'Deconstructed wool-silk blazers, fluid pleated wide-leg trousers, and architectural smoking jackets.'
  },
  {
    id: 'denim',
    name: 'Japanese Selvedge',
    itemCount: 9,
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=80',
    description: '14.5oz Kurabo raw shuttle-loom denim, clean rinse straight cuts, and tailored chore jackets.'
  },
  {
    id: 'shirts',
    name: 'Silk & Poplin Shirts',
    itemCount: 15,
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
    description: '22-Momme mulberry silk Cuban collars, French cuff Egyptian cotton poplin, and relaxed draped tunics.'
  },
  {
    id: 'accessories',
    name: 'Leather Goods',
    itemCount: 11,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
    description: 'Hand-burnished Italian calfskin totes, structural belts with brushed palladium hardware, and cardholders.'
  }
];

export const PRODUCTS: Product[] = [
  {
    id: 'prod-01',
    name: 'Structured Double-Breasted Wool Coat',
    subtitle: 'Atelier Tailored Virgin Wool Overcoat in Obsidian Black',
    category: 'outerwear',
    gender: 'unisex',
    price: 480,
    originalPrice: 580,
    discountBadge: '-17%',
    rating: 4.9,
    reviewCount: 42,
    isNew: true,
    isBestSeller: true,
    isFeatured: true,
    inStock: true,
    stockCount: 6,
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80'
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
        id: 'rev-1',
        author: 'Alexander M.',
        rating: 5,
        date: '3 days ago',
        title: 'Architectural perfection and supreme warmth',
        comment: 'The weight of the wool is incredible. It falls exactly like a bespoke piece from Milan. Worth every single cent.',
        verified: true
      },
      {
        id: 'rev-2',
        author: 'Elena R.',
        rating: 5,
        date: '1 week ago',
        title: 'Stunning minimalist cut',
        comment: 'I wear this both to business summits and casual weekend galleries. Beautiful horn button details and silky cupro lining.',
        verified: true
      }
    ]
  },
  {
    id: 'prod-02',
    name: 'Heavyweight Ribbed Cashmere Knit',
    subtitle: '7-Gauge Grade-A Mongolian Cashmere Relaxed Sweater',
    category: 'knits',
    gender: 'unisex',
    price: 340,
    originalPrice: 420,
    discountBadge: '-19%',
    rating: 4.8,
    reviewCount: 29,
    isNew: true,
    isBestSeller: true,
    isFeatured: true,
    inStock: true,
    stockCount: 11,
    images: [
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80'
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
        id: 'rev-3',
        author: 'Julian K.',
        rating: 5,
        date: '2 weeks ago',
        title: 'The softest sweater in my wardrobe',
        comment: 'No pilling whatsoever after 20 wears. Incredibly warm yet breathes naturally.',
        verified: true
      }
    ]
  },
  {
    id: 'prod-03',
    name: 'Fluid Wide-Leg Tailored Trousers',
    subtitle: 'Pleated High-Rise Virgin Wool Crepe Trousers',
    category: 'tailoring',
    gender: 'unisex',
    price: 290,
    originalPrice: 350,
    discountBadge: '-17%',
    rating: 4.9,
    reviewCount: 35,
    isNew: false,
    isBestSeller: true,
    isFeatured: true,
    inStock: true,
    stockCount: 8,
    images: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=1000&q=80'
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
    id: 'prod-04',
    name: 'Mulberry Silk Cuban Collar Shirt',
    subtitle: '22-Momme Sandwashed Silk Relaxed Short Sleeve',
    category: 'shirts',
    gender: 'unisex',
    price: 260,
    originalPrice: 310,
    discountBadge: '-16%',
    rating: 4.7,
    reviewCount: 19,
    isNew: true,
    isBestSeller: false,
    isFeatured: true,
    inStock: true,
    stockCount: 14,
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80'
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
    id: 'prod-05',
    name: '14.5oz Kurabo Selvedge Raw Denim',
    subtitle: 'Japanese Shuttle-Loom Narrow-Fit Rigid Jean',
    category: 'denim',
    gender: 'unisex',
    price: 240,
    originalPrice: 280,
    discountBadge: '-14%',
    rating: 4.9,
    reviewCount: 51,
    isNew: false,
    isBestSeller: true,
    isFeatured: true,
    inStock: true,
    stockCount: 20,
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=1000&q=80'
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
    id: 'prod-06',
    name: 'Minimalist Calfskin Architectural Tote',
    subtitle: 'Full-Grain Tuscan Leather Structured Carryall',
    category: 'accessories',
    gender: 'unisex',
    price: 490,
    originalPrice: 590,
    discountBadge: '-17%',
    rating: 5.0,
    reviewCount: 16,
    isNew: true,
    isBestSeller: false,
    isFeatured: true,
    inStock: true,
    stockCount: 4,
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80'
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
    id: 'prod-07',
    name: 'Deconstructed Wool Blazer',
    subtitle: 'Soft-Tailored Unstructured Virgin Wool Jacket',
    category: 'tailoring',
    gender: 'unisex',
    price: 450,
    originalPrice: 520,
    discountBadge: '-13%',
    rating: 4.8,
    reviewCount: 22,
    isNew: true,
    isBestSeller: false,
    isFeatured: true,
    inStock: true,
    stockCount: 7,
    images: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80'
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
    id: 'prod-08',
    name: 'Heavyweight Boxy Fleece Hoodie',
    subtitle: '500GSM Organic Loopback French Terry Hoodie',
    category: 'knits',
    gender: 'unisex',
    price: 180,
    originalPrice: 220,
    discountBadge: '-18%',
    rating: 4.9,
    reviewCount: 68,
    isNew: false,
    isBestSeller: true,
    isFeatured: false,
    inStock: true,
    stockCount: 25,
    images: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=80'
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

export const REVIEWS_PRESS = [
  {
    quote: '“B-UNIQ represents the next frontier of quiet luxury: architectural silhouettes, uncompromising textile standards, and timeless modern relevance.”',
    outlet: 'VOGUE EDITORIAL',
    date: 'Autumn 2026'
  },
  {
    quote: '“By pairing Japanese artisanal denim with Florentine bespoke tailoring, B-UNIQ creates clothing that feels like high art yet wears effortlessly every day.”',
    outlet: 'GQ STYLE ISSUE',
    date: 'September 2026'
  },
  {
    quote: '“The benchmark for post-minimalist streetwear and luxury essentials. The cashmere knitwear alone outclasses heritage legacy houses.”',
    outlet: 'HYPEBEAST LUXURY',
    date: 'August 2026'
  }
];

export const MOCK_USER = {
  name: 'Manikanta',
  email: 'manikanta@buniq.com',
  memberTier: 'Obsidian VIP Club',
  points: 1850,
  joinedDate: 'March 2025',
  defaultAddress: {
    name: 'Manikanta',
    street: '14 Fashion Atelier Promenade, Suite 400',
    city: 'San Francisco',
    state: 'CA',
    zip: '94107',
    country: 'United States'
  },
  orders: [
    {
      id: 'BQ-984210',
      date: 'September 2, 2026',
      items: [
        {
          product: PRODUCTS[0],
          selectedColor: 'Obsidian Black',
          selectedSize: 'L',
          quantity: 1
        },
        {
          product: PRODUCTS[1],
          selectedColor: 'Raw Ecru',
          selectedSize: 'L',
          quantity: 1
        }
      ],
      subtotal: 820,
      discount: 123,
      shipping: 0,
      tax: 55.76,
      total: 752.76,
      status: 'In Transit',
      trackingNumber: 'DHL-EX-849204918US',
      carrier: 'DHL Express VIP Air',
      estimatedDelivery: 'September 6, 2026 by 4:00 PM',
      shippingAddress: {
        name: 'Manikanta',
        street: '14 Fashion Atelier Promenade, Suite 400',
        city: 'San Francisco',
        state: 'CA',
        zip: '94107',
        country: 'United States'
      }
    },
    {
      id: 'BQ-847291',
      date: 'August 14, 2026',
      items: [
        {
          product: PRODUCTS[4],
          selectedColor: 'Raw Deep Indigo',
          selectedSize: '32',
          quantity: 1
        }
      ],
      subtotal: 240,
      discount: 0,
      shipping: 0,
      tax: 19.20,
      total: 259.20,
      status: 'Delivered',
      trackingNumber: 'FDX-849102941',
      carrier: 'FedEx Priority',
      estimatedDelivery: 'August 18, 2026 (Delivered)',
      shippingAddress: {
        name: 'Manikanta',
        street: '14 Fashion Atelier Promenade, Suite 400',
        city: 'San Francisco',
        state: 'CA',
        zip: '94107',
        country: 'United States'
      }
    }
  ]
};
