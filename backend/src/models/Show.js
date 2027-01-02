import mongoose from 'mongoose';

const seatLockSchema = new mongoose.Schema(
  {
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
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { _id: false }
);

const showSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie reference is required'],
      index: true,
    },
    theatre: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theatre',
      required: [true, 'Theatre reference is required'],
      index: true,
    },
    screen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Screen',
      required: [true, 'Screen reference is required'],
      index: true,
    },
    showDate: {
      type: String,
      required: [true, 'Show date (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Show date must be YYYY-MM-DD'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
    },
    format: {
      type: String,
      enum: ['2D', '3D', 'IMAX', '4DX', 'Dolby'],
      default: '2D',
    },
    language: {
      type: String,
      trim: true,
      default: 'English',
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [1, 'Base price must be positive'],
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Cancelled', 'Completed'],
      default: 'Scheduled',
      index: true,
    },
    bookedSeatCodes: {
      type: [String],
      default: [],
    },
    lockedSeats: {
      type: [seatLockSchema],
      default: [],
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

showSchema.index({ movie: 1, showDate: 1 });
showSchema.index({ theatre: 1, showDate: 1 });
showSchema.index({ screen: 1, showDate: 1, startTime: 1 }, { unique: true });

showSchema.statics.reserveSeatsAtomically = async function reserveSeatsAtomically(
  showId,
  seatCodes,
  userId,
  lockDurationMs = 5 * 60 * 1000
) {
  const normalized = [...new Set(seatCodes.map((s) => String(s).trim().toUpperCase()).filter(Boolean))];
  if (!normalized.length) {
    throw new Error('At least one seat code is required.');
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + lockDurationMs);

  // Purge expired locks first
  await this.updateOne(
    { _id: showId },
    { $pull: { lockedSeats: { expiresAt: { $lte: now } } } }
  );

  const lockEntries = normalized.map((seatCode) => ({
    seatCode,
    lockedBy: userId,
    expiresAt,
  }));

  // Atomically lock seats only if none are booked or actively locked by another user
  const updated = await this.findOneAndUpdate(
    {
      _id: showId,
      status: 'Scheduled',
      bookedSeatCodes: { $nin: normalized },
      lockedSeats: {
        $not: {
          $elemMatch: {
            seatCode: { $in: normalized },
            expiresAt: { $gt: now },
            lockedBy: { $ne: userId },
          },
        },
      },
    },
    {
      $pull: { lockedSeats: { seatCode: { $in: normalized }, lockedBy: userId } },
    },
    { new: true }
  );

  if (!updated) {
    return null;
  }

  return this.findOneAndUpdate(
    {
      _id: showId,
      status: 'Scheduled',
      bookedSeatCodes: { $nin: normalized },
      'lockedSeats.seatCode': { $nin: normalized },
    },
    {
      $push: { lockedSeats: { $each: lockEntries } },
    },
    { new: true }
  );
};

showSchema.statics.confirmSeatsAtomically = async function confirmSeatsAtomically(showId, seatCodes, userId) {
  const normalized = [...new Set(seatCodes.map((s) => String(s).trim().toUpperCase()).filter(Boolean))];
  const now = new Date();

  return this.findOneAndUpdate(
    {
      _id: showId,
      status: 'Scheduled',
      bookedSeatCodes: { $nin: normalized },
      lockedSeats: {
        $not: {
          $elemMatch: {
            seatCode: { $in: normalized },
            expiresAt: { $gt: now },
            lockedBy: { $ne: userId },
          },
        },
      },
    },
    {
      $addToSet: { bookedSeatCodes: { $each: normalized } },
      $pull: { lockedSeats: { seatCode: { $in: normalized } } },
    },
    { new: true }
  );
};

showSchema.statics.releaseSeatLocks = async function releaseSeatLocks(showId, seatCodes, userId) {
  const normalized = seatCodes.map((s) => String(s).trim().toUpperCase());
  return this.findOneAndUpdate(
    { _id: showId },
    { $pull: { lockedSeats: { seatCode: { $in: normalized }, lockedBy: userId } } },
    { new: true }
  );
};

export const Show = mongoose.models.Show || mongoose.model('Show', showSchema);
