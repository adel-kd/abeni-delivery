const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Shop",
    required: true
  },
  items: [{
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true
    }
  }],
  total: {
    type: Number,
    required: true,
    min: 0
  },
  deliveryFee: {
    type: Number,
    required: true,
    min: 0
  },
  driverShare: {
    type: Number,
    required: true,
    min: 0
  },
  companyShare: {
    type: Number,
    required: true,
    min: 0
  },
  weight: {
    type: Number,
    required: true,
    min: 0
  },
  distance: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "in_transit", "delivered", "cancelled"],
    default: "pending"
  },
  customerLocation: {
    address: {
      type: String,
      required: true,
      trim: true
    },
    distanceKm: {
      type: Number,
      required: true,
      min: 0
    }
  },
  deliveryNotes: {
    type: String,
    trim: true
  },
  estimatedDeliveryTime: {
    type: Date
  },
  actualDeliveryTime: {
    type: Date
  },
  pointsEarned: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Calculate points earned (1 point per 10 birr)
orderSchema.pre('save', function(next) {
  if (this.isModified('total')) {
    this.pointsEarned = Math.floor(this.total / 10);
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
