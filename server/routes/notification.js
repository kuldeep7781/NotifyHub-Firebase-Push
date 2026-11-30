
const express = require("express");
const router = express.Router();
const admin = require("../config/firebaseAdmin");
const verifyToken = require("../middleware/verifyToken");
const User = require("../models/User");
const Notification = require("../models/Notification");

// Save or update a user's FCM token
router.post("/save-token", verifyToken, async (req, res) => {
  try {
    const { token } = req.body;

    if (typeof token !== "string" || !token.trim()) {
      return res.status(400).json({
        message: "A valid FCM token is required.",
      });
    }

    const uid = req.user.uid;

    let user = await User.findOne({ uid });

    if (!user) {
      user = new User({
        uid,
        email: req.user.email || "",
        displayName: req.user.name || "",
        photoURL: req.user.picture || "",
        tokens: [],
      });
    }

    user.email = req.user.email || user.email;
    user.displayName = req.user.name || user.displayName;
    user.photoURL = req.user.picture || user.photoURL;

    const existing = user.tokens.find((x) => x.token === token);

    if (existing) {
      existing.updatedAt = new Date();
    } else {
      user.tokens.push({
        token,
        updatedAt: new Date(),
      });
    }

    await user.save();

    res.json({
      message: "Token saved to MongoDB.",
      tokenCount: user.tokens.length,
    });
  } catch (error) {
    console.error("Save token error:", error);
    res.status(500).json({ message: "Failed to save token." });
  }
});

// Send notification to all or one user's devices
router.post("/send-notification", verifyToken, async (req, res) => {
  try {
    const { title, body, target = "all", uid } = req.body;

    if (
      typeof title !== "string" ||
      typeof body !== "string" ||
      !title.trim() ||
      !body.trim()
    ) {
      return res.status(400).json({
        message: "Title and body are required.",
      });
    }

    if (!["all", "user"].includes(target)) {
      return res.status(400).json({
        message: "Invalid notification target.",
      });
    }

    if (target === "user" && !uid) {
      return res.status(400).json({
        message: "UID is required for individual targeting.",
      });
    }

    const users =
      target === "all"
        ? await User.find({})
        : await User.find({ uid });

    const recipients = users.flatMap((user) =>
      user.tokens.map((item) => ({
        uid: user.uid,
        token: item.token,
      }))
    );

    if (!recipients.length) {
      return res.json({
        successCount: 0,
        failureCount: 0,
        message: "No saved tokens for this target.",
      });
    }

    let successCount = 0;
    let failureCount = 0;
    const badTokens = [];

    // Send to each device
    for (const recipient of recipients) {
      try {
        await admin.messaging().send({
          token: recipient.token,
          notification: {
            title: title.trim(),
            body: body.trim(),
          },
          webpush: {
            notification: {
              title: title.trim(),
              body: body.trim(),
              icon: "/notification-icon.png",
            },
            fcmOptions: {
              link: "/dashboard",
            },
          },
        });

        successCount++;
      } catch (error) {
        failureCount++;

        if (
          [
            "messaging/invalid-registration-token",
            "messaging/registration-token-not-registered",
          ].includes(error.code)
        ) {
          badTokens.push(recipient.token);
        }

        console.error("Notification send error:", error.code || error.message);
      }
    }

    // Remove invalid tokens from MongoDB
    if (badTokens.length) {
      await User.updateMany(
        {},
        { $pull: { tokens: { token: { $in: badTokens } } } }
      );
    }

    const recipientUids = [...new Set(recipients.map((x) => x.uid))];

    // Save notification history to MongoDB
    const savedNotification = await Notification.create({
      senderUid: req.user.uid,
      title: title.trim(),
      body: body.trim(),
      target,
      targetUid: target === "user" ? uid : null,
      recipientUids,
      successCount,
      failureCount,
      removedInvalidTokens: badTokens.length,
    });

    console.log("Notification saved to MongoDB:", savedNotification._id);

    res.json({
      message: "Notification sent and saved",
      successCount,
      failureCount,
      removedInvalidTokens: badTokens.length,
      notification: savedNotification,
    });
  } catch (error) {
    console.error("Send notification error:", error);
    res.status(500).json({
      message: "Failed to send notification.",
    });
  }
});

// Retrieve notification history from MongoDB
router.get("/history", verifyToken, async (req, res) => {
  try {
    const history = await Notification.find({})
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(history);
  } catch (error) {
    console.error("History error:", error);
    res.status(500).json({
      message: "Failed to fetch notification history.",
    });
  }
});

module.exports = router;
