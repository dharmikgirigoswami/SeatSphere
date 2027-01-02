import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: [true, 'Booking reference is required'],
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    provider: {
      type: String,
      enum: ['razorpay', 'stripe', 'upi', 'card'],
      required: true,
    },
    orderId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    paymentId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    signature: {
      type: String,
      trim: true,
      select: false,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Created', 'Authorized', 'Captured', 'Failed', 'Refunded'],
      default: 'Created',
      index: true,
    },
    failureReason: {
      type: String,
      default: null,
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.signature;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
