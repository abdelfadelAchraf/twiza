import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, "L'auteur de l'avis est obligatoire"],
      index: true,
    },
    target: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le membre noté est obligatoire'],
      index: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'La réservation associée est obligatoire'],
      index: true,
    },
    rating: {
      type: Number,
      required: [true, 'La note est obligatoire'],
      min: [1, 'La note minimale est de 1 étoile'],
      max: [5, 'La note maximale est de 5 étoiles'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Le commentaire ne peut pas dépasser 500 caractères'],
      default: '',
    },
  },
  { timestamps: true }
);

// Un seul avis par participant pour une réservation donnée (règle métier Twiza)
reviewSchema.index({ author: 1, booking: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);
export default Review;
