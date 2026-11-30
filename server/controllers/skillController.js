import Skill from '../models/Skill.js';

// POST /api/skills  — créer une annonce
export const createSkill = async (req, res) => {
  try {
    const { title, description, category, type, city } = req.body;

    const skill = await Skill.create({
      title,
      description,
      category: category ? category.toLowerCase() : category,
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
    skill.title = title ?? skill.title;
    skill.description = description ?? skill.description;
    skill.category = category ?? skill.category;
    skill.type = type ?? skill.type;
    skill.city = city ?? skill.city;
    skill.status = status ?? skill.status;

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

// GET /api/skills  — recherche, filtres, pagination
export const getSkills = async (req, res) => {
  try {
    // Étape 1 : lire les paramètres de l'URL
    const { q, category, type, city, page = 1, limit = 10 } = req.query;

    // Étape 2 : construire le filtre
    const filter = { status: 'active' }; // toujours seulement les actives

    if (category) filter.category = category.toLowerCase();
    if (type) filter.type = type;
    if (city) filter.city = { $regex: city, $options: 'i' }; // insensible à la casse

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } }, // cherche dans le titre
        { description: { $regex: q, $options: 'i' } }, // cherche dans la description
      ];
    }

    // Étape 3 : calcul de la pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum; // ex: page 2, limit 10 → skip 10

    // Étape 4 : requête MongoDB
    const total = await Skill.countDocuments(filter); // nombre total de résultats

    const data = await Skill
      .find(filter)
      .populate('owner', 'name city')
      .sort({ createdAt: -1 })   // plus récentes d'abord
      .skip(skip)
      .limit(limitNum);

    // Réponse avec { data, total, page, pages }  — comme l'issue le demande
    res.status(200).json({
      data,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};