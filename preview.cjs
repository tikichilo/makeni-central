// Local, read-only preview. Never opens a database connection or handles uploads.
const express = require('express');
const path = require('node:path');
const app = express();
const port = Number(process.env.PREVIEW_PORT || 4173);
const root = path.join(__dirname, 'public');
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  res.status(503).json({error:'Read-only preview. Start the full server to submit this form.'});
});
app.get(['/api/announcements','/api/discussions','/api/events','/api/recaps','/api/gallery','/api/leaders'], (req,res) => res.json([]));
app.get('/api/hero-slideshow', (req,res) => res.json({images:[]}));
app.get('/api/events/featured', (req,res) => res.json(null));
app.get('/api/sermons', (req,res) => res.status(503).json({error:'Live sermons are unavailable in the local preview.',code:'PREVIEW'}));
app.get(['/api/daily-lesson','/api/lesson','/api/recent-sermon','/api/theme','/api/facebook-live'], (req,res) => res.json({}));
app.use('/api', (req,res) => res.status(503).json({error:'Live data is unavailable in the local preview.'}));
app.use(express.static(root, {extensions:['html'], redirect:false, cacheControl:false}));
module.exports = app;
if (require.main === module) app.listen(port, '127.0.0.1', () => {
  console.log('Makeni Central SDA | http://127.0.0.1:' + port);
  console.log('Read-only preview. No saved submissions or live accounts. Press Ctrl+C to stop.');
});

