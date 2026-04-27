# 🔐 Forgot Password & Change Password — Complete Implementation Guide
> Smart Village (GramVoice / Janta Voice) · Node.js + React + MongoDB + Nodemailer

---

## 📋 Feature Overview

| Feature | Who | Flow |
|---|---|---|
| **Forgot Password** | Any user (not logged in) | Enter email → receive reset link via email → click link → set new password |
| **Reset Password** | Any user (via email link) | Visit `/reset-password/:token` → enter new password |
| **Change Password** | Logged-in user only | Visit `/change-password` → enter current + new password |

---

## 📁 Files to Create / Modify

```
smart-village/
├── backend/
│   ├── .env                              ← MODIFY (add email config)
│   ├── models/User.js                    ← MODIFY (add reset token fields)
│   ├── utils/emailService.js             ← CREATE (Nodemailer setup)
│   ├── controllers/authController.js     ← MODIFY (add 3 new functions)
│   └── routes/authRoutes.js              ← MODIFY (add 3 new routes)
└── frontend/
    └── src/
        ├── App.jsx                       ← MODIFY (add 3 new routes)
        ├── pages/
        │   ├── ForgotPassword.jsx        ← CREATE
        │   ├── ResetPassword.jsx         ← CREATE
        │   └── ChangePassword.jsx        ← CREATE
        ├── components/
        │   └── Navbar.jsx                ← MODIFY (add Change Password link)
        └── pages/
            └── Login.jsx                 ← MODIFY (add Forgot Password link)
```

---

## ✅ STEP 1 — Install Backend Dependency

Run this in your `backend/` folder:

```bash
cd backend
npm install nodemailer
```

---

## ✅ STEP 2 — Backend: Update `.env`

**File:** `smart-village/backend/.env`

Add these lines at the bottom (keep all existing lines):

```env
# Email Configuration (Gmail SMTP)
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASS=your-gmail-app-password
EMAIL_FROM=GramVoice <your-gmail-address@gmail.com>

# Frontend URL (used in reset email link)
FRONTEND_URL=http://localhost:5173
```

> **How to get Gmail App Password:**
> 1. Go to your Google Account → Security
> 2. Enable 2-Step Verification (if not already)
> 3. Search "App passwords" → Create one for "Mail"
> 4. Copy the 16-character password → paste as `EMAIL_PASS`
>
> Never use your real Gmail password here — use the App Password only.

---

## ✅ STEP 3 — Backend: Modify `models/User.js`

**File:** `smart-village/backend/models/User.js`

Add `resetPasswordToken` and `resetPasswordExpire` fields to the schema. Find the closing of the schema fields (just before `{ timestamps: true }`) and add:

### Find this block and REPLACE it with the updated version:

**FIND** (the end of userSchema fields, just before timestamps):
```js
        adminId: {
            type: String,
            unique: true,
            sparse: true, // Allows null values for non-admins
        },
    },
    {
        timestamps: true,
    }
);
```

**REPLACE WITH:**
```js
        adminId: {
            type: String,
            unique: true,
            sparse: true, // Allows null values for non-admins
        },
        resetPasswordToken: {
            type: String,
        },
        resetPasswordExpire: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);
```

### Complete updated `User.js` for reference:

```js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a name'],
        },
        email: {
            type: String,
            required: [true, 'Please add an email'],
            unique: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                'Please add a valid email',
            ],
        },
        password: {
            type: String,
            required: [true, 'Please add a password'],
            minlength: 6,
            select: false,
        },
        mobile: {
            type: String,
            required: [true, 'Please add a mobile number'],
            unique: true,
        },
        village: {
            type: String,
            required: [true, 'Please specify your village'],
        },
        ward: {
            type: String,
            required: [true, 'Please specify your ward/area'],
        },
        role: {
            type: String,
            enum: ['citizen', 'admin'],
            default: 'citizen',
        },
        adminId: {
            type: String,
            unique: true,
            sparse: true,
        },
        resetPasswordToken: {
            type: String,
        },
        resetPasswordExpire: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Encrypt password using bcrypt
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

---

## ✅ STEP 4 — Backend: Create `utils/emailService.js`

**Create file:** `smart-village/backend/utils/emailService.js`

```js
const nodemailer = require('nodemailer');

