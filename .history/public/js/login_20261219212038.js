const userTab = document.getElementById("userTab");
const adminTab = document.getElementById("adminTab");

const userForm = document.getElementById("userLoginForm");
const adminForm = document.getElementById("adminLoginForm");

const message = document.getElementById("loginMessage");

function showMessage(text, type = "error") {
    message.textContent = text;
    message.className = type;
}

function switchTab(type) {
    const isUser = type === "user";

    userForm.hidden = !isUser;
    adminForm.hidden = isUser;

    userTab.classList.toggle("active", isUser);
    adminTab.classList.toggle("active", !isUser);

    message.textContent = "";
    message.className = "";
}

userTab.addEventListener("click", () => {
    switchTab("user");
});

adminTab.addEventListener("click", () => {
    switchTab("admin");
});

async function login(data, button) {
    button.disabled = true;
    showMessage("Please wait...");

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Login failed");
        }

        showMessage("Login successful!", "success");

        if (result.role === "admin") {
            window.location.href = "/admin.html";
        } else {
            window.location.href = "/app.html";
        }

    } catch (error) {
        showMessage(error.message || "Something went wrong");
        button.disabled = false;
    }
}

userForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const accessKey = document.getElementById("accessKey").value.trim();
    const button = userForm.querySelector("button[type='submit']");

    if (!accessKey) {
        showMessage("Please enter your access key");
        return;
    }

    login({ accessKey }, button);
});

adminForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;
    const button = adminForm.querySelector("button[type='submit']");

    if (!username || !password) {
        showMessage("Please enter username and password");
        return;
    }

    login({ username, password }, button);
});