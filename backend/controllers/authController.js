const jwt = require('jsonwebtoken');
const User = require('../models/User');

const getJwtSecret = () => process.env.JWT_SECRET || 'care_bridge_secret_key_2024';

const getTokenPayload = (user) => ({ 
  id: user._id, 
  email: user.email, 
  role: user.role, 
  name: user.name,
  hospitalId: user.hospitalId,
  doctorId: user.doctorId
});

const signup = async (req, res) => {
  try {
    const { name, email, password, role, hospitalId, doctorId } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists.' });
    }

    const userData = {
      name,
      email: email.toLowerCase().trim(),
      password, // Will be hashed by pre-save hook
      role: role || 'patient',
      isVerified: false,
      isActive: true
    };

    // Add optional fields if provided
    if (hospitalId) userData.hospitalId = hospitalId;
    if (doctorId) userData.doctorId = doctorId;

    const user = await User.create(userData);
    const token = jwt.sign(getTokenPayload(user), getJwtSecret(), { expiresIn: '7d' });

    res.status(201).json({ 
      success: true, 
      message: 'Account created successfully',
      token,
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        hospitalId: user.hospitalId
      } 
    });
  } catch (err) {
    console.error('Signup error:', err.message);
    res.status(500).json({ error: 'Failed to create account.' });
  }
};

const signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account has been deactivated.' });
    }

    const token = jwt.sign(getTokenPayload(user), getJwtSecret(), { expiresIn: '7d' });

    res.json({ 
      success: true, 
      message: 'Signed in successfully',
      token,
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role,
        hospitalId: user.hospitalId
      } 
    });
  } catch (err) {
    console.error('Signin error:', err.message);
    res.status(500).json({ error: 'Failed to sign in.' });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user data.' });
  }
};

module.exports = { signup, signin, getCurrentUser };