// Create transporter using Gmail SMTP
const createTransporter = () => {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

// ─── Send Password Reset Email ───────────────────────────────
const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject: '🔐 GramVoice — Reset Your Password',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            </head>
            <body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
                <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.10);">
                    
                    <!-- Header -->
                    <div style="background:linear-gradient(135deg,#1e40af,#2563eb);padding:32px 40px;text-align:center;">
                        <h1 style="color:white;margin:0;font-size:1.6rem;letter-spacing:-0.5px;">🏡 Janta Voice</h1>
                        <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:0.9rem;">GramVoice Password Reset</p>
                    </div>

                    <!-- Body -->
                    <div style="padding:36px 40px;">
                        <p style="color:#1e293b;font-size:1rem;margin:0 0 8px;">Hello <strong>${name}</strong>,</p>
                        <p style="color:#475569;font-size:0.95rem;line-height:1.7;margin:0 0 28px;">
                            We received a request to reset your GramVoice account password. 
                            Click the button below to set a new password. This link is valid for <strong>10 minutes</strong>.
                        </p>

                        <!-- CTA Button -->
                        <div style="text-align:center;margin:0 0 28px;">
                            <a href="${resetUrl}" 
                               style="display:inline-block;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:white;text-decoration:none;padding:14px 36px;border-radius:10px;font-weight:700;font-size:1rem;letter-spacing:0.3px;">
                                Reset My Password
                            </a>
                        </div>

                        <!-- Fallback link -->
                        <p style="color:#94a3b8;font-size:0.8rem;margin:0 0 4px;">If the button doesn't work, copy and paste this link:</p>
                        <p style="color:#2563eb;font-size:0.8rem;word-break:break-all;margin:0 0 28px;">
                            <a href="${resetUrl}" style="color:#2563eb;">${resetUrl}</a>
                        </p>

                        <!-- Warning -->
                        <div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:8px;padding:14px 18px;margin:0 0 24px;">
                            <p style="color:#92400e;font-size:0.85rem;margin:0;">
                                ⚠️ If you did not request a password reset, please ignore this email. 
                                Your password will remain unchanged.
                            </p>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 40px;text-align:center;">
                        <p style="color:#94a3b8;font-size:0.8rem;margin:0;">
                            © 2026 Janta Voice · A community-led initiative for a better tomorrow.<br/>
                            For support: <a href="mailto:support@gramvoice.in" style="color:#2563eb;">support@gramvoice.in</a>
                        </p>
                    </div>
                </div>
            </body>
            </html>
        `,
    };

    await transporter.sendMail(mailOptions);
};

// ─── Send Password Changed Confirmation Email ─────────────────
const sendPasswordChangedEmail = async ({ to, name }) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject: '✅ GramVoice — Password Changed Successfully',
        html: `
            <!DOCTYPE html>
            <html>
            <body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
                <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.10);">
                    <div style="background:linear-gradient(135deg,#059669,#10b981);padding:32px 40px;text-align:center;">
                        <h1 style="color:white;margin:0;font-size:1.6rem;">✅ Password Updated</h1>
                        <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:0.9rem;">Janta Voice · GramVoice</p>
                    </div>
                    <div style="padding:36px 40px;">
                        <p style="color:#1e293b;font-size:1rem;">Hello <strong>${name}</strong>,</p>
                        <p style="color:#475569;font-size:0.95rem;line-height:1.7;">
                            Your GramVoice account password has been changed successfully.
                            You can now log in with your new password.
                        </p>
                        <div style="background:#d1fae5;border:1px solid #6ee7b7;border-radius:8px;padding:14px 18px;margin:20px 0;">
                            <p style="color:#065f46;font-size:0.85rem;margin:0;">
                                🔒 If you did not make this change, contact us immediately at 
                                <a href="mailto:support@gramvoice.in" style="color:#059669;">support@gramvoice.in</a>
                            </p>
                        </div>
                    </div>
                    <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 40px;text-align:center;">
                        <p style="color:#94a3b8;font-size:0.8rem;margin:0;">© 2026 Janta Voice</p>
                    </div>
                </div>
            </body>
            </html>
        `,
    };

    await transporter.sendMail(mailOptions);
};

module.exports = { sendPasswordResetEmail, sendPasswordChangedEmail };
```

---

## ✅ STEP 5 — Backend: Modify `controllers/authController.js`

