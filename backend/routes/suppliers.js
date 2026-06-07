const express = require('express');
const {
  getSuppliers,
  createSupplier,
  deleteSupplier,
} = require('../controllers/supplierController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/').get(getSuppliers).post(protect, authorize('admin'), createSupplier);
router.route('/:id').delete(protect, authorize('admin'), deleteSupplier);

module.exports = router;
