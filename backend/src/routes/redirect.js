import { Router } from 'express';
import UAParser from 'ua-parser-js';
import Url from '../models/Url.js';

const router = Router();

router.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;

    // Skip API routes
    if (shortCode === 'api') return res.status(404).json({ error: 'Not found' });

    const url = await Url.findOne({ shortCode });
    if (!url) return res.status(404).json({ error: 'Short URL not found' });

    // Check expiration
    if (url.expiresAt && new Date() > url.expiresAt) {
      return res.status(410).json({ error: 'This link has expired' });
    }

    // Parse user agent
    const ua = new UAParser(req.headers['user-agent']);
    const browser = ua.getBrowser().name || 'Unknown';
    const os = ua.getOS().name || 'Unknown';
    const device = ua.getDevice().type || 'desktop';

    // Record click
    url.clicks.push({
      ip: req.ip,
      referrer: req.headers.referer || req.headers.referrer || null,
      browser,
      os,
      device,
    });
    url.clickCount += 1;
    await url.save();

    res.redirect(301, url.originalUrl);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