**File:** `smart-village/backend/controllers/authController.js`

### A) Add import at the very top of the file:

**FIND** (first line of file):
```js
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
```

**REPLACE WITH:**
```js
const crypto = require('crypto');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { sendPasswordResetEmail, sendPasswordChangedEmail } = require('../utils/emailService');
```

### B) Add three new functions before `module.exports`:

**FIND** (the module.exports at the bottom):
```js
module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
};
```

**REPLACE WITH:**
```js
// @desc    Forgot password — generate reset token & send email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Please provide your email address' });
        }

        const user = await User.findOne({ email });

        if (!user) {
            // Security: don't reveal whether email exists or not
            return res.status(200).json({
                message: 'If an account with that email exists, a password reset link has been sent.'
            });
        }

        // Generate a raw reset token
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Hash the token before storing in DB (store hash, send raw)
        const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
        await user.save({ validateBeforeSave: false });

        // Build reset URL pointing to frontend
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        try {
            await sendPasswordResetEmail({
                to: user.email,
                name: user.name,
                resetUrl,
            });

            res.status(200).json({
                message: 'If an account with that email exists, a password reset link has been sent.'
            });
        } catch (emailError) {
            // If email fails, clear the token so user can retry
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });

            console.error('Email send error:', emailError);
            res.status(500).json({ message: 'Email could not be sent. Please try again later.' });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset password using token from email
// @route   PUT /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password, confirmPassword } = req.body;

        if (!password || !confirmPassword) {
            return res.status(400).json({ message: 'Please provide password and confirmation' });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: 'Passwords do not match' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        // Hash the received raw token to compare with DB
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        // Find user with matching token that hasn't expired
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset link. Please request a new one.' });
        }

        // Update password and clear reset fields
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        // Send confirmation email (non-blocking)
        sendPasswordChangedEmail({ to: user.email, name: user.name }).catch(console.error);

        res.status(200).json({ message: 'Password reset successful! You can now log in.' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Change password (logged-in user)
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: 'New passwords do not match' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({ message: 'New password must be different from current password' });
        }

        // Fetch user with password (select: false by default)
        const user = await User.findById(req.user._id).select('+password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        // Send confirmation email (non-blocking)
        sendPasswordChangedEmail({ to: user.email, name: user.name }).catch(console.error);

        res.status(200).json({ message: 'Password changed successfully!' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    forgotPassword,
    resetPassword,
    changePassword,
};
```

---

## ✅ STEP 6 — Backend: Modify `routes/authRoutes.js`

**File:** `smart-village/backend/routes/authRoutes.js`

**REPLACE the entire file with:**

```js
const express = require('express');
const router = express.Router();
const {
    registerUser,
    loginUser,
    getUserProfile,
    forgotPassword,
    resetPassword,
    changePassword,
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);

// Password management
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.put('/change-password', protect, changePassword);

module.exports = router;
```

---

## ✅ STEP 7 — Frontend: Create `pages/ForgotPassword.jsx`

**Create file:** `smart-village/frontend/src/pages/ForgotPassword.jsx`

```jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await axios.post('/api/auth/forgot-password', { email });
            setSubmitted(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div style={{ maxWidth: '440px', margin: '60px auto' }} className="animate-fade-in">
                <div className="card" style={{ textAlign: 'center', padding: '48px 40px' }}>
                    <div style={{
                        width: '72px', height: '72px', borderRadius: '50%',
                        background: '#d1fae5', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', margin: '0 auto 24px'
                    }}>
                        <CheckCircle size={36} color="#059669" />
                    </div>
                    <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Check Your Email</h2>
                    <p style={{ color: '#64748b', lineHeight: '1.7', marginBottom: '12px' }}>
                        If an account exists for <strong>{email}</strong>, we've sent a password reset link.
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '32px' }}>
                        The link expires in <strong>10 minutes</strong>. Check your spam folder if you don't see the email.
                    </p>
                    <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <ArrowLeft size={16} /> Back to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '440px', margin: '60px auto' }} className="animate-fade-in">
            <div className="card" style={{ padding: '40px' }}>
                {/* Icon + Title */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '64px', height: '64px', borderRadius: '50%',
                        background: 'var(--color-primary-light)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
                    }}>
                        <Mail size={28} color="var(--color-primary)" />
                    </div>
                    <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Forgot Password?</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>
                        Enter your registered email and we'll send you a reset link.
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div style={{
                        background: '#fee2e2', color: '#dc2626', border: '1px solid #f87171',
                        padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
                        fontSize: '0.9rem'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            Email Address
                        </label>
                        <input
                            type="email"
                            className="form-control"
                            placeholder="your.email@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ width: '100%', marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                        <Send size={16} />
                        {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '24px' }}>
                    <Link
                        to="/login"
                        style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                        <ArrowLeft size={14} /> Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
```

