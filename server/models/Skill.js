import mongoose from 'mongoose';

// Les catégories possibles - définies comme constante (l'issue le demande)
export const CATEGORIES = ['langues', 'informatique', 'bricolage', 'cuisine', 'musique', 'soutien scolaire', 'autre'];

const skillSchema = new mongoose.Schema(
  {
    // Identifiant stable des annonces de démonstration, absent des annonces des membres.
    seedKey: { type: String, unique: true, sparse: true, select: false },
    title: {
      type: String,
      required: [true, 'Le titre est obligatoire'],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, 'La description est obligatoire'],
      trim: true,
      maxlength: 1000,
    },

    category: {
      type: String,
      required: [true, 'La catégorie est obligatoire'],
      enum: CATEGORIES,  // ← comme role: ['user','admin'] dans User.js
    },

    type: {
      type: String,
      required: true,
      enum: ['offer', 'request'],  // offre ou demande
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,  // ← référence vers un User
      ref: 'User',                           // ← le nom du modèle lié
      required: true,
    },

    city: {
      type: String,
      trim: true,
      default: '',
    },

    status: {
      type: String,
      enum: ['active', 'paused', 'archived'],
      default: 'active',
    },
  },
  { timestamps: true }  // ← ajoute createdAt et updatedAt automatiquement
);

const Skill = mongoose.model('Skill', skillSchema);
export default Skill;
