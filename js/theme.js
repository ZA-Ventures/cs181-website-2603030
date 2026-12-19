// Read the saved theme before the page is displayed.
try {
    const savedTheme = localStorage.getItem("vantix-theme");
    document.documentElement.dataset.theme = savedTheme === "light" ? "light" : "dark";
} catch (error) {
    document.documentElement.dataset.theme = "dark";
}
