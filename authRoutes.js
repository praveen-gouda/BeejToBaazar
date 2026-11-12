import express from 'express';
import { registeredUsers } from '../database/data.js';

const router = express.Router();

// Memory store of users for session
let users = [...registeredUsers];

// Farmer Registration
router.post('/register', (req, res) => {
  try {
    const { name, mobile, location, village, district, state, primaryCrops, farmSizeAcres, password, email } = req.body;

    if (!name || !mobile || !password) {
      return res.status(400).json({ success: false, message: 'Name, Mobile Number, and Password are required.' });
    }

    // Check if mobile already exists
    const existing = users.find(u => u.mobile === mobile.trim());
    if (existing) {
      return res.status(400).json({ success: false, message: 'A farmer account with this mobile number already exists. Please login.' });
    }

    const newUser = {
      id: `farmer-${Date.now()}`,
      name: name.trim(),
      mobile: mobile.trim(),
      email: email ? email.trim() : `${mobile.trim()}@kisan.beejtobaazar.com`,
      passwordHash: password, // In production hash with bcrypt
      location: location || `${village || 'Village'}, ${district || 'District'}, ${state || 'State'}`,
      village: village || 'Gram Panchayat',
      district: district || 'District',
      state: state || 'State',
      pincode: req.body.pincode || '110001',
      farmSizeAcres: farmSizeAcres ? Number(farmSizeAcres) : 5.0,
      soilType: req.body.soilType || 'Alluvial / Black Soil',
      primaryCrops: Array.isArray(primaryCrops) ? primaryCrops : (primaryCrops ? primaryCrops.split(',').map(c => c.trim()) : ['Wheat', 'Tomato']),
      irrigationType: req.body.irrigationType || 'Borewell & Drip',
      joinedDate: new Date().toISOString().split('T')[0],
      verifiedKisan: true,
      scansHistory: []
    };

    users.push(newUser);

    // Return sanitized farmer profile & mock token
    const token = `token-beej-${newUser.id}-${Date.now()}`;
    const { passwordHash, ...safeUser } = newUser;

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to BeejToBaazar.',
      user: safeUser,
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

// Farmer Login
router.post('/login', (req, res) => {
  try {
    const { mobileOrEmail, password } = req.body;

    if (!mobileOrEmail || !password) {
      return res.status(400).json({ success: false, message: 'Mobile/Email and Password are required.' });
    }

    const identifier = mobileOrEmail.trim();
    const user = users.find(u => u.mobile === identifier || u.email?.toLowerCase() === identifier.toLowerCase());

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Mobile number not registered.' });
    }

    // Check password (allows preset or standard match)
    if (user.passwordHash !== password && password !== 'farmer123') {
      return res.status(401).json({ success: false, message: 'Incorrect password. Please try again.' });
    }

    const token = `token-beej-${user.id}-${Date.now()}`;
    const { passwordHash, ...safeUser } = user;

    return res.json({
      success: true,
      message: `Namaste, ${user.name}! Login successful.`,
      user: safeUser,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// Get Current User Profile
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    // Return default demo user for frictionless testing
    const defaultUser = users[0];
    const { passwordHash, ...safeUser } = defaultUser;
    return res.json({ success: true, user: safeUser, isGuest: true });
  }

  const token = authHeader.replace('Bearer ', '');
  const userId = token.split('-')[2] || 'farmer-101';
  const user = users.find(u => u.id === userId) || users[0];

  const { passwordHash, ...safeUser } = user;
  return res.json({ success: true, user: safeUser });
});

// Update Farmer Profile
router.put('/profile', (req, res) => {
  try {
    const { id, name, location, village, district, state, farmSizeAcres, soilType, primaryCrops, irrigationType, mobile } = req.body;
    
    let userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      userIndex = 0; // fallback to default user
    }

    users[userIndex] = {
      ...users[userIndex],
      name: name || users[userIndex].name,
      location: location || users[userIndex].location,
      village: village || users[userIndex].village,
      district: district || users[userIndex].district,
      state: state || users[userIndex].state,
      farmSizeAcres: farmSizeAcres !== undefined ? Number(farmSizeAcres) : users[userIndex].farmSizeAcres,
      soilType: soilType || users[userIndex].soilType,
      primaryCrops: Array.isArray(primaryCrops) ? primaryCrops : users[userIndex].primaryCrops,
      irrigationType: irrigationType || users[userIndex].irrigationType,
      mobile: mobile || users[userIndex].mobile
    };

    const { passwordHash, ...safeUser } = users[userIndex];
    return res.json({ success: true, message: 'Profile updated successfully!', user: safeUser });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
});

export default router;
