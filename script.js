// ======================================
// TASKFLOW PRO
// Professional Version
// ======================================

// ---------- STORAGE ----------

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editingTaskId = null;

// ---------- ELEMENTS ----------

const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const categoryInput = document.getElementById("category");
const deadlineInput = document.getElementById("deadline");
const noteInput = document.getElementById("note");

const addTaskBtn = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const overdueTasks = document.getElementById("overdueTasks");

const progressFill = document.getElementById("progressFill");
const progressPercent = document.getElementById("progressPercent");

const searchInput = document.getElementById("searchTask");
const sortSelect = document.getElementById("sortTasks");

const themeToggle = document.getElementById("themeToggle");

// ======================================
// SAVE
// ======================================

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ======================================
// UNIQUE ID
// ======================================

function generateId() {
    return Date.now() + Math.floor(Math.random() * 10000);
}

// ======================================
// FORMAT DATE
// ======================================

function formatDate(date) {

    if (!date) return "No Deadline";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

}

// ======================================
// OVERDUE CHECK
// ======================================

function isOverdue(task) {

    if (task.completed) return false;

    if (!task.deadline) return false;

    return new Date(task.deadline) < new Date();

}

// ======================================
// FIND TASK
// ======================================

function getTask(id){

    return tasks.find(task=>task.id===id);

}

// ======================================
// RESET FORM
// ======================================

function resetForm(){

    taskInput.value="";
    priorityInput.value="Medium";
    categoryInput.value="General";
    deadlineInput.value="";
    noteInput.value="";

    editingTaskId=null;

    addTaskBtn.textContent="+ Add Task";

}

// ======================================
// UPDATE DASHBOARD
// ======================================

function updateDashboard(){

    const total=tasks.length;

    const completed=tasks.filter(t=>t.completed).length;

    const pending=total-completed;

    const overdue=tasks.filter(isOverdue).length;

    totalTasks.textContent=total;
    completedTasks.textContent=completed;
    pendingTasks.textContent=pending;
    overdueTasks.textContent=overdue;

    const progress=total===0?0:
    Math.round((completed/total)*100);

    progressFill.style.width=progress+"%";

    progressPercent.textContent=progress+"%";

}

// ======================================
// EMPTY STATE
// ======================================

function updateEmptyState(){

    if(tasks.length===0){

        emptyState.style.display="flex";

        taskList.style.display="none";

    }

    else{

        emptyState.style.display="none";

        taskList.style.display="grid";

    }

}
// ======================================
// RENDER TASKS
// ======================================

function renderTasks(taskArray = tasks) {

    taskList.innerHTML = "";

    if (taskArray.length === 0) {
        updateEmptyState();
        updateDashboard();
        saveTasks();
        return;
    }

    emptyState.style.display = "none";
    taskList.style.display = "grid";

    taskArray.forEach(task => {

        const priorityClass = task.priority.toLowerCase();

        const card = document.createElement("div");

        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed-task");
        }

        card.innerHTML = `

        <div class="task-left">

            <input
                type="checkbox"
                class="task-checkbox"
                ${task.completed ? "checked" : ""}
                onchange="toggleComplete(${task.id})">

            <div class="task-content">

                <h3>${task.title}</h3>

                <p>${task.note || "No Notes"}</p>

                <div class="task-meta">

                    <span class="badge ${priorityClass}">
                        ${task.priority}
                    </span>

                    <span class="badge category">
                        ${task.category}
                    </span>

                    <span class="badge deadline">
                        ${formatDate(task.deadline)}
                    </span>

                    ${
                        isOverdue(task)
                        ?
                        `<span class="badge high">
                            Overdue
                        </span>`
                        :
                        ""
                    }

                </div>

            </div>

        </div>

      <div class="task-actions">

<button
class="complete-btn"
onclick="toggleComplete(${task.id})">

${task.completed ? "↩ Undo" : "✅ Complete"}

</button>

<button
class="edit-btn"
onclick="editTask(${task.id})">

<i class="fa-solid fa-pen"></i>

</button>

<button
class="delete-btn"
onclick="deleteTask(${task.id})">

<i class="fa-solid fa-trash"></i>

</button>

</div>

        `;

        taskList.appendChild(card);

    });

    updateDashboard();
