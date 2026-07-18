const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: 'Name, email, password, and role are required.' });
        }
        const existing = await User.findOne({ email, role });
        if (existing) {
            return res.status(400).json({ message: 'User with this email and role already exists.' });
        }
        const hashed = await bcrypt.hash(password, 12);
        const user = await User.create({ name, email, password: hashed, role });
        const token = jwt.sign(
            { userId: user._id, role: user.role, name: user.name, department: user.department, year: user.year, college: user.college },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );
        res.status(201).json({
            token,
            user: { _id: user._id, name: user.name, email: user.email, role: user.role, year: user.year, department: user.department, college: user.college }
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error during registration.' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password, role, year, department } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }
        const query = { email };
        if (role) query.role = role;
        let user = await User.findOne(query);
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }

        if (role === 'teacher' && (year || department)) {
            if (year) user.year = year;
            if (department) user.department = department;
            await user.save();
        }

        const token = jwt.sign(
            { userId: user._id, role: user.role, name: user.name, department: user.department, year: user.year, college: user.college },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );
        res.json({
            token,
            user: { _id: user._id, name: user.name, email: user.email, role: user.role, year: user.year, department: user.department, college: user.college }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server error during login.' });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json(user);
    } catch (err) {
        console.error('GetMe error:', err);
        res.status(500).json({ message: 'Server error.' });
    }
};
