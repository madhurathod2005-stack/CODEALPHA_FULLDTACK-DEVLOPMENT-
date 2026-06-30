const express = require("express");
const router = express.Router();
const fs = require("fs");
const bcrypt = require("bcryptjs");

// Register Page
router.get("/register", (req, res) => {
    res.render("register");
});

// Register User
router.post("/register", async (req, res) => {

    const { name, email, password } = req.body;

    let users = [];

    try {
        users = JSON.parse(
            fs.readFileSync("./data/users.json", "utf8")
        );
    } catch {
        users = [];
    }

    const existingUser = users.find(
        user => user.email === email
    );

    if (existingUser) {
        return res.send("Email already exists");
    }

    const hashedPassword =
        await bcrypt.hash(password, 10);

   const newUser = {
    id: Date.now(),
    name,
    email,
    password: hashedPassword,
    role: "member"
};

    users.push(newUser);

    fs.writeFileSync(
        "./data/users.json",
        JSON.stringify(users, null, 2)
    );

    res.redirect("/login");
});

// Login Page
router.get("/login", (req, res) => {
    res.render("login");
});

// Login User
router.post("/login", async (req, res) => {

    const { email, password } = req.body;

    let users = [];

try {
    users = JSON.parse(
        fs.readFileSync("./data/users.json", "utf8")
    );
} catch {
    users = [];
}

    const user = users.find(
        u => u.email === email
    );

    if (!user) {
        return res.send("User not found");
    }

    const match =
        await bcrypt.compare(
            password,
            user.password
        );

    if (!match) {
        return res.send("Wrong Password");
    }

    req.session.user = {

    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role

};

    res.redirect("/dashboard");
});

// Dashboard
router.get("/dashboard", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json", "utf8")
    );

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json", "utf8")
    );

    const users = JSON.parse(
        fs.readFileSync("./data/users.json", "utf8")
    );

    const completedTasks = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const pendingTasks = tasks.filter(
        task => task.status !== "Completed"
    ).length;

    res.render("dashboard", {

        user: req.session.user,

        totalProjects: projects.length,

        totalTasks: tasks.length,

        totalMembers: users.length,

        completedTasks,

        pendingTasks

    });

});

// Logout
router.get("/logout", (req, res) => {

    req.session.destroy(() => {
        res.redirect("/login");
    });

});
// Profile Page
router.get("/profile", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    let users = [];

    try {

        users = JSON.parse(
            fs.readFileSync("./data/users.json", "utf8")
        );

    } catch {

        users = [];

    }

    const user = users.find(
        u => u.id === req.session.user.id
    );

    res.render("profile", {
        user
    });

});
// Edit Profile Page
router.get("/profile/edit", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    let users = [];

    try {

        users = JSON.parse(
            fs.readFileSync("./data/users.json", "utf8")
        );

    } catch {

        users = [];

    }

    const user = users.find(
        u => u.id === req.session.user.id
    );

    res.render("editProfile", {
        user
    });

});
// Update Profile
router.post("/profile/edit", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const { name } = req.body;

    let users = [];

    try {

        users = JSON.parse(
            fs.readFileSync("./data/users.json", "utf8")
        );

    } catch {

        users = [];

    }

    const user = users.find(
        u => u.id === req.session.user.id
    );

    if (user) {

        user.name = name;

    }

    fs.writeFileSync(
        "./data/users.json",
        JSON.stringify(users, null, 2)
    );

    req.session.user.name = name;

    res.redirect("/profile");

});
// Change Password Page
router.get("/change-password", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    res.render("changePassword");

});

module.exports = router;