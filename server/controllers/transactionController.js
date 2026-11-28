import Transaction from '../models/Transaction.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/transactions/me
export const getMyTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({
    $or: [{ from: req.user._id }, { to: req.user._id }],
  })
    .populate('from', 'name email city')
    .populate('to', 'name email city')
    .populate('booking', 'date duration status skill')
    .sort({ createdAt: -1 });

  res.json(transactions);
});
