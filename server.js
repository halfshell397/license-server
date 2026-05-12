const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const app = express();

app.use(cors());
app.use(bodyParser.json());

const DB_FILE = "database.json";

function loadDB() {
    if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify({ keys: [] }, null, 2));
    }

    return JSON.parse(fs.readFileSync(DB_FILE));
}

function saveDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}


// GENERATE NORMAL USER KEY
app.post("/generate", (req, res) => {

    const db = loadDB();

    const keyData = {
        key: uuidv4(),
        active: true,
        role: "user"
    };

    db.keys.push(keyData);

    saveDB(db);

    res.json(keyData);
});


// GENERATE ADMIN KEY
app.post("/generate-admin", (req, res) => {

    const db = loadDB();

    const keyData = {
        key: uuidv4(),
        active: true,
        role: "admin"
    };

    db.keys.push(keyData);

    saveDB(db);

    res.json(keyData);
});


// VALIDATE KEY
app.post("/validate", (req, res) => {

    const { key } = req.body;

    const db = loadDB();

    const found = db.keys.find(k => k.key === key);

    if (!found) {
        return res.json({
            valid: false
        });
    }

    if (!found.active) {
        return res.json({
            valid: false
        });
    }

    return res.json({
        valid: true,
        role: found.role
    });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`License server running on port ${PORT}`);
});
