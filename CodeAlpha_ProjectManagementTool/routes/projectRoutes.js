const express = require("express");
const router = express.Router();
const fs = require("fs");
const logActivity = require("../utils/activityLogger");
const { Parser } = require("json2csv");
// Show all projects
router.get("/projects", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    let projects = [];

    try {
        projects = JSON.parse(
            fs.readFileSync("./data/projects.json", "utf8")
        );
    } catch {
        projects = [];
    }

    const search = req.query.search || "";
    const sort = req.query.sort || "";

    let filteredProjects = projects.filter(project =>
        project.name.toLowerCase().includes(search.toLowerCase())
    );

    switch (sort) {

        case "az":
            filteredProjects.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
            break;

        case "za":
            filteredProjects.sort((a, b) =>
                b.name.localeCompare(a.name)
            );
            break;

        case "new":
            filteredProjects.sort((a, b) =>
                b.id - a.id
            );
            break;

        case "old":
            filteredProjects.sort((a, b) =>
                a.id - b.id
            );
            break;

    }

    const page = parseInt(req.query.page) || 1;

    const limit = 5;

    const start = (page - 1) * limit;

    const paginatedProjects =
        filteredProjects.slice(start, start + limit);

    const totalPages =
        Math.ceil(filteredProjects.length / limit);

    res.render("projects", {

        projects: paginatedProjects,

        search,

        sort,

        page,

        totalPages

    });

});

     
// Create Project Page
router.get("/projects/create", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    res.render("createProject");

});

// Save Project
router.post("/projects/create", (req, res) => {

    const { title, description } = req.body;

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json")
    );

    const newProject = {
        id: Date.now(),
        title,
        description,
        ownerId: req.session.user.id,
        createdAt: new Date().toLocaleString()
    };

    projects.push(newProject);

    fs.writeFileSync(
        "./data/projects.json",
        JSON.stringify(projects, null, 2)
    );

    res.redirect("/projects");

});
router.get("/project/delete/:id", (req, res) => {

    const projectId = Number(req.params.id);

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json")
    );

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json")
    );

    const updatedProjects =
        projects.filter(
            p => p.id !== projectId
        );

    const updatedTasks =
        tasks.filter(
            t => t.projectId !== projectId
        );

    fs.writeFileSync(
        "./data/projects.json",
        JSON.stringify(updatedProjects, null, 2)
    );

    fs.writeFileSync(
        "./data/tasks.json",
        JSON.stringify(updatedTasks, null, 2)
    );

    res.redirect("/projects");

});

router.get("/project/:id/assign", (req, res) => {

    const projectId = Number(req.params.id);

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json")
    );

    const users = JSON.parse(
        fs.readFileSync("./data/users.json")
    );

    const project = projects.find(
        p => p.id === projectId
    );

    if (!project) {
        return res.send("Project Not Found");
    }

    res.render("assignProject", {
        project,
        users
    });

});
    
router.post("/project/:id/assign", (req, res) => {

    const projectId = Number(req.params.id);
    const userId = Number(req.body.userId);

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json")
    );

    const project = projects.find(
        p => p.id === projectId
    );

    if (!project.members) {
        project.members = [];
    }

    if (!project.members.includes(userId)) {
        project.members.push(userId);
    }

    fs.writeFileSync(
        "./data/projects.json",
        JSON.stringify(projects, null, 2)
    );

    res.redirect(`/project/${projectId}`);

});
router.get("/admin", (req, res) => {

    const users = JSON.parse(
        fs.readFileSync("./data/users.json")
    );

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json")
    );

    const tasks = JSON.parse(
        fs.readFileSync("./data/tasks.json")
    );

    const completedTasks =
        tasks.filter(
            task => task.status === "Completed"
        ).length;

    const pendingTasks =
        tasks.filter(
            task => task.status !== "Completed"
        ).length;

    res.render("adminDashboard", {
        totalUsers: users.length,
        totalProjects: projects.length,
        totalTasks: tasks.length,
        completedTasks,
        pendingTasks
    });

});
router.get("/project/members/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const projectId = Number(req.params.id);

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json", "utf8")
    );

    const users = JSON.parse(
        fs.readFileSync("./data/users.json", "utf8")
    );

    const project = projects.find(
        p => p.id === projectId
    );

    if (!project) {
        return res.send("Project Not Found");
    }

    res.render("projectMembers", {
        project,
        users
    });

});router.get("/project/members/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const projectId = Number(req.params.id);

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json", "utf8")
    );

    const users = JSON.parse(
        fs.readFileSync("./data/users.json", "utf8")
    );

    const project = projects.find(
        p => p.id === projectId
    );

    if (!project) {
        return res.send("Project Not Found");
    }

    res.render("projectMembers", {
        project,
        users
    });

});