updateEmptyState();

    saveTasks();

}
// ======================================
// ADD / UPDATE TASK
// ======================================

addTaskBtn.addEventListener("click", saveTask);

taskInput.addEventListener("keypress", function(e){

    if(e.key==="Enter"){
        saveTask();
    }

});

function saveTask(){

    const title = taskInput.value.trim();

    if(title===""){

        alert("Please enter a task.");

        return;

    }

    const taskData={

        title:title,

        priority:priorityInput.value,

        category:categoryInput.value,

        deadline:deadlineInput.value,

        note:noteInput.value,

    };

    // ------------------------
    // NEW TASK
    // ------------------------

    if(editingTaskId===null){

        taskData.id=generateId();

        taskData.completed=false;

        taskData.created=new Date().toISOString();

        tasks.unshift(taskData);
        showToast("✅ Task Added","#16a34a");

    }

    // ------------------------
    // UPDATE TASK
    // ------------------------

    else{

        const index=getTaskIndex(editingTaskId);

        if(index!==-1){

            taskData.id=tasks[index].id;

            taskData.completed=tasks[index].completed;

            taskData.created=tasks[index].created;

            tasks[index]=taskData;
            showToast("✏️ Task Updated","#2563eb");

        }

        editingTaskId=null;

        addTaskBtn.textContent="+ Add Task";

    }

    resetForm();

    renderTasks();

}
// ======================================
// SEARCH TASKS
// ======================================

searchInput.addEventListener("input", applyFilters);

// ======================================
// SORT TASKS
// ======================================

sortSelect.addEventListener("change", applyFilters);

// ======================================
// SIDEBAR FILTER
// ======================================

let currentFilter = "all";

document.querySelectorAll(".menu li").forEach(item => {

    item.addEventListener("click", function () {

        document.querySelectorAll(".menu li")
            .forEach(menu => menu.classList.remove("active"));

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        applyFilters();

    });

});

// ======================================
// APPLY SEARCH + FILTER + SORT
// ======================================

function applyFilters() {

    let filtered = [...tasks];

    // --------------------
    // SEARCH
    // --------------------

    const keyword = searchInput.value.trim().toLowerCase();

    if (keyword !== "") {

        filtered = filtered.filter(task =>

            task.title.toLowerCase().includes(keyword) ||

            task.note.toLowerCase().includes(keyword) ||

            task.category.toLowerCase().includes(keyword)

        );

    }

    // --------------------
    // SIDEBAR FILTER
    // --------------------

    switch (currentFilter) {

        case "completed":

            filtered = filtered.filter(task => task.completed);

            break;

        case "pending":

            filtered = filtered.filter(task => !task.completed);

            break;

        case "overdue":

            filtered = filtered.filter(task => isOverdue(task));

            break;

        case "today":

            filtered = filtered.filter(task => {

                if (!task.deadline) return false;

                return new Date(task.deadline).toDateString() ===
                    new Date().toDateString();

            });

            break;

    }

    // --------------------
    // SORT
    // --------------------

    switch (sortSelect.value) {

        case "newest":

            filtered.sort((a, b) =>
                new Date(b.created) -
                new Date(a.created));

            break;

        case "oldest":

            filtered.sort((a, b) =>
                new Date(a.created) -
                new Date(b.created));

            break;

        case "priority":

            const order = {

                High: 1,

                Medium: 2,

                Low: 3

            };

            filtered.sort((a, b) =>
                order[a.priority] -
                order[b.priority]);

            break;

        case "deadline":

            filtered.sort((a, b) => {

                if (!a.deadline) return 1;

                if (!b.deadline) return -1;

                return new Date(a.deadline) -
                    new Date(b.deadline);

            });

            break;

    }

    renderTasks(filtered);

}
// ======================================
// THEME
// ======================================

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light") {

    document.body.classList.add("light");

    themeToggle.innerHTML =
        '<i class="fa-solid fa-sun"></i>';

}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("light");

    if (document.body.classList.contains("light")) {

        localStorage.setItem("theme", "light");

        themeToggle.innerHTML =
            '<i class="fa-solid fa-sun"></i>';

    }

    else {

        localStorage.setItem("theme", "dark");

        themeToggle.innerHTML =
            '<i class="fa-solid fa-moon"></i>';

    }

});
// ======================================
// SHORTCUTS
// ======================================

