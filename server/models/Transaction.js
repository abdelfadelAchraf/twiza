import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, "L'expéditeur (demandeur) est obligatoire"],
      index: true,
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le destinataire (prestataire) est obligatoire'],
      index: true,
    },
    hours: {
      type: Number,
      required: [true, "Le nombre d'heures est obligatoire"],
      min: [0.1, "Le nombre d'heures doit être supérieur à 0"],
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'La réservation associée est obligatoire'],
      index: true,
    },
  },
  { timestamps: true }
);

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
