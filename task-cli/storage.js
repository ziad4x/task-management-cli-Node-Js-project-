const fs = require("node:fs");
const path = require("node:path");

const FILE_PATH = path.join(__dirname, "tasks.json");

function getTasks() {
  if (!fs.existsSync(FILE_PATH)) {
    return [];
  }
  try {
    const data = fs.readFileSync(FILE_PATH, "utf8");
    return JSON.parse(data) || [];
  } catch (err) {
    console.error("Error reading tasks.json:", err.message);
    return [];
  }
}

function saveTasks(tasks) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2));
  } catch (err) {
    console.error("Error saving tasks.json:", err.message);
  }
}

module.exports = { getTasks, saveTasks };