---

## ✅ STEP 8 — Frontend: Create `pages/ResetPassword.jsx`

**Create file:** `smart-village/frontend/src/pages/ResetPassword.jsx`

```jsx
import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { KeyRound, Eye, EyeOff, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    // Password strength checker
    const getStrength = (pwd) => {
        if (pwd.length === 0) return { level: 0, label: '', color: '#e2e8f0' };
        if (pwd.length < 6) return { level: 1, label: 'Too short', color: '#ef4444' };
        if (pwd.length < 8) return { level: 2, label: 'Weak', color: '#f97316' };
        if (/(?=.*[A-Z])(?=.*[0-9])/.test(pwd)) return { level: 4, label: 'Strong', color: '#10b981' };
        return { level: 3, label: 'Moderate', color: '#f59e0b' };
    };

    const strength = getStrength(formData.password);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await axios.put(`/api/auth/reset-password/${token}`, {
                password: formData.password,
                confirmPassword: formData.confirmPassword,
            });
            setSuccess(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed. The link may have expired.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div style={{ maxWidth: '440px', margin: '60px auto' }} className="animate-fade-in">
                <div className="card" style={{ textAlign: 'center', padding: '48px 40px' }}>
                    <div style={{
                        width: '72px', height: '72px', borderRadius: '50%',
                        background: '#d1fae5', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', margin: '0 auto 24px'
                    }}>
                        <CheckCircle size={36} color="#059669" />
                    </div>
                    <h2 style={{ marginBottom: '12px', color: '#1e293b' }}>Password Reset!</h2>
                    <p style={{ color: '#64748b', marginBottom: '8px' }}>
                        Your password has been updated successfully.
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '32px' }}>
                        Redirecting you to login in 3 seconds...
                    </p>
                    <Link to="/login" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        Go to Login Now
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '440px', margin: '60px auto' }} className="animate-fade-in">
            <div className="card" style={{ padding: '40px' }}>
                {/* Title */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '64px', height: '64px', borderRadius: '50%',
                        background: 'var(--color-primary-light)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
                    }}>
                        <KeyRound size={28} color="var(--color-primary)" />
                    </div>
                    <h2 style={{ margin: '0 0 8px' }}>Set New Password</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '0.95rem' }}>
                        Choose a strong password for your account.
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div style={{
                        background: '#fee2e2', color: '#dc2626', border: '1px solid #f87171',
                        padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
                        fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                        <AlertTriangle size={16} /> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* New Password */}
                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                className="form-control"
                                placeholder="Min. 6 characters"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                autoFocus
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                                {showPassword ? <EyeOff size={18} color="#94a3b8" /> : <Eye size={18} color="#94a3b8" />}
                            </button>
                        </div>

                        {/* Strength Bar */}
                        {formData.password.length > 0 && (
                            <div style={{ marginTop: '8px' }}>
                                <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} style={{
                                            flex: 1, height: '4px', borderRadius: '2px',
                                            background: i <= strength.level ? strength.color : '#e2e8f0',
                                            transition: 'background 0.3s'
                                        }} />
                                    ))}
                                </div>
                                <p style={{ fontSize: '0.78rem', color: strength.color, margin: 0 }}>
                                    {strength.label}
                                    {strength.level < 4 && strength.level >= 2 && ' — add uppercase + numbers for stronger password'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            Confirm New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showConfirm ? 'text' : 'password'}
                                name="confirmPassword"
                                className="form-control"
                                placeholder="Re-enter your new password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                            <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                                {showConfirm ? <EyeOff size={18} color="#94a3b8" /> : <Eye size={18} color="#94a3b8" />}
                            </button>
                        </div>
                        {/* Match indicator */}
                        {formData.confirmPassword.length > 0 && (
                            <p style={{
                                fontSize: '0.78rem', margin: '4px 0 0',
                                color: formData.password === formData.confirmPassword ? '#10b981' : '#ef4444'
                            }}>
                                {formData.password === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ width: '100%', marginTop: '8px' }}
                    >
                        {loading ? 'Updating Password...' : 'Update Password'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '24px' }}>
                    <Link to="/login" style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <ArrowLeft size={14} /> Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
```

