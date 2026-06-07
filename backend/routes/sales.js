const express = require('express');
const { getSales, createSale, getSale } = require('../controllers/salesController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, getSales)
  .post(protect, createSale);

router.route('/:id')
  .get(protect, getSale);

module.exports = router;
