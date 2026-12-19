const adminLoginForm = document.getElementById("adminLoginForm");
const loginMessage = document.getElementById("loginMessage");

adminLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;

    const button = adminLoginForm.querySelector("button");

    button.disabled = true;
    button.textContent = "PLEASE WAIT...";
    loginMessage.textContent = "";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                password
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Admin login failed");
        }

        if (data.user?.role !== "admin") {
            await fetch("/api/auth/logout", {
                method: "POST"
            });

            throw new Error("Admin access only");
        }

        loginMessage.textContent = "Login successful!";

        window.location.href = "/admin.html";

    } catch (error) {
        loginMessage.textContent = error.message;
        button.disabled = false;
        button.textContent = "ADMIN LOGIN";
    }
});