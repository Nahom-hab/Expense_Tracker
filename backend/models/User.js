const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, 'Please enter a valid email address'],
    },
    password: { 
      type: String, 
      required: true,
      minlength: 8
    },
    phone: {
      type: String,
      validate: {
        validator: (v) => !v || /^\+?\d{10,15}$/.test(v),
        message: 'Please enter a valid phone number',
      },
    },
    otp: String,
    otpExpiry: Date,
    lastOtpRequest: Date,
    isVerified: {
      type: Boolean,
      default: false
    }
  },
  { 
    timestamps: true,
    toJSON: {
      transform: function(doc, ret) {
        delete ret.password;
        delete ret.otp;
        delete ret.otpExpiry;
        return ret;
      }
    }
  }
);

module.exports = mongoose.model('User', userSchema);