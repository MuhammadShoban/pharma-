const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a medicine name'],
    trim: true,
  },
  genericName: {
    type: String,
    required: [true, 'Please add a generic name'],
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
  },
  dosage: {
    type: String,
    required: [true, 'Please add dosage strength'],
  },
  type: {
    type: String,
    enum: ['Tablet', 'Capsule', 'Syrup', 'Inhaler', 'Injection'],
    default: 'Tablet',
  },
  stock: {
    type: Number,
    required: [true, 'Please add stock quantity'],
    default: 0,
  },
  price: {
    type: Number,
    required: [true, 'Please add a price'],
  },
  supplier: {
    type: String,
    required: [true, 'Please add a supplier'],
  },
  expiryDate: {
    type: Date,
    required: [true, 'Please add an expiry date'],
  },
  status: {
    type: String,
    enum: ['In Stock', 'Low Stock', 'Out of Stock'],
    default: 'In Stock',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Medicine', MedicineSchema);