---

## ✅ STEP 9 — Frontend: Create `pages/ChangePassword.jsx`

**Create file:** `smart-village/frontend/src/pages/ChangePassword.jsx`

```jsx
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Lock, Eye, EyeOff, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

const ChangePassword = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [show, setShow] = useState({ current: false, newPwd: false, confirm: false });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    // Password strength
    const getStrength = (pwd) => {
        if (pwd.length === 0) return { level: 0, label: '', color: '#e2e8f0' };
        if (pwd.length < 6) return { level: 1, label: 'Too short', color: '#ef4444' };
        if (pwd.length < 8) return { level: 2, label: 'Weak', color: '#f97316' };
        if (/(?=.*[A-Z])(?=.*[0-9])/.test(pwd)) return { level: 4, label: 'Strong', color: '#10b981' };
        return { level: 3, label: 'Moderate', color: '#f59e0b' };
    };

    const strength = getStrength(formData.newPassword);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    const toggleShow = (field) => setShow(prev => ({ ...prev, [field]: !prev[field] }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.newPassword !== formData.confirmPassword) {
            setError('New passwords do not match');
            return;
        }
        if (formData.newPassword.length < 6) {
            setError('New password must be at least 6 characters');
            return;
        }
        if (formData.currentPassword === formData.newPassword) {
            setError('New password must be different from current password');
            return;
        }

        setLoading(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put('/api/auth/change-password', {
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword,
                confirmPassword: formData.confirmPassword,
            }, config);

            setSuccess(true);
            setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => navigate('/dashboard'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to change password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const EyeToggle = ({ field, visible }) => (
        <button
            type="button"
            onClick={() => toggleShow(field)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}
        >
            {visible ? <EyeOff size={18} color="#94a3b8" /> : <Eye size={18} color="#94a3b8" />}
        </button>
    );

    return (
        <div style={{ maxWidth: '520px', margin: '40px auto' }} className="animate-fade-in">

            {/* Page Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                    <ShieldCheck size={30} color="var(--color-primary)" /> Change Password
                </h1>
                <p className="text-muted">Logged in as <strong>{user?.name}</strong> · {user?.email}</p>
            </div>

            <div className="card" style={{ padding: '36px' }}>

                {/* Success State */}
                {success && (
                    <div style={{
                        background: '#d1fae5', border: '1px solid #6ee7b7', borderRadius: '10px',
                        padding: '20px', marginBottom: '24px', textAlign: 'center'
                    }}>
                        <CheckCircle size={32} color="#059669" style={{ marginBottom: '8px' }} />
                        <p style={{ color: '#065f46', fontWeight: '600', margin: '0 0 4px' }}>
                            Password changed successfully!
                        </p>
                        <p style={{ color: '#047857', fontSize: '0.85rem', margin: 0 }}>
                            A confirmation email has been sent. Redirecting to dashboard...
                        </p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div style={{
                        background: '#fee2e2', color: '#dc2626', border: '1px solid #f87171',
                        padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
                        fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                        <AlertTriangle size={16} /> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Current Password */}
                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            <Lock size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                            Current Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={show.current ? 'text' : 'password'}
                                name="currentPassword"
                                className="form-control"
                                placeholder="Your current password"
                                value={formData.currentPassword}
                                onChange={handleChange}
                                required
                                autoFocus
                            />
                            <EyeToggle field="current" visible={show.current} />
                        </div>
                    </div>

                    {/* Divider */}
                    <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '8px 0 20px' }} />

                    {/* New Password */}
                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={show.newPwd ? 'text' : 'password'}
                                name="newPassword"
                                className="form-control"
                                placeholder="Min. 6 characters"
                                value={formData.newPassword}
                                onChange={handleChange}
                                required
                            />
                            <EyeToggle field="newPwd" visible={show.newPwd} />
                        </div>

                        {/* Strength Bar */}
                        {formData.newPassword.length > 0 && (
                            <div style={{ marginTop: '8px' }}>
                                <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} style={{
                                            flex: 1, height: '4px', borderRadius: '2px',
                                            background: i <= strength.level ? strength.color : '#e2e8f0',
                                            transition: 'background 0.3s'
                                        }} />
                                    ))}
                                </div>
                                <p style={{ fontSize: '0.78rem', color: strength.color, margin: 0 }}>
                                    {strength.label}
                                    {strength.level < 4 && strength.level >= 2 && ' — try adding uppercase + numbers'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Confirm New Password */}
                    <div className="form-group">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                            Confirm New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={show.confirm ? 'text' : 'password'}
                                name="confirmPassword"
                                className="form-control"
                                placeholder="Re-enter new password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                            <EyeToggle field="confirm" visible={show.confirm} />
                        </div>
                        {formData.confirmPassword.length > 0 && (
                            <p style={{
                                fontSize: '0.78rem', margin: '4px 0 0',
                                color: formData.newPassword === formData.confirmPassword ? '#10b981' : '#ef4444'
                            }}>
                                {formData.newPassword === formData.confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                            </p>
                        )}
                    </div>

                    {/* Tips */}
                    <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '12px 16px', marginBottom: '24px' }}>
                        <p style={{ fontSize: '0.82rem', color: '#0369a1', margin: 0, lineHeight: '1.6' }}>
                            💡 <strong>Tips:</strong> Use at least 8 characters · Mix uppercase, lowercase, numbers · Avoid using your name or village name
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading || success}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                        <ShieldCheck size={18} />
                        {loading ? 'Updating Password...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
```

