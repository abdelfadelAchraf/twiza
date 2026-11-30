import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Transaction from '../models/Transaction.js';
import Skill from '../models/Skill.js';
import asyncHandler from '../utils/asyncHandler.js';

// GET /api/admin/stats
export const getStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    totalBookings,
    completedBookings,
    pendingBookings,
    cancelledBookings,
    totalTransactions,
    totalSkills,
    txAgg,
    creditAgg,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isSuspended: false }),
    User.countDocuments({ isSuspended: true }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'completed' }),
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Transaction.countDocuments(),
    Skill.countDocuments(),
    Transaction.aggregate([{ $group: { _id: null, totalHours: { $sum: '$hours' } } }]),
    User.aggregate([{ $group: { _id: null, totalCredits: { $sum: '$credits' } } }]),
  ]);

  const totalHoursExchanged = txAgg[0]?.totalHours ? Number(txAgg[0].totalHours.toFixed(1)) : 0;
  const totalCreditsInCirculation = creditAgg[0]?.totalCredits ? Number(creditAgg[0].totalCredits.toFixed(1)) : 0;

  res.json({
    users: {
      total: totalUsers,
      active: activeUsers,
      suspended: suspendedUsers,
    },
    skills: {
      total: totalSkills,
    },
    bookings: {
      total: totalBookings,
      completed: completedBookings,
      pending: pendingBookings,
      cancelled: cancelledBookings,
    },
    transactions: {
      total: totalTransactions,
      totalHoursExchanged,
      totalCreditsInCirculation,
    },
  });
});

// GET /api/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const { q, role, status } = req.query;
  const filter = {};

  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { city: regex }];
  }

  if (role && ['admin', 'user'].includes(role)) {
    filter.role = role;
  }

  if (status === 'active') {
    filter.isSuspended = false;
  } else if (status === 'suspended') {
    filter.isSuspended = true;
  }

  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 });

  res.json(users);
});

// PATCH /api/admin/users/:id/suspend
export const updateUserSuspension = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isSuspended } = req.body;

  if (id === req.user._id.toString()) {
    res.status(400);
    throw new Error('Vous ne pouvez pas suspendre votre propre compte administrateur');
  }

  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('Utilisateur introuvable');
  }

  user.isSuspended = typeof isSuspended === 'boolean' ? isSuspended : !user.isSuspended;
  await user.save();

  res.json({
    message: user.isSuspended ? 'Utilisateur suspendu avec succès' : 'Utilisateur réactivé avec succès',
    user,
  });
});

// PATCH /api/admin/users/:id/role
export const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['admin', 'user'].includes(role)) {
    res.status(400);
    throw new Error("Rôle invalide. Les rôles acceptés sont 'admin' et 'user'");
  }

  if (id === req.user._id.toString()) {
    res.status(400);
    throw new Error('Vous ne pouvez pas modifier votre propre rôle administrateur');
  }

  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('Utilisateur introuvable');
  }

  user.role = role;
  await user.save();

  res.json({
    message: `Rôle mis à jour avec succès : ${role}`,
    user,
  });
});

// PATCH /api/admin/users/:id/credits
export const updateUserCredits = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { credits } = req.body;

  if (typeof credits !== 'number' || isNaN(credits)) {
    res.status(400);
    throw new Error('Le montant de crédits doit être un nombre valide');
  }

  if (credits < -3) {
    res.status(400);
    throw new Error('Le solde ne peut pas être inférieur au découvert solidaire autorisé (-3.0h)');
  }

  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('Utilisateur introuvable');
  }

  user.credits = Number(credits.toFixed(1));
  await user.save();

  res.json({
    message: `Solde de crédits ajusté à ${user.credits}h`,
    user,
  });
});

// DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (id === req.user._id.toString()) {
    res.status(400);
    throw new Error('Vous ne pouvez pas supprimer votre propre compte administrateur');
  }

  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('Utilisateur introuvable');
  }

  // Annuler les réservations en attente impliquant cet utilisateur
  await Booking.updateMany(
    {
      $or: [{ requester: id }, { provider: id }],
      status: { $in: ['pending', 'accepted'] },
    },
    { status: 'cancelled' }
  );

  await User.findByIdAndDelete(id);

  res.json({
    message: `L'utilisateur ${user.name} a été supprimé avec succès`,
    deletedId: id,
  });
});

// DELETE /api/admin/skills/:id (Modération d'une annonce par l'admin)
export const deleteSkillByAdmin = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const skill = await Skill.findById(id);
  if (!skill) {
    res.status(404);
    throw new Error('Annonce introuvable');
  }

  await Skill.findByIdAndDelete(id);
  res.json({
    message: `L'annonce '${skill.title}' a été modérée et supprimée du catalogue`,
    deletedId: id,
  });
});
