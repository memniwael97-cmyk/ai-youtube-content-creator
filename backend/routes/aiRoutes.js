const express = require('express');
const aiController = require('../controllers/aiController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// All AI routes require authentication
router.use(auth);

router.get('/models', aiController.getModels);
router.post('/titles', aiController.generateTitles);
router.post('/script', aiController.generateScript);
router.post('/description', aiController.generateDescription);
router.post('/thumbnails', aiController.generateThumbnails);
router.post('/hooks', aiController.generateHooks);
router.post('/video-plan', aiController.generateVideoPlan);
router.post('/markdown/analyze', upload.single('file'), aiController.analyzeMarkdown);
router.post('/markdown/read', upload.single('file'), aiController.readMarkdown);

module.exports = router;
