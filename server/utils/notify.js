import Notification from '../models/Notification.js';

export const createNotification = async ({ recipient, message, type = 'info', link = '/dashboard' }) => {
  try {
    if (!recipient || !message) return null;
    return await Notification.create({
      recipient,
      message,
      type,
      link,
    });
  } catch (error) {
    console.error('Erreur lors de la création de la notification :', error.message);
    return null;
  }
};
