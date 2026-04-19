const inquirer = require("inquirer");
const chalk = require("chalk");
const boxen = require("boxen");
const { getTasks, saveTasks } = require("./storage");

const header = boxen(chalk.bold.cyan("Task Management CLI"), {
  padding: 1,
  margin: 1,
  borderStyle: "double",
  borderColor: "cyan",
});

async function main() {
  console.clear();
  console.log(header);

  let exit = false;
  while (!exit) {
    const { action } = await inquirer.prompt([
      {
        type: "list",
        name: "action",
        message: "What would you like to do?",
        choices: [
          { name: chalk.blue("View Tasks"), value: "view" },
          { name: chalk.green("Add Task"), value: "add" },
          { name: chalk.yellow("Toggle Task Status"), value: "toggle" },
          { name: chalk.red("Delete Task"), value: "delete" },
          new inquirer.Separator(),
          { name: "Exit", value: "exit" },
        ],
      },
    ]);

    switch (action) {
      case "view":
        await viewTasks();
        break;
      case "add":
        await addTask();
        break;
      case "toggle":
        await toggleTask();
        break;
      case "delete":
        await deleteTask();
        break;
      case "exit":
        console.log(chalk.cyan("\nGoodbye! Have a productive day!\n"));
        exit = true;
        break;
    }

    if (!exit && action !== "view") {
      await inquirer.prompt([{ type: "input", name: "any", message: "Press Enter to continue..." }]);
      console.clear();
      console.log(header);
    }
  }
}

async function viewTasks() {
  const tasks = getTasks();
  console.log(chalk.bold.underline("\nYour Tasks:"));
  if (tasks.length === 0) {
    console.log(chalk.dim("  (No tasks found. Add some!)"));
  } else {
    tasks.forEach((t, i) => {
      const status = t.done ? chalk.green("✔ [Done]") : chalk.yellow("○ [Pending]");
      const taskText = t.done ? chalk.dim.strikethrough(t.task) : chalk.white(t.task);
      console.log(`${chalk.gray(i + 1 + ".")} ${status} ${taskText} ${chalk.dim(`(${t.createdAt})`)}`);
    });
  }
  console.log("\n");
}

async function addTask() {
  const { description } = await inquirer.prompt([
    {
      type: "input",
      name: "description",
      message: "Enter task description:",
      validate: (val) => (val.trim() !== "" ? true : "Task cannot be empty!"),
    },
  ]);

  const tasks = getTasks();
  tasks.push({
    id: Date.now(),
    task: description,
    done: false,
    createdAt: new Date().toLocaleString(),
  });
  saveTasks(tasks);
  console.log(chalk.green("\n✔ Task added successfully!"));
}

async function toggleTask() {
  const tasks = getTasks();
  if (tasks.length === 0) {
    console.log(chalk.red("\nNo tasks to toggle."));
    return;
  }

  const { targetIndex } = await inquirer.prompt([
    {
      type: "list",
      name: "targetIndex",
      message: "Select a task to toggle status:",
      choices: tasks.map((t, i) => ({
        name: `${t.done ? "✔" : "○"} ${t.task}`,
        value: i,
      })),
    },
  ]);

  tasks[targetIndex].done = !tasks[targetIndex].done;
  saveTasks(tasks);
  console.log(chalk.green(`\n✔ Task status updated to: ${tasks[targetIndex].done ? "Done" : "Pending"}`));
}

async function deleteTask() {
  const tasks = getTasks();
  if (tasks.length === 0) {
    console.log(chalk.red("\nNo tasks to delete."));
    return;
  }

  const { targetIndex } = await inquirer.prompt([
    {
      type: "list",
      name: "targetIndex",
      message: "Select a task to DELETE:",
      choices: [
        ...tasks.map((t, i) => ({
          name: t.task,
          value: i,
        })),
        new inquirer.Separator(),
        { name: "Cancel", value: -1 },
      ],
    },
  ]);

  if (targetIndex === -1) return;

  const deletedTask = tasks.splice(targetIndex, 1);
  saveTasks(tasks);
  console.log(chalk.red(`\n✔ Task deleted: "${deletedTask[0].task}"`));
}

main().catch((err) => {
  console.error(chalk.red("An error occurred:"), err);
});
