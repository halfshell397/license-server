const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DB_FILE = "./database.json";

// create DB if missing
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ keys: [] }, null, 2));
}

function loadDB() {
    return JSON.parse(fs.readFileSync(DB_FILE));
}

function saveDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// generate key
app.post("/generate", (req, res) => {
    const db = loadDB();

    const key = uuidv4();

    db.keys.push({
        key,
        active: false
    });

    saveDB(db);

    res.json({ key });
});

// activate key
app.post("/activate", (req, res) => {
    const { key } = req.body;

    const db = loadDB();

    const found = db.keys.find(k => k.key === key);

    if (!found) return res.json({ success: false });

    found.active = true;
    saveDB(db);

    res.json({ success: true });
});

// validate key
app.post("/validate", (req, res) => {
    const { key } = req.body;

    const db = loadDB();

    const valid = db.keys.some(k => k.key === key && k.active);

    res.json({ valid });
});

app.listen(3000, () => {
    console.log("License server running on http://localhost:3000");
});