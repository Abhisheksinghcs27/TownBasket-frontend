export const CATEGORIES = [
  { id: '1', name: 'Electronics & Gadgets', icon: 'hardware-chip-outline', image: 'https://images.unsplash.com/photo-1550009158-9effb64fda70?q=80&w=2000&auto=format&fit=crop' },
  { id: '2', name: 'Food & Grocery', icon: 'cart-outline', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1974&auto=format&fit=crop' },
  { id: '3', name: 'Home Appliances', icon: 'tv-outline', image: 'https://images.unsplash.com/photo-1556910103-1c02745a872f?q=80&w=2000&auto=format&fit=crop' },
  { id: '4', name: 'Clothing & Apparel', icon: 'shirt-outline', image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2000&auto=format&fit=crop' },
  { id: '5', name: 'Personal Care', icon: 'sparkles-outline', image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=1974&auto=format&fit=crop' },
  { id: '6', name: 'Pet Care', icon: 'paw-outline', image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=2068&auto=format&fit=crop' },
];

export const BANNERS = [
  'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=2070&auto=format&fit=crop', // Groceries banner
  'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?q=80&w=1974&auto=format&fit=crop', // Fruits banner
  'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1974&auto=format&fit=crop', // Veggies banner
  'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1974&auto=format&fit=crop', // Extra
];

export const STORES = [
  { id: 's1', name: 'Sharma General Store', distance: '0.8 km', time: '8 mins', rating: 4.5 },
  { id: 's2', name: 'Fresh Daily Mart', distance: '1.2 km', time: '12 mins', rating: 4.8 },
  { id: 's3', name: 'Gupta Kirana', distance: '1.5 km', time: '15 mins', rating: 4.2 },
  { id: 's4', name: 'Organic Greens', distance: '2.0 km', time: '18 mins', rating: 4.9 },
  { id: 's5', name: 'SuperSaver Supermarket', distance: '2.5 km', time: '22 mins', rating: 4.6 },
  { id: 's6', name: 'Quick Bite Snacks', distance: '0.5 km', time: '5 mins', rating: 4.3 },
  { id: 's7', name: 'A-Z Pharmacy', distance: '1.1 km', time: '10 mins', rating: 4.7 },
  { id: 's8', name: 'City Pet Supplies', distance: '3.0 km', time: '25 mins', rating: 4.8 },
];

export const PRODUCTS = [
  // Food & Grocery
  {
    id: '1',
    title: 'Farm Fresh Tomatoes (Local)',
    price: '$1.50',
    originalPrice: '$2.00',
    weight: '500g',
    rating: 4.8,
    reviews: 342,
    stock: 120,
    category: 'Food',
    description: 'Freshly handpicked red tomatoes sourced directly from local nearby farms. Delivered in 10 minutes.',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=1974&auto=format&fit=crop',
    store: 'Fresh Daily Mart'
  },
  {
    id: '2',
    title: 'Amul Taaza Toned Milk',
    price: '$0.80',
    originalPrice: null,
    weight: '500ml',
    rating: 4.9,
    reviews: 1250,
    stock: 85,
    category: 'Food',
    description: 'Amul Taaza is fresh pasteurized milk. Excellent for making tea, coffee, and daily consumption.',
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=1974&auto=format&fit=crop',
    store: 'Sharma General Store'
  },

  // Electronics & Gadgets
  {
    id: '3',
    title: 'Wireless Noise-Cancelling Earbuds Pro',
    price: '$89.99',
    originalPrice: '$120.00',
    weight: '150g',
    rating: 4.8,
    reviews: 412,
    stock: 45,
    category: 'Electronics',
    description: 'Premium true wireless earbuds with active noise cancellation and 24-hour battery life.',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=2000&auto=format&fit=crop',
    store: 'ElectroWorld'
  },
  {
    id: '4',
    title: 'Smart Fitness Watch Series 5',
    price: '$149.00',
    originalPrice: '$199.00',
    weight: '200g',
    rating: 4.7,
    reviews: 890,
    stock: 12,
    category: 'Electronics',
    description: 'Track your health, heart rate, and workouts with the latest Series 5 Smartwatch.',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=2000&auto=format&fit=crop',
    store: 'ElectroWorld'
  },
  {
    id: '5',
    title: '10000mAh Fast Charge Power Bank',
    price: '$24.99',
    originalPrice: '$35.00',
    weight: '300g',
    rating: 4.6,
    reviews: 530,
    stock: 80,
    category: 'Electronics',
    description: 'Dual-port fast charging power bank to keep your devices running all day long.',
    image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?q=80&w=2000&auto=format&fit=crop',
    store: 'ElectroWorld'
  },

  // Home Appliances
  {
    id: '6',
    title: 'Stainless Steel Electric Kettle 1.5L',
    price: '$29.99',
    originalPrice: '$40.00',
    weight: '1.2kg',
    rating: 4.9,
    reviews: 120,
    stock: 25,
    category: 'Appliances',
    description: 'Boil water quickly and safely with this premium stainless steel electric kettle.',
    image: 'https://images.unsplash.com/photo-1585860731671-b8474dc3519b?q=80&w=2000&auto=format&fit=crop',
    store: 'Home Essentials Store'
  },
  {
    id: '7',
    title: 'Portable Mini Blender & Smoothie Maker',
    price: '$39.00',
    originalPrice: '$55.00',
    weight: '800g',
    rating: 4.7,
    reviews: 215,
    stock: 40,
    category: 'Appliances',
    description: 'Blend your favorite fruits on the go with this rechargeable mini smoothie maker.',
    image: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?q=80&w=2000&auto=format&fit=crop',
    store: 'Home Essentials Store'
  },

  // Clothing
  {
    id: '8',
    title: 'Men\'s Premium Cotton T-Shirt',
    price: '$15.99',
    originalPrice: '$25.00',
    weight: '250g',
    rating: 4.5,
    reviews: 65,
    stock: 150,
    category: 'Clothing',
    description: '100% breathable organic cotton t-shirt with a modern classic fit.',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=2000&auto=format&fit=crop',
    store: 'Urban Wear Shop'
  },
  {
    id: '9',
    title: 'Unisex Winter Fleece Hoodie',
    price: '$45.00',
    originalPrice: '$60.00',
    weight: '600g',
    rating: 4.8,
    reviews: 110,
    stock: 50,
    category: 'Clothing',
    description: 'Stay warm and stylish with this ultra-soft fleece-lined winter hoodie.',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=2000&auto=format&fit=crop',
    store: 'Urban Wear Shop'
  },
  {
    id: '10',
    title: 'Lightweight Sports Running Shoes',
    price: '$59.99',
    originalPrice: '$85.00',
    weight: '800g',
    rating: 4.7,
    reviews: 320,
    stock: 35,
    category: 'Clothing',
    description: 'Breathable and lightweight running sneakers with excellent shock absorption.',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2000&auto=format&fit=crop',
    store: 'Urban Wear Shop'
  }
];
