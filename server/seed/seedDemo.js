import { seedUsers } from './seedUsers.js';
import { seedSkills } from './seedSkills.js';
import { seedActivity } from './seedActivity.js';

export const seedDemo = async ({ activity = false } = {}) => {
  await seedUsers();
  await seedSkills();
  if (activity) await seedActivity();
};
