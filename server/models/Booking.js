import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le demandeur est obligatoire'],
      index: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le prestataire est obligatoire'],
      index: true,
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
    },
    date: {
      type: Date,
      required: [true, 'La date est obligatoire'],
    },
    duration: {
      type: Number,
      required: [true, 'La durée est obligatoire'],
      min: [0.1, 'La durée doit être supérieure à 0'],
    },
    endDate: {
      type: Date,
    },
    // La date du rendez-vous ne change qu'après l'accord du demandeur.
    proposedSlot: {
      type: new mongoose.Schema({
        date: { type: Date, required: true },
        createdAt: { type: Date, default: Date.now },
      }),
      default: null,
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Le message ne peut pas dépasser 1000 caractères'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'refused', 'cancelled', 'completed'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true }
);

bookingSchema.pre('save', function (next) {
  if (this.date && this.duration) {
    this.endDate = new Date(new Date(this.date).getTime() + this.duration * 3600 * 1000);
  }
  next();
});

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
