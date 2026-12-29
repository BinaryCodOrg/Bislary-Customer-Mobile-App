const { EventEmitter } = require("events");

const adminEventBus = new EventEmitter();
adminEventBus.setMaxListeners(50);

function publishAdminEvent(type, payload) {
  adminEventBus.emit("admin-event", {
    type,
    payload,
    at: new Date().toISOString(),
  });
}

module.exports = {
  adminEventBus,
  publishAdminEvent,
};