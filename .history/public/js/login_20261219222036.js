const userLoginForm = document.getElementById("userLoginForm");
const loginMessage = document.getElementById("loginMessage");

userLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const accessKey = document.getElementById("accessKey").value.trim();
    const button = userLoginForm.querySelector("button");

    button.disabled = true;
    button.textContent = "PLEASE WAIT...";
    loginMessage.textContent = "";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ accessKey })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Login failed");
        }

        if (data.user?.role === "admin") {
            throw new Error("Please use the admin login page");
        }

        loginMessage.textContent = "Login successful!";

        window.location.href = "/app.html";

    } catch (error) {
        loginMessage.textContent = error.message;
        button.disabled = false;
        button.textContent = "LOGIN TO DASHBOARD";
    }
});