document.addEventListener("keydown", function (e) {

    if (e.ctrlKey && e.key === "Enter") {

        saveTask();

    }

    if (e.key === "Escape") {

        resetForm();

    }

});
// ======================================
// TOAST NOTIFICATION
// ======================================

function showToast(message, color = "#7B61FF") {

    const toast = document.createElement("div");

    toast.className = "toast";

    toast.innerHTML = message;

    toast.style.position = "fixed";
    toast.style.top = "25px";
    toast.style.right = "25px";
    toast.style.padding = "15px 25px";
    toast.style.background = color;
    toast.style.color = "#fff";
    toast.style.borderRadius = "12px";
    toast.style.boxShadow = "0 10px 30px rgba(0,0,0,.25)";
    toast.style.fontWeight = "600";
    toast.style.zIndex = "99999";
    toast.style.opacity = "0";

    document.body.appendChild(toast);

    toast.animate([

        {
            opacity:0,
            transform:"translateX(100px)"
        },

        {
            opacity:1,
            transform:"translateX(0)"
        }

    ],{

        duration:300,
        fill:"forwards"

    });

    setTimeout(()=>{

        toast.animate([

            {
                opacity:1
            },

            {
                opacity:0
            }

        ],{

            duration:300,
            fill:"forwards"

        });

        setTimeout(()=>{

            toast.remove();

        },300);

    },2200);

}
// ======================================
// CELEBRATION
// ======================================

function celebrate(){

    for(let i=0;i<25;i++){

        const emoji=document.createElement("div");

        emoji.innerHTML="🎉";

        emoji.style.position="fixed";

        emoji.style.left=Math.random()*100+"vw";

        emoji.style.top="-40px";

        emoji.style.fontSize=(20+Math.random()*25)+"px";

        emoji.style.zIndex="99999";

        emoji.style.pointerEvents="none";

        document.body.appendChild(emoji);

        emoji.animate([

            {

                transform:"translateY(0) rotate(0deg)"

            },

            {

                transform:`translateY(${window.innerHeight+80}px)
                rotate(${720*Math.random()}deg)`

            }

        ],{

            duration:2500+Math.random()*1200,

            easing:"linear"

        });

        setTimeout(()=>{

            emoji.remove();

        },3500);

    }

}
// ======================================
// GET TASK INDEX
// ======================================

function getTaskIndex(id) {
    return tasks.findIndex(task => task.id === id);
}

// ======================================
// EDIT TASK
// ======================================

function editTask(id) {

    const task = getTask(id);

    if (!task) return;

    editingTaskId = id;

    taskInput.value = task.title;
    priorityInput.value = task.priority;
    categoryInput.value = task.category;
    deadlineInput.value = task.deadline;
    noteInput.value = task.note;

    addTaskBtn.innerHTML = "💾 Update Task";

    taskInput.focus();

    taskInput.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}

// ======================================
// DELETE TASK
// ======================================

function deleteTask(id) {

    if (!confirm("Are you sure you want to delete this task?")) return;

    tasks = tasks.filter(task => task.id !== id);

    renderTasks();

    showToast("🗑 Task Deleted", "#dc2626");

}

// ======================================
// COMPLETE TASK
// ======================================

function toggleComplete(id) {

    const task = getTask(id);

    if (!task) return;

    task.completed = !task.completed;

    renderTasks();

    if (task.completed) {

        celebrate();

        showToast("🎉 Task Completed", "#16a34a");

    } else {

        showToast("📌 Task Marked Pending", "#2563eb");

    }

}
// ======================================
// INITIALIZE APP
// ======================================

applyFilters();