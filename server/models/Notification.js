
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    senderUid: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    target: {
      type: String,
      enum: ["all", "user"],
      required: true,
    },
    targetUid: {
      type: String,
      default: null,
    },
    recipientUids: [
      {
        type: String,
      },
    ],
    successCount: {
      type: Number,
      default: 0,
    },
    failureCount: {
      type: Number,
      default: 0,
    },
    removedInvalidTokens: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
