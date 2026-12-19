const adminMenuItems = document.querySelectorAll(".admin-menu-item");
const adminPages = document.querySelectorAll(".admin-page");

const adminTitles = {
    adminOverview: "Dashboard",
    usersPage: "Users Management",
    keysPage: "Access Key Management",
    settingsPage: "Website Configuration"
};

// PAGE NAVIGATION
adminMenuItems.forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;

        adminMenuItems.forEach(item =>
            item.classList.remove("active")
        );

        adminPages.forEach(section =>
            section.classList.remove("active")
        );

        button.classList.add("active");

        const selected = document.getElementById(page);

        if (selected) {
            selected.classList.add("active");
        }

        document.querySelector(".admin-topbar h2").textContent =
            adminTitles[page] || "Admin Panel";

        document.getElementById("adminSidebar").classList.remove("open");

        if (page === "usersPage") loadUsers();
        if (page === "keysPage") loadUsers();
        if (page === "settingsPage") loadConfig();
    });
});

// MOBILE MENU
document.getElementById("adminMenuToggle").addEventListener("click", () => {
    document.getElementById("adminSidebar").classList.toggle("open");
});

// API HELPER
async function adminAPI(url, options = {}) {
    const response = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const result = await response.json();

    if (response.status === 401 || response.status === 403) {
        window.location.href = "/";
        throw new Error("Admin authentication required");
    }

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Request failed");
    }

    return result;
}

// LOAD DASHBOARD
async function loadAdminDashboard() {
    try {
        const data = await adminAPI("/api/admin/dashboard");

        document.getElementById("totalUsers").textContent =
            data.stats.totalUsers;

        document.getElementById("totalKeys").textContent =
            data.stats.totalKeys;

        document.getElementById("activeKeys").textContent =
            data.stats.activeKeys;

    } catch (error) {
        console.error(error);
    }
}

// SHOW MESSAGE
function showAdminMessage(elementId, message, error = false) {
    const element = document.getElementById(elementId);

    element.textContent = message;
    element.classList.toggle("error", error);
}

// CREATE USER
document.getElementById("createUserForm").addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        const username =
            document.getElementById("newUsername").value.trim();

        try {
            const result = await adminAPI("/api/admin/users", {
                method: "POST",
                body: JSON.stringify({ username })
            });

            showAdminMessage("userMessage", result.message);

            document.getElementById("createUserForm").reset();

            await loadUsers();
            await loadAdminDashboard();

        } catch (error) {
            showAdminMessage("userMessage", error.message, true);
        }
    }
);

// LOAD USERS
async function loadUsers() {
    try {
        const result = await adminAPI("/api/admin/users");

        const tableContainer = document.getElementById("usersTable");
        const select = document.getElementById("keyUserId");

        tableContainer.replaceChildren();

        select.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Select User";
        select.appendChild(defaultOption);

        const wrapper = document.createElement("div");
        wrapper.className = "admin-table-wrapper";

        const table = document.createElement("table");
        table.className = "admin-table";

        const head = document.createElement("thead");
        const headerRow = document.createElement("tr");

        ["Username", "Status", "Action"].forEach(label => {
            const th = document.createElement("th");
            th.textContent = label;
            headerRow.appendChild(th);
        });

        head.appendChild(headerRow);
        table.appendChild(head);

        const body = document.createElement("tbody");

        result.users.forEach(user => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = user.username;

            const statusCell = document.createElement("td");
            statusCell.textContent =
                user.disabled ? "Disabled" : "Active";

            const actionCell = document.createElement("td");

            const actionButton = document.createElement("button");
            actionButton.className = "admin-action-btn";
            actionButton.textContent =
                user.disabled ? "Enable" : "Disable";

            actionButton.addEventListener("click", async () => {
                try {
                    await adminAPI(
                        "/api/admin/users/" +
                        encodeURIComponent(user.id) +
                        "/status",
                        {
                            method: "POST",
                            body: JSON.stringify({
                                disabled: !user.disabled
                            })
                        }
                    );

                    await loadUsers();
                    await loadAdminDashboard();

                } catch (error) {
                    alert(error.message);
                }
            });

            actionCell.appendChild(actionButton);

            row.append(nameCell, statusCell, actionCell);
            body.appendChild(row);

            if (!user.disabled) {
                const option = document.createElement("option");
                option.value = user.id;
                option.textContent = user.username;
                select.appendChild(option);
            }
        });

        table.appendChild(body);
        wrapper.appendChild(table);
        tableContainer.appendChild(wrapper);

        if (result.users.length === 0) {
            tableContainer.textContent = "No users created yet.";
        }

    } catch (error) {
        console.error(error);
        document.getElementById("usersTable").textContent =
            "Unable to load users.";
    }
}

// GENERATE ACCESS KEY
document.getElementById("createKeyForm").addEventListener(
    "submit",
    async event => {
        event.preventDefault();

        const userId = document.getElementById("keyUserId").value;
        const days = Number(document.getElementById("keyDays").value);

        try {
            const result = await adminAPI("/api/admin/keys", {
                method: "POST",
                body: JSON.stringify({ userId, days })
            });

            document.getElementById("generatedKey").textContent =
                result.accessKey;

            document.getElementById("generatedKeyBox").hidden = false;

            showAdminMessage("keyMessage", result.message);

            await loadAdminDashboard();

        } catch (error) {
            showAdminMessage("keyMessage", error.message, true);
        }
    }
);

// COPY ACCESS KEY
document.getElementById("copyKeyBtn").addEventListener("click", async () => {
    const key = document.getElementById("generatedKey").textContent;

    try {
        await navigator.clipboard.writeText(key);
        showAdminMessage("keyMessage", "Access key copied successfully!");
    } catch {
        showAdminMessage(
            "keyMessage",
            "Copy failed. Select and copy the key manually.",
            true
        );
    }
});

// LOAD CONFIGURATION
async function loadConfig() {
    try {
        const result = await adminAPI("/api/config");
        const container = document.getElementById("adminConfigList");

        container.replaceChildren();

        Object.entries(result.config.features).forEach(([name, enabled]) => {
            const row = document.createElement("div");
            row.className = "config-row";

            const label = document.createElement("span");
            label.textContent = name.toUpperCase();

            const status = document.createElement("strong");
            status.textContent = enabled ? "ENABLED" : "DISABLED";
            status.className = enabled
                ? "config-enabled"
                : "config-disabled";

            row.append(label, status);
            container.appendChild(row);
        });

    } catch (error) {
        document.getElementById("adminConfigList").textContent =
            "Unable to load configuration.";
    }
}

// ADMIN LOGOUT
document.getElementById("adminLogoutBtn").addEventListener("click", async () => {
    try {
        await adminAPI("/api/auth/logout", {
            method: "POST"
        });

        window.location.href = "/";

    } catch (error) {
        alert(error.message);
    }
});

// INITIALIZE
async function initializeAdmin() {
    try {
        const status = await adminAPI("/api/auth/status");

        if (!status.loggedIn || status.user?.role !== "admin") {
            window.location.href = "/";
            return;
        }

        await Promise.all([
            loadAdminDashboard(),
            loadUsers(),
            loadConfig()
        ]);

    } catch (error) {
        console.error(error);
    }
}

initializeAdmin();