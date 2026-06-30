const fs = require("fs");

function addNotification(userId, message) {

    let notifications = [];

    try {
        notifications = JSON.parse(
            fs.readFileSync("./data/notifications.json", "utf8")
        );
    } catch {
        notifications = [];
    }

    notifications.unshift({
        id: Date.now(),
        userId,
        message,
        read: false,
        time: new Date().toLocaleString()
    });

    fs.writeFileSync(
        "./data/notifications.json",
        JSON.stringify(notifications, null, 2)
    );
}

module.exports = addNotification;