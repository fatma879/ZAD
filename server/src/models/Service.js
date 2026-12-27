import mongoose from 'mongoose';
const serviceSchema = new mongoose.Schema({
  type: { type: String, enum: ['flight', 'boat', 'car', 'stay'], required: true },
  title: { type: String, required: true, trim: true },
  location: { type: String, required: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'EUR' },
  capacity: { type: Number, default: 1 },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('Service', serviceSchema);
