import mongoose from 'mongoose';

const seatLockSchema = new mongoose.Schema(
  {
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Show',
      required: true,
      index: true,
    },
    seatCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent two users from locking the same seat for the same show simultaneously
seatLockSchema.index({ show: 1, seatCode: 1 }, { unique: true });
// Automatically expire locks after expiresAt passes
seatLockSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SeatLock = mongoose.models.SeatLock || mongoose.model('SeatLock', seatLockSchema);
