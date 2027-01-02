import mongoose from 'mongoose';

const rowConfigSchema = new mongoose.Schema(
  {
    rowLabel: { type: String, required: true, trim: true, uppercase: true },
    category: {
      type: String,
      enum: ['Premium Plus', 'Prime', 'Classic', 'Regular', 'Premium', 'Recliner'],
      default: 'Prime',
    },
    price: { type: Number, required: true, min: 0 },
    seatCount: { type: Number, required: true, min: 1, max: 50 },
    aisleAfterCols: { type: [Number], default: [] },
    blockedSeats: { type: [String], default: [] },
    accessibleSeats: { type: [String], default: [] },
    gapSeats: { type: [Number], default: [] },
  },
  { _id: false }
);

const screenSchema = new mongoose.Schema(
  {
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: [true, 'Theatre reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Screen name is required'],
      trim: true,
      maxlength: 80,
    },
    screenType: {
      type: String,
      trim: true,
      default: 'Standard',
    },
    supportedFormats: {
      type: [String],
      enum: ['2D', '3D', 'IMAX', '4DX', 'Dolby'],
      default: ['2D'],
    },
    screenPosition: {
      type: String,
      enum: ['bottom', 'top'],
      default: 'bottom',
    },
    maxSeatsPerBooking: {
      type: Number,
      min: 1,
      max: 20,
      default: 8,
    },
    rowConfigs: {
      type: [rowConfigSchema],
      default: [],
    },
    totalRows: {
      type: Number,
      required: true,
      min: 1,
      max: 40,
    },
    totalCols: {
      type: Number,
      required: true,
      min: 1,
      max: 50,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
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

screenSchema.index({ theatre: 1, name: 1 }, { unique: true });

export const Screen = mongoose.models.Screen || mongoose.model('Screen', screenSchema);
