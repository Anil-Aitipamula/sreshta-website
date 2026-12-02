import { Router } from 'express';
import crypto from 'node:crypto';
import { getContent, setContent, getAllContent, deleteContent } from '../lib/content.js';
import { requireAdmin } from '../lib/customerAuth.js';
import { upload } from '../lib/upload.js';
import { storeCmsUpload } from '../lib/objectStorage.js';

const router = Router();

const ALLOWED_SECTION_KEYS = new Set([
  'homepage_categories',
  'bestsellers',
  'collections_config',
  'curated_config',
  'video_lounge',
  'testimonials_header',
  'promise_config',
  'footer_config',
]);

export interface LandingVisibilityConfig {
  hideHero: boolean;
  hideCategories: boolean;
  hideOffers: boolean;
  hideCollections: boolean;
  hideCurated: boolean;
  hideDesignLed: boolean;
  hideBanner: boolean;
  hideTestimonials: boolean;
  hideAbout: boolean;
  hidePromise: boolean;
  hideGoldPlan: boolean;
  hideSilverPlan: boolean;
}

const defaultConfig: LandingVisibilityConfig = {
  hideHero: false,
  hideCategories: false,
  hideOffers: false,
  hideCollections: false,
  hideCurated: false,
  hideDesignLed: false,
  hideBanner: false,
  hideTestimonials: false,
  hideAbout: false,
  hidePromise: false,
  hideGoldPlan: false,
  hideSilverPlan: false,
};

// GET config
router.get('/config', async (_req, res) => {
  try {
    const config = await getContent<LandingVisibilityConfig>('landing_visibility', defaultConfig);
    res.json(config);
  } catch (err) {
    console.error('[landingConfig] GET Error:', err);
    res.status(500).json({ error: 'Failed to fetch config' });
  }
});

// PUT config (requires admin)
router.put('/config', requireAdmin, async (req, res) => {
  try {
    const newConfig = { ...defaultConfig, ...req.body };
    await setContent('landing_visibility', newConfig);
    res.json({ success: true, config: newConfig });
  } catch (err) {
    console.error('[landingConfig] PUT config Error:', err);
    res.status(500).json({ error: 'Failed to update config' });
  }
});

// PUT about
router.put('/about', requireAdmin, async (req, res) => {
  try {
    await setContent('about', req.body);
    res.json({ success: true });
  } catch (err) {
    console.error('[landingConfig] PUT about Error:', err);
    res.status(500).json({ error: 'Failed to update about' });
  }
});

// PUT promise
router.put('/promise', requireAdmin, async (req, res) => {
  try {
    await setContent('promise', req.body);
    res.json({ success: true });
  } catch (err) {
    console.error('[landingConfig] PUT promise Error:', err);
    res.status(500).json({ error: 'Failed to update promise' });
  }
});

// POST /media (upload any CMS section image and get { filename, url })
router.post('/media', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }
    const prefix = String(req.body?.prefix || 'cms')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 32) || 'cms';
    const uid = crypto.randomBytes(6).toString('hex');
    const stored = await storeCmsUpload(req.file, `landing/${prefix}-${Date.now()}-${uid}`);
    res.json({ success: true, filename: stored.filename, url: stored.url });
  } catch (err) {
    console.error('[landingConfig] POST media Error:', err);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// PUT /section/:key (save full structured CMS config for any homepage section)
router.put('/section/:key', requireAdmin, async (req, res) => {
  try {
    const key = String(req.params.key || '').trim();
    if (!ALLOWED_SECTION_KEYS.has(key)) {
      return res.status(400).json({ error: `Unsupported landing section key: ${key}` });
    }
    await setContent(key, req.body);
    res.json({ success: true, key, data: req.body });
  } catch (err) {
    console.error('[landingConfig] PUT section Error:', err);
    res.status(500).json({ error: 'Failed to update section content' });
  }
});

// DELETE /section/:key (reset section back to default)
router.delete('/section/:key', requireAdmin, async (req, res) => {
  try {
    const key = String(req.params.key || '').trim();
    if (!ALLOWED_SECTION_KEYS.has(key)) {
      return res.status(400).json({ error: `Unsupported landing section key: ${key}` });
    }
    await deleteContent(key);
    res.json({ success: true, key });
  } catch (err) {
    console.error('[landingConfig] DELETE section Error:', err);
    res.status(500).json({ error: 'Failed to reset section content' });
  }
});

// GET all content (for the public home page, we mount under /api/site)
router.get('/content', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    let all: Record<string, unknown>;
    try {
      all = await getAllContent();
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 400));
      all = await getAllContent();
    }
    if (!all.landing_visibility) {
      all.landing_visibility = defaultConfig;
    }
    res.json(all);
  } catch (err) {
    console.error('[landingConfig] GET content Error:', err);
    res.json({ landing_visibility: defaultConfig });
  }
});

export default router;