router.post("/project/members/:id", (req, res) => {

    const projectId = Number(req.params.id);

    const { member } = req.body;

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json", "utf8")
    );

    const project = projects.find(
        p => p.id === projectId
    );

    if (!project.members.includes(member)) {
        project.members.push(member);
    }

    fs.writeFileSync(
        "./data/projects.json",
        JSON.stringify(projects, null, 2)
    );

    res.redirect("/projects");

});
router.get("/project/edit/:id", (req, res) => {

    if (!req.session.user) {

        return res.redirect("/login");

    }

    const id = Number(req.params.id);

    let projects = [];

    try {

        projects = JSON.parse(

            fs.readFileSync("./data/projects.json", "utf8")

        );

    } catch {

        projects = [];

    }

    const project = projects.find(

        p => p.id === id

    );

    if (!project) {

        return res.send("Project not found");

    }

    res.render("editProject", {

        project

    });

});
router.post("/project/edit/:id", (req, res) => {

    const id = Number(req.params.id);

    const { name, description } = req.body;

    let projects = [];

    try {

        projects = JSON.parse(

            fs.readFileSync("./data/projects.json", "utf8")

        );

    } catch {

        projects = [];

    }

    const project = projects.find(

        p => p.id === id

    );

    if (project) {

        project.name = name;

        project.description = description;

    }

    fs.writeFileSync(

        "./data/projects.json",

        JSON.stringify(projects, null, 2)

    );

    res.redirect("/projects");

});
router.get("/projects/export", (req, res) => {

    let projects = [];

    try {

        projects = JSON.parse(
            fs.readFileSync("./data/projects.json", "utf8")
        );

    } catch {

        projects = [];

    }

    const parser = new Parser();

    const csv = parser.parse(projects);

    res.header("Content-Type", "text/csv");

    res.attachment("projects.csv");

    res.send(csv);

});
router.get("/projects/:id/members", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const projectId = Number(req.params.id);

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json", "utf8")
    );

    const users = JSON.parse(
        fs.readFileSync("./data/users.json", "utf8")
    );

    const project = projects.find(
        p => p.id === projectId
    );

    if (!project) {
        return res.send("Project not found");
    }

    res.render("members", {

        project,

        users

    });

});
router.post("/projects/:id/members", (req, res) => {

    const projectId = Number(req.params.id);

    const userId = Number(req.body.userId);

    const projects = JSON.parse(
        fs.readFileSync("./data/projects.json", "utf8")
    );

    const users = JSON.parse(
        fs.readFileSync("./data/users.json", "utf8")
    );

    const project = projects.find(
        p => p.id === projectId
    );

    const user = users.find(
        u => u.id === userId
    );

    if (!project || !user) {
        return res.send("Invalid Request");
    }

    if (!project.members) {
        project.members = [];
    }

    const exists = project.members.find(
        member => member.id === user.id
    );

    if (!exists) {

        project.members.push({

            id: user.id,

            name: user.name,

            email: user.email

        });

    }

    fs.writeFileSync(
        "./data/projects.json",
        JSON.stringify(projects, null, 2)
    );

    res.redirect("/projects/" + projectId + "/members");

});
router.get("/activity", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    let activities = [];

    try {

        activities = JSON.parse(
            fs.readFileSync("./data/activity.json", "utf8")
        );

    } catch {

        activities = [];

    }

    res.render("activity", {

        activities

    });

});
module.exports = router;