---

## ✅ STEP 10 — Frontend: Modify `App.jsx`

**File:** `smart-village/frontend/src/App.jsx`

### A) Add three imports after the existing page imports:
```jsx
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ChangePassword from './pages/ChangePassword';
```

### B) Add three new routes inside `<Routes>`, after the `/helpline` route:
```jsx
<Route path="/forgot-password" element={<ForgotPassword />} />
<Route path="/reset-password/:token" element={<ResetPassword />} />
<Route path="/change-password" element={
    <ProtectedRoute>
        <ChangePassword />
    </ProtectedRoute>
} />
```

### Complete updated `App.jsx` for reference:
```jsx
import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';

import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SubmitComplaint from './pages/SubmitComplaint';
import Home from './pages/Home';
import FeedbackPage from './pages/FeedbackPage';
import HelplinePage from './pages/HelplinePage';
import ForgotPassword from './pages/ForgotPassword';      // ✅ NEW
import ResetPassword from './pages/ResetPassword';        // ✅ NEW
import ChangePassword from './pages/ChangePassword';      // ✅ NEW
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';

const ProtectedRoute = ({ children, requiredRole = null }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (requiredRole && user.role !== requiredRole) {
        const redirectPath = user.role === 'admin' ? '/admin' : '/dashboard';
        return <Navigate to={redirectPath} replace />;
    }
    return children;
};

function App() {
    return (
        <Router>
            <div className="App">
                <Navbar />
                <main className="container" style={{ marginTop: '20px', paddingBottom: '40px' }}>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/" element={<Home />} />
                        <Route path="/dashboard" element={
                            <ProtectedRoute><UserDashboard /></ProtectedRoute>
                        } />
                        <Route path="/submit" element={
                            <ProtectedRoute><SubmitComplaint /></ProtectedRoute>
                        } />
                        <Route path="/feedback" element={<FeedbackPage />} />
                        <Route path="/helpline" element={<HelplinePage />} />
                        <Route path="/admin" element={
                            <ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>
                        } />

                        {/* ✅ NEW PASSWORD ROUTES */}
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password/:token" element={<ResetPassword />} />
                        <Route path="/change-password" element={
                            <ProtectedRoute><ChangePassword /></ProtectedRoute>
                        } />
                    </Routes>
                </main>
                <Chatbot />
            </div>
        </Router>
    );
}

export default App;
```

---

## ✅ STEP 11 — Frontend: Modify `pages/Login.jsx`

**File:** `smart-village/frontend/src/pages/Login.jsx`

Add a "Forgot Password?" link below the password field.

**FIND** this block (the password form-group closing div):
```jsx
          <div className="form-group">
            <label>Admin ID (for admins only)</label>
```

