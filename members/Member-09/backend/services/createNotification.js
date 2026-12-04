const Notification = require("../models/Notification");

async function createNotification({ recipient, actor = null, type, message, resourceType = "", resourceId = null }) {
  if (!recipient || (actor && recipient.toString() === actor.toString())) return;
  try {
    await Notification.create({ recipient, actor, type, message, resourceType, resourceId });
  } catch (error) {
    // A notification should never prevent the main community action from succeeding.
    console.error("Notification could not be created:", error.message);
  }
}

module.exports = createNotification;