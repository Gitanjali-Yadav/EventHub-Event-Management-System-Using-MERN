import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 5000 },
    location: { type: String, required: true, trim: true, maxlength: 300 },
    date: { type: Date, required: true },
    capacity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
  },
  { timestamps: true }
);

eventSchema.index({ title: 'text', description: 'text', location: 'text' });
eventSchema.index({ date: 1 });

const Event = mongoose.model('Event', eventSchema);
export default Event;


