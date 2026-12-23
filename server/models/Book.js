
const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    author: {
      type: String,
      required: true,
      trim: true
    },

    isbn: {
      type: String,
      trim: true
    },

    category: {
      type: String,
      trim: true
    },

    publisher: {
      type: String,
      trim: true
    },

    totalCopies: {
      type: Number,
      required: true,
      min: 1
    },

    availableCopies: {
      type: Number,
      required: true,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

bookSchema.index(
  { manager: 1, isbn: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isbn: { $type: "string", $gt: "" }
    }
  }
);

module.exports = mongoose.model("Book", bookSchema);
