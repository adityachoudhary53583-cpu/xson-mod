const menuItems = document.querySelectorAll(".menu-item");
const pageSections = document.querySelectorAll(".page-section");

const pageTitles = {
    overview: "Dashboard",
    features: "Features Configuration",
    servers: "Available Servers",
    account: "My Account"
};

// CHANGE DASHBOARD PAGE
menuItems.forEach(item => {
    item.addEventListener("click", () => {
        const page = item.dataset.page;

        menuItems.forEach(button => {
            button.classList.remove("active");
        });

        pageSections.forEach(section => {
            section.classList.remove("active");
        });

        item.classList.add("active");

        const selectedPage = document.getElementById(page);

        if (selectedPage) {
            selectedPage.classList.add("active");
        }

        document.getElementById("pageTitle").textContent =
            pageTitles[page] || "Dashboard";

        document.getElementById("sidebar").classList.remove("open");
    });
});

// MOBILE SIDEBAR
document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
});

// API REQUEST
async function apiRequest(url) {
    const response = await fetch(url, {
        credentials: "same-origin"
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Request failed");
    }

    return result;
}

// LOAD USER DATA
async function loadDashboard() {
    try {
        const [profileData, dashboardData, configData] =
            await Promise.all([
                apiRequest("/api/user/profile"),
                apiRequest("/api/user/dashboard"),
                apiRequest("/api/config")
            ]);

        const profile = profileData.profile;

        document.getElementById("sideUsername").textContent =
            profile.username;

        document.getElementById("welcomeUsername").textContent =
            profile.username;

        document.getElementById("accountUsername").textContent =
            profile.username;

        document.getElementById("accountId").textContent =
            profile.id;

        document.getElementById("accountStatus").textContent =
            dashboardData.accountStatus;

        document.getElementById("profileStatus").textContent =
            dashboardData.accountStatus;

        const keys = dashboardData.keys || [];

        const activeKeys = keys.filter(key =>
            !key.revoked &&
            (!key.expiresAt || new Date(key.expiresAt) > new Date())
        );

        document.getElementById("keyCount").textContent =
            keys.length;

        document.getElementById("activeKeyCount").textContent =
            activeKeys.length;

        // FEATURES
        const features = configData.config.features;

        document.getElementById("espStatus").textContent =
            features.esp ? "Enabled" : "Disabled";

        document.getElementById("combatStatus").textContent =
            features.combat ? "Enabled" : "Disabled";

        document.getElementById("toolsStatus").textContent =
            features.tools ? "Enabled" : "Disabled";

        document.getElementById("skinStatus").textContent =
            features.skin ? "Enabled" : "Disabled";

        // SERVERS
        const serverList = document.getElementById("serverList");

        serverList.replaceChildren();

        configData.config.servers.forEach(server => {
            const item = document.createElement("div");
            item.className = "server-item";

            const details = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = server.name;

            const region = document.createElement("small");
            region.textContent = server.region;

            details.append(name, region);

            const status = document.createElement("span");
            status.className = "server-status";
            status.textContent = server.enabled ? "ONLINE" : "OFFLINE";

            item.append(details, status);
            serverList.appendChild(item);
        });

        // ACCESS KEY DETAILS
        const keyList = document.getElementById("accessKeyList");

        keyList.replaceChildren();

        if (keys.length === 0) {
            keyList.textContent = "No access keys found.";
        } else {
            keys.forEach(key => {
                const item = document.createElement("div");
                item.className = "key-item";

                const status = key.revoked
                    ? "Revoked"
                    : key.expiresAt && new Date(key.expiresAt) <= new Date()
                        ? "Expired"
                        : "Active";

                item.textContent =
                    "Status: " + status +
                    " | Expiry: " +
                    (key.expiresAt
                        ? new Date(key.expiresAt).toLocaleDateString()
                        : "No expiry");

                keyList.appendChild(item);
            });
        }

    } catch (error) {
        console.error(error);

        if (
            error.message.toLowerCase().includes("login") ||
            error.message.toLowerCase().includes("session")
        ) {
            window.location.href = "/";
            return;
        }

        alert("Unable to load dashboard: " + error.message);
    }
}

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", async () => {
    try {
        const response = await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Logout failed");
        }

        window.location.href = "/";

    } catch (error) {
        alert(error.message);
    }
});

// START
loadDashboard();