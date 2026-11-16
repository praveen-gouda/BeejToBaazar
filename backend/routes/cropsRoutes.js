import express from 'express';
import { cropListings } from '../database/data.js';

const router = express.Router();

let listings = [...cropListings];
let inquiries = [];

// Get all crop listings with search, category & state filters
router.get('/', (req, res) => {
  try {
    const { search, category, state, isOrganic, sort } = req.query;
    let filtered = [...listings];

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(l => 
        l.cropName.toLowerCase().includes(q) ||
        l.variety.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.farmerName.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All') {
      filtered = filtered.filter(l => l.category.toLowerCase() === category.toLowerCase());
    }

    if (state && state !== 'All') {
      filtered = filtered.filter(l => l.location.toLowerCase().includes(state.toLowerCase()));
    }

    if (isOrganic === 'true') {
      filtered = filtered.filter(l => l.isOrganic === true);
    }

    if (sort === 'price-low') {
      filtered.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
    } else if (sort === 'price-high') {
      filtered.sort((a, b) => b.pricePerUnit - a.pricePerUnit);
    } else if (sort === 'quantity-high') {
      filtered.sort((a, b) => b.quantity - a.quantity);
    } else {
      // Default latest
      filtered.sort((a, b) => b.id.localeCompare(a.id));
    }

    res.json({ success: true, count: filtered.length, listings: filtered });
  } catch (error) {
    console.error('Error fetching crops:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch crop listings.' });
  }
});

// Get single crop listing
router.get('/:id', (req, res) => {
  const listing = listings.find(l => l.id === req.params.id);
  if (!listing) {
    return res.status(404).json({ success: false, message: 'Crop listing not found.' });
  }
  res.json({ success: true, listing });
});

// Create new crop listing (Farmer Sell Crop)
router.post('/', (req, res) => {
  try {
    const {
      farmerName,
      farmerPhone,
      cropName,
      category,
      variety,
      quantity,
      unit,
      pricePerUnit,
      isNegotiable,
      isOrganic,
      qualityGrade,
      harvestDate,
      location,
      pincode,
      description,
      imageUrl
    } = req.body;

    if (!cropName || !quantity || !pricePerUnit || !location) {
      return res.status(400).json({
        success: false,
        message: 'Crop Name, Quantity, Expected Price, and Location are mandatory.'
      });
    }

    const newListing = {
      id: `crop-list-${Date.now()}`,
      farmerId: req.body.farmerId || 'farmer-101',
      farmerName: farmerName || 'Verified Kisan',
      farmerPhone: farmerPhone || '+91 98234 56789',
      cropName: cropName.trim(),
      category: category || 'Vegetables',
      variety: variety || 'Standard High Yield',
      quantity: Number(quantity),
      unit: unit || 'Quintals',
      pricePerUnit: Number(pricePerUnit),
      totalValue: Number(quantity) * Number(pricePerUnit),
      isNegotiable: isNegotiable !== undefined ? Boolean(isNegotiable) : true,
      isOrganic: Boolean(isOrganic),
      qualityGrade: qualityGrade || 'Grade A Quality',
      harvestDate: harvestDate || new Date().toISOString().split('T')[0],
      location: location.trim(),
      pincode: pincode || '400001',
      images: imageUrl ? [imageUrl] : [
        '/images/fresh-tomato-harvest.jpg'
      ],
      description: description || 'Fresh high-quality harvest direct from farm gate. Cleaned and packaged properly.',
      status: 'Available',
      postedDate: 'Just now',
      inquiriesCount: 0
    };

    listings.unshift(newListing);

    res.status(201).json({
      success: true,
      message: 'Crop harvest listed successfully in BeejToBaazar Mandi Marketplace!',
      listing: newListing
    });
  } catch (error) {
    console.error('Error creating crop listing:', error);
    res.status(500).json({ success: false, message: 'Failed to create crop listing.' });
  }
});

// Buyer Inquiry / Direct Contact
router.post('/:id/inquire', (req, res) => {
  try {
    const { buyerName, buyerPhone, offerPrice, quantityNeeded, message } = req.body;
    const listing = listings.find(l => l.id === req.params.id);

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Crop listing not found.' });
    }

    const inquiry = {
      id: `inq-${Date.now()}`,
      listingId: listing.id,
      cropName: listing.cropName,
      farmerPhone: listing.farmerPhone,
      buyerName: buyerName || 'Trader / Wholesale Buyer',
      buyerPhone: buyerPhone || '+91 91234 56789',
      offerPrice: offerPrice ? Number(offerPrice) : listing.pricePerUnit,
      quantityNeeded: quantityNeeded ? Number(quantityNeeded) : listing.quantity,
      message: message || 'Interested in purchasing this harvest. Please contact.',
      timestamp: new Date().toISOString()
    };

    inquiries.push(inquiry);
    listing.inquiriesCount = (listing.inquiriesCount || 0) + 1;

    res.status(201).json({
      success: true,
      message: `Inquiry sent directly to Farmer ${listing.farmerName}! WhatsApp link generated.`,
      inquiry,
      whatsAppLink: `https://wa.me/${listing.farmerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Namaste ${listing.farmerName}, I saw your listing for ${listing.cropName} on BeejToBaazar and would like to buy.`)}`
    });
  } catch (error) {
    console.error('Inquiry error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit inquiry.' });
  }
});

export default router;
