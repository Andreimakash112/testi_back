
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  login: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  fio: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  userStatus: { type: String, enum: ['1', '2'], default: '1' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
