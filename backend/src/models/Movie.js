import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    tmdbId: {
      type: Number,
      unique: true,
      sparse: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: 200,
    },
    synopsis: {
      type: String,
      trim: true,
      default: '',
    },
    language: {
      type: String,
      trim: true,
      default: 'English',
      index: true,
    },
    genres: {
      type: [String],
      default: [],
    },
    formats: {
      type: [String],
      enum: ['2D', '3D', 'IMAX', '4DX', 'Dolby'],
      default: ['2D'],
    },
    durationMinutes: {
      type: Number,
      min: 1,
      max: 600,
      default: 120,
    },
    rating: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    releaseDate: {
      type: Date,
      index: true,
    },
    status: {
      type: String,
      enum: ['Now Showing', 'Coming Soon', 'Archived'],
      default: 'Now Showing',
      index: true,
    },
    posterUrl: {
      type: String,
      trim: true,
      default: '',
    },
    backdropUrl: {
      type: String,
      trim: true,
      default: '',
    },
    trailerUrl: {
      type: String,
      trim: true,
      default: '',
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

movieSchema.index({ title: 'text', genres: 'text' });

export const Movie = mongoose.models.Movie || mongoose.model('Movie', movieSchema);
