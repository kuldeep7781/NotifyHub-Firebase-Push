const admin = require("../config/firebaseAdmin");
module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer "))
      return res
        .status(401)
        .json({ message: "Authorization token is required." });
    req.user = await admin.auth().verifyIdToken(header.slice(7));
    next();
  } catch (e) {
    return res
      .status(401)
      .json({ message: "Invalid or expired Firebase ID token." });
  }
};
