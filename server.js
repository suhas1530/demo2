require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();

connectDB();

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true }));

// Static file serving for all uploaded media
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---- Routes ----
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/gallery', require('./routes/galleryRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/enquiries', require('./routes/enquiryRoutes'));
app.use('/api/testimonials', require('./routes/testimonialRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));
app.use('/api/offers', require('./routes/offerRoutes'));
app.use('/api/announcements', require('./routes/announcementRoutes'));
app.use('/api/broadcasts', require('./routes/broadcastRoutes'));
app.use('/api/invoices', require('./routes/invoiceRoutes'));
app.use('/api/invoice-settings', require('./routes/invoiceSettingsRoutes'));

app.use('/api/contact-info', require('./routes/contactRoutes'));
app.use('/api/branding', require('./routes/brandingRoutes'));
app.use('/api/footer', require('./routes/footerRoutes'));
app.use('/api/home/slider', require('./routes/sliderRoutes'));
app.use('/api/home/about-us', require('./routes/aboutUsRoutes'));
app.use('/api/home/services-block', require('./routes/homeServicesBlockRoutes'));
app.use('/api/home/hero', require('./routes/heroRoutes'));

app.use('/api/public', require('./routes/publicRoutes'));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'Shine Magics API running' }));

// 404 handler
app.use('/api', (req, res) => res.status(404).json({ success: false, message: 'Route not found' }));


app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
});

const PORT = process.env.PORT ;
app.listen(PORT, () => console.log(`Shine Magics backend running on port ${PORT}`));

module.exports = app;
