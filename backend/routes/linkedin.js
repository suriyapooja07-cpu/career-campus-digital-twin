const router = require('express').Router();
const auth = require('../middleware/auth');
const { extract, merge } = require('../controllers/linkedinController');

router.post('/extract', auth, extract);
router.post('/merge/:userId', auth, merge);

module.exports = router;
