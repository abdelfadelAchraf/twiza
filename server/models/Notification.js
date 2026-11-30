import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Le destinataire est obligatoire'],
      index: true,
    },
    message: {
      type: String,
      required: [true, 'Le message est obligatoire'],
      trim: true,
    },
    type: {
      type: String,
      enum: [
        'booking_created',
        'booking_accepted',
        'booking_refused',
        'booking_cancelled',
        'booking_completed',
        'review_received',
        'info',
      ],
      default: 'info',
    },
    link: {
      type: String,
      default: '/dashboard',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