**REPLACE WITH** (insert the forgot password link between password field and admin ID field):
```jsx
          {/* Forgot Password Link */}
          <div style={{ textAlign: 'right', marginTop: '-12px', marginBottom: '16px' }}>
              <Link
                  to="/forgot-password"
                  style={{ fontSize: '0.85rem', color: 'var(--color-primary)', textDecoration: 'none' }}
              >
                  Forgot Password?
              </Link>
          </div>

          <div className="form-group">
            <label>Admin ID (for admins only)</label>
```

---

## ✅ STEP 12 — Frontend: Modify `components/Navbar.jsx`

**File:** `smart-village/frontend/src/components/Navbar.jsx`

### A) Add the `KeyRound` icon to the existing lucide-react import:

**FIND:**
```jsx
import { Home, LogOut, User as UserIcon, ShieldAlert, Globe, LayoutDashboard, MessageCircle, Phone } from 'lucide-react';
```

**REPLACE WITH:**
```jsx
import { Home, LogOut, User as UserIcon, ShieldAlert, Globe, LayoutDashboard, MessageCircle, Phone, KeyRound } from 'lucide-react';
```

### B) Add "Change Password" link in the logged-in user menu:

**FIND** (inside the `user ? (` block, after the dashboard link):
```jsx
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                <UserIcon size={18} color="var(--color-primary)" />
                {user.name}
            </span>
            <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '8px 16px' }}>
```

**REPLACE WITH:**
```jsx
            <Link to="/change-password" className="btn btn-outline" style={{ border: 'none', padding: '6px 12px' }}>
                <KeyRound size={18} /> Change Password
            </Link>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
                <UserIcon size={18} color="var(--color-primary)" />
                {user.name}
            </span>
            <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '8px 16px' }}>
```

---

## 🧪 Testing All Three Flows

### Forgot Password:
1. Go to `/login` → click "Forgot Password?"
2. Enter your registered email → click "Send Reset Link"
3. Check your Gmail inbox for the reset email
4. Click the "Reset My Password" button in the email

### Reset Password:
5. You land on `/reset-password/<token>`
6. Enter a new password + confirm → click "Update Password"
7. See success screen → auto-redirect to login
8. Login with new password ✅

### Change Password:
1. Login → click "Change Password" in Navbar
2. Enter current password + new password + confirm
3. Click "Update Password"
4. See success message → auto-redirect to dashboard ✅

---

## 📋 Quick Implementation Checklist (for Antigravity agent)

```
[ ] 1. cd backend && npm install nodemailer
[ ] 2. Add EMAIL_USER, EMAIL_PASS, EMAIL_FROM, FRONTEND_URL to backend/.env
[ ] 3. Modify backend/models/User.js — add resetPasswordToken + resetPasswordExpire fields
[ ] 4. Create backend/utils/emailService.js
[ ] 5. Modify backend/controllers/authController.js — add crypto import + 3 new functions + update module.exports
[ ] 6. Replace backend/routes/authRoutes.js entirely
[ ] 7. Create frontend/src/pages/ForgotPassword.jsx
[ ] 8. Create frontend/src/pages/ResetPassword.jsx
[ ] 9. Create frontend/src/pages/ChangePassword.jsx
[ ] 10. Modify frontend/src/App.jsx — add 3 imports + 3 routes
[ ] 11. Modify frontend/src/pages/Login.jsx — add Forgot Password link
[ ] 12. Modify frontend/src/components/Navbar.jsx — add KeyRound import + Change Password link
[ ] 13. Restart backend server
[ ] 14. Test all three flows
```

---

## 🔒 Security Design Notes

| Concern | How it's handled |
|---|---|
| Token brute-force | Raw token is 32 random bytes (256-bit entropy); only hashed version stored in DB |
| Token expiry | Hard 10-minute expiry enforced server-side |
| Email enumeration | "Forgot password" always returns the same message whether email exists or not |
| Token reuse | Token is cleared immediately after successful reset |
| Wrong current password | `matchPassword()` using bcrypt.compare — timing-safe |
| Same password | Rejected before bcrypt to give clear user feedback |
| Confirmation email | Sent after any password change so user is notified of unauthorized changes |

---

*Generated by Claude Sonnet 4.6 · Smart Village Password Management · April 2026*
