import { Router } from 'express';
import { nanoid } from 'nanoid';
import QRCode from 'qrcode';
import Url from '../models/Url.js';

const router = Router();
const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

// Create short URL
router.post('/shorten', async (req, res) => {
  try {
    const { originalUrl, customAlias, expiresIn } = req.body;

    if (!originalUrl) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL format
    try {
      new URL(originalUrl);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Generate or use custom short code
    let shortCode;
    if (customAlias) {
      // Validate alias: alphanumeric, hyphens, 3-20 chars
      if (!/^[a-zA-Z0-9-]{3,20}$/.test(customAlias)) {
        return res.status(400).json({ error: 'Alias must be 3-20 alphanumeric characters or hyphens' });
      }
      const exists = await Url.findOne({ shortCode: customAlias });
      if (exists) {
        return res.status(409).json({ error: 'Alias already taken' });
      }
      shortCode = customAlias;
    } else {
      shortCode = nanoid(7);
    }

    // Calculate expiration
    let expiresAt = null;
    if (expiresIn) {
      const hours = parseInt(expiresIn);
      if (hours > 0) {
        expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
      }
    }

    const url = await Url.create({
      originalUrl,
      shortCode,
      customAlias: !!customAlias,
      expiresAt,
    });

    const shortUrl = `${BASE_URL}/${shortCode}`;
    const qrCode = await QRCode.toDataURL(shortUrl, { width: 300 });

    res.status(201).json({
      shortUrl,
      shortCode,
      originalUrl,
      qrCode,
      expiresAt,
      createdAt: url.createdAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all URLs (with pagination)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [urls, total] = await Promise.all([
      Url.find().select('-clicks').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Url.countDocuments(),
    ]);

    res.json({
      urls: urls.map((u) => ({
        ...u.toObject(),
        shortUrl: `${BASE_URL}/${u.shortCode}`,
      })),
      page,
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get analytics for a specific URL
router.get('/:shortCode/analytics', async (req, res) => {
  try {
    const url = await Url.findOne({ shortCode: req.params.shortCode });
    if (!url) return res.status(404).json({ error: 'URL not found' });

    // Aggregate analytics
    const browsers = {};
    const os = {};
    const devices = {};
    const referrers = {};
    const clicksByDate = {};

    url.clicks.forEach((click) => {
      if (click.browser) browsers[click.browser] = (browsers[click.browser] || 0) + 1;
      if (click.os) os[click.os] = (os[click.os] || 0) + 1;
      if (click.device) devices[click.device] = (devices[click.device] || 0) + 1;
      const ref = click.referrer || 'Direct';
      referrers[ref] = (referrers[ref] || 0) + 1;
      const date = new Date(click.timestamp).toISOString().slice(0, 10);
      clicksByDate[date] = (clicksByDate[date] || 0) + 1;
    });

    const toSorted = (obj) =>
      Object.entries(obj)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);

    res.json({
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      shortUrl: `${BASE_URL}/${url.shortCode}`,
      totalClicks: url.clickCount,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt,
      analytics: {
        browsers: toSorted(browsers),
        os: toSorted(os),
        devices: toSorted(devices),
        referrers: toSorted(referrers),
        clicksByDate: Object.entries(clicksByDate)
          .map(([date, count]) => ({ date, count }))
          .sort((a, b) => a.date.localeCompare(b.date)),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a URL
router.delete('/:shortCode', async (req, res) => {
  try {
    const url = await Url.findOneAndDelete({ shortCode: req.params.shortCode });
    if (!url) return res.status(404).json({ error: 'URL not found' });
    res.json({ message: 'URL deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
