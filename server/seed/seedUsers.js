import User from '../models/User.js';

const demoUsers = [
  { name: 'Sara Benali', email: 'sara@twiza.ma', password: 'Twiza123!', city: 'Casablanca',
    bio: "Professeure d'anglais, je propose des cours de conversation." },
  { name: 'Youssef El Amrani', email: 'youssef@twiza.ma', password: 'Twiza123!', city: 'Berrechid',
    bio: 'Étudiant en informatique, je cherche à améliorer mon anglais.' },
  { name: 'Karim Alaoui', email: 'karim@twiza.ma', password: 'Twiza123!', city: 'Rabat',
    bio: 'Designer graphique et dépannage informatique.' },
  { name: 'Salma Idrissi', email: 'salma@twiza.ma', password: 'Twiza123!', city: 'Marrakech',
    bio: 'Passionnée de cuisine marocaine traditionnelle.' },
  { name: 'Omar Tazi', email: 'omar@twiza.ma', password: 'Twiza123!', city: 'Casablanca',
    bio: 'Bricoleur : plomberie, électricité, petits travaux.' },
];

export const seedUsers = async () => {
  const isProd = process.env.NODE_ENV === 'production';

  const admin = {
    name: process.env.ADMIN_NAME || 'Administrateur Twiza',
    email: (process.env.ADMIN_EMAIL || 'admin@twiza.ma').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin123!',
    city: 'Casablanca',
    role: 'admin',
  };

  // En production : uniquement l'administrateur, jamais les comptes de démo
  const users = isProd ? [admin] : [admin, ...demoUsers];

  let created = 0;
  for (const user of users) {
    const exists = await User.exists({ email: user.email });
    if (!exists) {
      await User.create(user); // create() déclenche le hachage bcrypt
      created++;
    }
  }

  console.log(
    created > 0
      ? `Seed : ${created} utilisateur(s) créé(s)`
      : 'Seed : rien à créer, les utilisateurs existent déjà'
  );
};