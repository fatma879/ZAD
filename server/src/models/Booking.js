import mongoose from 'mongoose';
const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true }, quantity: { type: Number, default: 1 }, startDate: String, endDate: String }],
  travelDate: { type: String, required: true },
  passengers: { type: Number, default: 1 },
  notes: { type: String, default: '' },
  total: { type: Number, required: true },
  currency: { type: String, default: 'EUR' },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  bookingCode: { type: String, unique: true }
}, { timestamps: true });
bookingSchema.pre('validate', function(next) {
  if (!this.bookingCode) this.bookingCode = `ZAD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  next();
});
export default mongoose.model('Booking', bookingSchema);
