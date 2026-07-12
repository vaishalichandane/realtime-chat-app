const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ["sent", "delivered"],
      default: "sent",
    },
  },
  {
    timestamps: true, // gives us createdAt / updatedAt for free
  }
);

module.exports = mongoose.model("Message", messageSchema);
