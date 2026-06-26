const express = require("express");
const router = express.Router();
const fs = require("fs");
const logActivity = require("../utils/activityLogger");
     
const { Parser } = require("json2csv");
// Project Details
router.get("/project/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const projectId = Number(req.params.id);

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json")
    );

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json")
    );

    const project = projects.find(
        p => p.id === projectId
    );

    const projectTasks = tasks.filter(
        t => t.projectId === projectId
    );

    res.render("projectDetails", {
        project,
        tasks: projectTasks
    });

});

// Create Task
router.post(
"/project/:id/task/create",
(req, res) => {

    const projectId =
        Number(req.params.id);

    const {
        title,
        assignedTo
    } = req.body;

    const tasks = JSON.parse(
        fs.readFileSync(
            "./data/tasks.json"
        )
    );

    tasks.push({
        id: Date.now(),
        title,
        status: "Pending",
        assignedTo: Number(assignedTo),
        projectId
    });

    fs.writeFileSync(
        "./data/tasks.json",
        JSON.stringify(tasks, null, 2)
    );

    res.redirect(`/project/${projectId}`);
});
router.get("/tasks", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    let tasks = [];

    try {
        tasks = JSON.parse(
            fs.readFileSync("./data/tasks.json", "utf8")
        );
    } catch {
        tasks = [];
    }

    const search = req.query.search || "";
    const sort = req.query.sort || "";

    let filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(search.toLowerCase())
    );

    switch (sort) {

        case "az":
            filteredTasks.sort((a, b) =>
                a.title.localeCompare(b.title)
            );
            break;

        case "za":
            filteredTasks.sort((a, b) =>
                b.title.localeCompare(a.title)
            );
            break;

        case "new":
            filteredTasks.sort((a, b) =>
                b.id - a.id
            );
            break;

        case "old":
            filteredTasks.sort((a, b) =>
                a.id - b.id
            );
            break;

    }

    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const start = (page - 1) * limit;

    const paginatedTasks =
        filteredTasks.slice(start, start + limit);

    const totalPages =
        Math.ceil(filteredTasks.length / limit);

    res.render("tasks", {

        tasks: paginatedTasks,

        search,

        sort,

        page,

        totalPages

    });

});
router.post("/task/assign/:id", (req, res) => {

    const taskId = Number(req.params.id);

    const { userId } = req.body;

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json")
    );

    const task = tasks.find(
        t => t.id === taskId
    );

    if (!task) {
        return res.send("Task Not Found");
    }

    task.assignedTo = Number(userId);

    fs.writeFileSync(
        "./data/tasks.json",
        JSON.stringify(tasks, null, 2)
    );

    res.redirect(`/task/${taskId}`);

});
router.get("/task/delete/:id", (req, res) => {

    const taskId = Number(req.params.id);

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json")
    );

    const task = tasks.find(
        t => t.id === taskId
    );

    if (!task) {
        return res.send("Task Not Found");
    }

    const updatedTasks = tasks.filter(
        t => t.id !== taskId
    );

    fs.writeFileSync(
        "./data/tasks.json",
        JSON.stringify(updatedTasks, null, 2)
    );

    res.redirect(`/project/${task.projectId}`);

});
router.post("/task/assign/:taskId", (req, res) => {

    const taskId = Number(req.params.taskId);

    const { assignedTo } = req.body;

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json", "utf8")
    );

    const task = tasks.find(
        t => t.id === taskId
    );

    task.assignedTo = assignedTo;

    fs.writeFileSync(
        "./data/tasks.json",
        JSON.stringify(tasks, null, 2)
    );

    res.redirect("/tasks");

});

router.get("/task/status/:taskId/:status", (req, res) => {

    const taskId = Number(req.params.taskId);

    const status =
        decodeURIComponent(req.params.status);

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json")
    );

    const task = tasks.find(
        t => t.id === taskId
    );

    if (!task) {
        return res.send("Task Not Found");
    }

    task.status = status;

    fs.writeFileSync(
        "./data/tasks.json",
        JSON.stringify(tasks, null, 2)
    );

    res.redirect(`/project/${task.projectId}`);

});
router.get("/task/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const taskId = Number(req.params.id);

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json")
    );

    const task = tasks.find(
        t => t.id === taskId
    );

    if (!task) {
        return res.send("Task Not Found");
    }

   const users = JSON.parse(
    fs.readFileSync("./data/users.json")
);

