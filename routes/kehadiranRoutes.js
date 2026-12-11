const express = require('express');
const router = express.Router();
const controller = require('../controllers/kehadiranController');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', controller.getAll);
router.put('/', controller.upsert);
router.delete('/:id', controller.delete);

module.exports = router;
