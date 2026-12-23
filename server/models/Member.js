
const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      trim: true,
      lowercase: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      trim: true
    },

    membershipId: {
      type: String,
      required: true,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

memberSchema.index(
  { manager: 1, membershipId: 1 },
  { unique: true }
);

module.exports = mongoose.model("Member", memberSchema);