res.render("taskDetails", {
    task,
    user: req.session.user,
    users
});
});
router.post("/task/comment/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const taskId = Number(req.params.id);

    const { comment } = req.body;

    let tasks = [];

    try {

        tasks = JSON.parse(
            fs.readFileSync("./data/tasks.json", "utf8")
        );

    } catch {

        tasks = [];

    }

    const task = tasks.find(
        t => t.id === taskId
    );

    if (!task) {
        return res.send("Task Not Found");
    }

    if (!task.comments) {
        task.comments = [];
    }

    task.comments.push({

        user: req.session.user.name,

        text: comment,

        createdAt: new Date().toLocaleString()

    });

    fs.writeFileSync(

        "./data/tasks.json",

        JSON.stringify(tasks, null, 2)

    );

    res.redirect("/task/" + taskId);

});
router.get("/task/complete/:id", (req, res) => {

    const taskId = Number(req.params.id);

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json")
    );

    const task = tasks.find(
        t => t.id === taskId
    );

    if (!task) {
        return res.send("Task Not Found");
    }

    task.status = "Completed";

    fs.writeFileSync(
        "./data/tasks.json",
        JSON.stringify(tasks, null, 2)
    );

    res.redirect(`/project/${task.projectId}`);

});

router.get("/tasks/add", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json", "utf8")
    );
    const {

title,

description,

projectId,

status,

assignedUser

} = req.body;
    res.render("addTask", {
        projects
    });

});
router.get("/task/status/:id/:status", (req, res) => {

    if (!req.session.user) {

        return res.redirect("/login");

    }

    const id = Number(req.params.id);

    const status = req.params.status;

    let tasks = [];

    try {

        tasks = JSON.parse(
            fs.readFileSync("./data/tasks.json", "utf8")
        );

    } catch {

        tasks = [];

    }

    const task = tasks.find(
        t => t.id === id
    );

    if (task) {

        task.status = status;

    }

    fs.writeFileSync(

        "./data/tasks.json",

        JSON.stringify(tasks, null, 2)

    );

    res.redirect("/tasks");

});
router.get("/task/edit/:id", (req, res) => {

    if (!req.session.user) {

        return res.redirect("/login");

    }

    const id = Number(req.params.id);

    let tasks = [];

    try {

        tasks = JSON.parse(
            fs.readFileSync("./data/tasks.json", "utf8")
        );

    } catch {

        tasks = [];

    }

    const task = tasks.find(
        t => t.id === id
    );

    if (!task) {

        return res.send("Task not found");

    }

    res.render("editTask", {

        task

    });

});
router.post("/task/edit/:id", (req, res) => {

    const id = Number(req.params.id);

    const {

        title,

        projectId,

        status

    } = req.body;

    let tasks = [];

    try {

        tasks = JSON.parse(
            fs.readFileSync("./data/tasks.json", "utf8")
        );

    } catch {

        tasks = [];

    }

    const task = tasks.find(
        t => t.id === id
    );

    if (task) {

        task.title = title;

        task.projectId = projectId;

        task.status = status;

    }

    fs.writeFileSync(

        "./data/tasks.json",

        JSON.stringify(tasks, null, 2)

    );

    res.redirect("/tasks");

});
router.get("/task/delete/:id", (req, res) => {

    if (!req.session.user) {

        return res.redirect("/login");

    }

    const id = Number(req.params.id);

    let tasks = [];

    try {

        tasks = JSON.parse(
            fs.readFileSync("./data/tasks.json", "utf8")
        );

    } catch {

        tasks = [];

    }

    tasks = tasks.filter(
        task => task.id !== id
    );

    fs.writeFileSync(

        "./data/tasks.json",

        JSON.stringify(tasks, null, 2)

    );

    res.redirect("/tasks");

});
router.get("/tasks/export", (req, res) => {

    let tasks = [];

    try {

        tasks = JSON.parse(
            fs.readFileSync("./data/tasks.json", "utf8")
        );

    } catch {

        tasks = [];

    }

    const parser = new Parser();

    const csv = parser.parse(tasks);

    res.header("Content-Type", "text/csv");

    res.attachment("tasks.csv");

    res.send(csv);

});
// Kanban Board
router.get("/kanban", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    let tasks = [];

    try {
        tasks = JSON.parse(
            fs.readFileSync("./data/tasks.json", "utf8")
        );
    } catch {
        tasks = [];
    }

    const todo = tasks.filter(t => t.status === "Pending");
    const progress = tasks.filter(t => t.status === "In Progress");
    const completed = tasks.filter(t => t.status === "Completed");

    res.render("kanban", {
        todo,
        progress,
        completed
    });

});
const addNotification = require("../utils/notificationHelper");
router.get("/notifications", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    let notifications = [];

    try {

        notifications = JSON.parse(
            fs.readFileSync("./data/notifications.json", "utf8")
        );

    } catch {

        notifications = [];

    }

    notifications = notifications.filter(
        n => n.userId === req.session.user.id
    );

    res.render("notifications", {
        notifications
    });

});
module.exports = router;