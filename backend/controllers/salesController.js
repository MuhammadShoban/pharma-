const Sale = require('../models/Sale');
const Medicine = require('../models/Medicine');

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
exports.getSales = async (req, res) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 }).populate('items.medicine');
    res.status(200).json({ success: true, data: sales });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Create new sale
// @route   POST /api/sales
// @access  Private
exports.createSale = async (req, res) => {
  try {
    const { customerName, items, subtotal, tax, total, paymentMethod } = req.body;

    // 1. Create the sale record
    const sale = await Sale.create({
      customerName,
      items,
      subtotal,
      tax,
      total,
      paymentMethod
    });

    // 2. Reduce stock for each medicine
    for (const item of items) {
      if (item.medicine) {
        const medicine = await Medicine.findById(item.medicine);
        if (medicine) {
          medicine.stock -= item.quantity;
          
          // Update status based on new stock
          if (medicine.stock <= 0) {
            medicine.status = 'Out of Stock';
            medicine.stock = 0; // Prevent negative stock
          } else if (medicine.stock < 20) {
            medicine.status = 'Low Stock';
          }
          
          await medicine.save();
        }
      }
    }

    res.status(201).json({ success: true, data: sale });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

// @desc    Get single sale
// @route   GET /api/sales/:id
// @access  Private
exports.getSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('items.medicine');
    if (!sale) {
      return res.status(404).json({ success: false, error: 'Sale not found' });
    }
    res.status(200).json({ success: true, data: sale });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
