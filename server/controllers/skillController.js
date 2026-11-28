import Skill from '../models/Skill.js';

// POST /api/skills  — créer une annonce
export const createSkill = async (req, res) => {
  try {
    const { title, description, category, type, city } = req.body;

    const skill = await Skill.create({
      title,
      description,
      category,
      type,
      city,
      owner: req.user._id,  // ← l'utilisateur connecté (vient du middleware auth)
    });

    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/skills/:id  — lire une annonce par son ID
export const getSkillById = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id).populate('owner', 'name city');

    if (!skill) {
      return res.status(404).json({ message: 'Annonce non trouvée' });
    }

    res.status(200).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/skills/:id  — modifier (propriétaire uniquement)
export const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({ message: 'Annonce non trouvée' });
    }

    // Vérifier que c'est bien le propriétaire
    if (skill.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    const { title, description, category, type, city, status } = req.body;
    skill.title       = title       ?? skill.title;
    skill.description = description ?? skill.description;
    skill.category    = category    ?? skill.category;
    skill.type        = type        ?? skill.type;
    skill.city        = city        ?? skill.city;
    skill.status      = status      ?? skill.status;

    await skill.save();
    res.status(200).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/skills/:id  — supprimer (propriétaire ou admin)
export const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({ message: 'Annonce non trouvée' });
    }

    const isOwner = skill.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    await skill.deleteOne();
    res.status(200).json({ message: 'Annonce supprimée' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};