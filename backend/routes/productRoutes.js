import express from 'express';
import { products } from '../database/data.js';
import { getPublishedFertilizers } from '../database/contentStore.js';

const router = express.Router();
let orders = [];

// Get all products with search & category filters
router.get('/', (req, res) => {
  try {
    const { search, category, targetDisease } = req.query;
    
    // Combine base products with published fertilizers from contentStore
    const publishedFertilizers = getPublishedFertilizers().map(f => ({
      id: f.id,
      name: f.name,
      brand: f.brand,
      category: f.category,
      price: f.price,
      originalPrice: f.price ? Math.round(f.price * 1.2) : 0,
      image: f.image || '/images/products/kavach-pro.jpg',
      targetDiseases: f.applicableDisease ? f.applicableDisease.split(',').map(s => s.trim()) : [],
      description: f.usageInstructions,
      safetyInstructions: f.safetyInstructions,
      productUrl: f.productUrl
    }));

    // Deduplicate by id
    const allProductsMap = new Map();
    [...products, ...publishedFertilizers].forEach(p => allProductsMap.set(p.id, p));
    let storeProducts = Array.from(allProductsMap.values());
    let filtered = [...storeProducts];

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.activeIngredient?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All') {
      filtered = filtered.filter(p => p.category?.toLowerCase() === category.toLowerCase());
    }

    if (targetDisease) {
      filtered = filtered.filter(p => 
        p.targetDiseases?.some(td => td.toLowerCase().includes(targetDisease.toLowerCase()))
      );
    }

    res.json({
      success: true,
      count: filtered.length,
      products: filtered,
      categories: ['All', 'Crop Protection', 'Pest Management', 'Organic & Bio-Control', 'Fertilizers & Nutrients']
    });
  } catch (error) {
    console.error('Products error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
});

// Get single product
router.get('/:id', (req, res) => {
  const published = getPublishedFertilizers();
  const foundInPublished = published.find(f => f.id === req.params.id);
  if (foundInPublished) {
    return res.json({ success: true, product: foundInPublished });
  }

  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  res.json({ success: true, product });
});

// Place order simulation
router.post('/checkout', (req, res) => {
  try {
    const { items, deliveryAddress, farmerName, farmerPhone, paymentMethod } = req.body;

    if (!items || items.length === 0 || !farmerPhone) {
      return res.status(400).json({ success: false, message: 'Cart items and contact details are required.' });
    }

    const totalAmount = items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);

    const newOrder = {
      orderId: `ORD-KISAN-${Date.now()}`,
      items,
      totalAmount,
      deliveryAddress: deliveryAddress || 'Village Farm Gate Delivery',
      farmerName: farmerName || 'Kisan',
      farmerPhone,
      paymentMethod: paymentMethod || 'Cash on Delivery (Kisan COD)',
      orderStatus: 'Confirmed - Dispatching within 24 Hours',
      orderDate: new Date().toISOString()
    };

    orders.push(newOrder);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! Delivery tracking details sent via SMS.',
      order: newOrder
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ success: false, message: 'Order placement failed.' });
  }
});

export default router;
