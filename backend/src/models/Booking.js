import mongoose from 'mongoose';

const bookedSeatDetailSchema = new mongoose.Schema(
  {
    seatCode: { type: String, required: true, trim: true, uppercase: true },
    category: { type: String, enum: ['Regular', 'Premium', 'Recliner'], required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Show',
      required: [true, 'Show reference is required'],
      index: true,
    },
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
    },
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: true,
    },
    screen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: true,
    },
    seats: {
      type: [bookedSeatDetailSchema],
      validate: [(v) => Array.isArray(v) && v.length > 0, 'At least one seat is required'],
    },
    seatCodes: {
      type: [String],
      required: true,
      validate: [(v) => Array.isArray(v) && v.length > 0, 'At least one seat code is required'],
    },
    subtotal: { type: Number, required: true, min: 0 },
    convenienceFee: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Expired'],
      default: 'Pending',
      index: true,
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      default: null,
    },
    qrPayload: {
      type: String,
      default: '',
    },
    expiresAt: {
      type: Date,
      default: null,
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

// Prevent duplicate active bookings for the same seat in the same show at DB level
bookingSchema.index(
  { show: 1, seatCodes: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['Pending', 'Confirmed'] } },
  }
);
bookingSchema.index({ user: 1, createdAt: -1 });

export const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
