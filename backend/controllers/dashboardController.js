const Medicine = require('../models/Medicine');
const Supplier = require('../models/Supplier');
const Sale = require('../models/Sale');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
exports.getStats = async (req, res) => {
  try {
    const totalMedicines = await Medicine.countDocuments();
    const lowStockItems = await Medicine.countDocuments({ stock: { $lt: 20 } });
    const totalSuppliers = await Supplier.countDocuments();
    
    // Calculate real sales stats
    const salesData = await Sale.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: '$total' }, count: { $sum: 1 } } }
    ]);

    const totalRevenue = salesData.length > 0 ? salesData[0].totalRevenue : 0;
    const totalOrders = salesData.length > 0 ? salesData[0].count : 0;

    // Detailed report stats
    const categoryStats = await Medicine.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { name: '$_id', count: 1, _id: 0 } }
    ]);

    // Recent orders
    const recentOrders = await Sale.find().sort({ createdAt: -1 }).limit(5).populate('items.medicine');

    // Expiry Alerts (Expiring within 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const expiryAlerts = await Medicine.find({
      expiryDate: { $lte: thirtyDaysFromNow, $gte: new Date() }
    }).limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalSales: totalRevenue,
        totalMedicines,
        totalSuppliers,
        lowStockItems,
        totalOrders,
        totalExpenses: 0, // Could be calculated if there's a purchase model
        categoryStats,
        recentOrders,
        expiryAlerts
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
