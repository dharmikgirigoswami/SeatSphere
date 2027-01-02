import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema(
  {
    screen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: [true, 'Screen reference is required'],
      index: true,
    },
    rowLabel: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 4,
    },
    colNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 60,
    },
    seatCode: {
      type: String,
      required: [true, 'Seat code is required'],
      trim: true,
      uppercase: true,
      maxlength: 10,
    },
    category: {
      type: String,
      enum: ['Regular', 'Premium', 'Recliner'],
      default: 'Regular',
    },
    priceMultiplier: {
      type: Number,
      min: 0.5,
      max: 5,
      default: 1,
    },
    position3D: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      z: { type: Number, default: 0 },
    },
    isActive: {
      type: Boolean,
      default: true,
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

seatSchema.index({ screen: 1, seatCode: 1 }, { unique: true });

export const Seat = mongoose.models.Seat || mongoose.model('Seat', seatSchema);
