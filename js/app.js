// 1. Mobile navigation
const menuButton = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

function closeMenu() {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
}

menuButton.addEventListener("click", function () {
    if (navigation.classList.contains("open")) {
        closeMenu();
    } else {
        navigation.classList.add("open");
        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Close navigation");
    }
});

document.addEventListener("click", function (event) {
    if (!menuButton.contains(event.target) && !navigation.contains(event.target)) {
        closeMenu();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
        closeMenu();
        menuButton.focus();
    }
});

window.addEventListener("resize", function () {
    if (window.innerWidth > 700) {
        closeMenu();
    }
});

// 2. Dark and light mode
const themeButton = document.getElementById("theme-toggle");

function updateThemeButton() {
    const isDark = document.documentElement.dataset.theme === "dark";
    themeButton.textContent = isDark ? "Light mode" : "Dark mode";
    themeButton.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
}

updateThemeButton();

themeButton.addEventListener("click", function () {
    const currentTheme = document.documentElement.dataset.theme;
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = newTheme;
    updateThemeButton();

    try {
        localStorage.setItem("vantix-theme", newTheme);
    } catch (error) {
        // Switching still works if browser storage is disabled.
        console.log("Theme could not be saved.");
    }
});

// 3. Footer and back-to-top button
document.getElementById("current-year").textContent = new Date().getFullYear();
const backTop = document.getElementById("back-top");

function updateBackTop() {
    backTop.hidden = window.scrollY < 250;
}

window.addEventListener("scroll", updateBackTop);
updateBackTop();

backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "auto" });
});

// 4. Project cards, loaded from JSON
const featuredContainer = document.getElementById("featured-projects");
const projectContainer = document.getElementById("project-list");

function createProjectCard(project) {
    const card = document.createElement("article");
    card.className = "project-card";

    // Display the project cover image from items.json.
    if (project.image) {
        const image = document.createElement("img");
        image.className = "project-image";
        image.src = project.image;
        image.alt = project.imageAlt || project.name + " project cover";
        image.loading = "lazy";
        card.appendChild(image);
    }

    const body = document.createElement("div");
    body.className = "project-body";

    const category = document.createElement("p");
    category.className = "project-category";
    category.textContent = project.category;

    const title = document.createElement("h3");
    title.textContent = project.name;

    const description = document.createElement("p");
    description.className = "project-description";
    description.textContent = project.description;

    const tags = document.createElement("ul");
    tags.className = "tags";

    project.technologies.forEach(function (technology) {
        const tag = document.createElement("li");
        tag.textContent = technology;
        tags.appendChild(tag);
    });

    body.append(category, title, description, tags);

    // A project link appears when its URL is provided in items.json.
    if (project.url) {
        const link = document.createElement("a");
        link.className = "project-link";
        link.href = project.url;
        link.textContent = "View project →";
        link.setAttribute("aria-label", "View " + project.name);
        body.appendChild(link);
    }

    card.appendChild(body);
    return card;
}

function renderProjects(container, projects) {
    container.innerHTML = "";

    if (projects.length === 0) {
        const message = document.createElement("p");
        message.className = "message";
        message.textContent = "No projects found. Try a different search or category.";
        container.appendChild(message);
        return;
    }

    projects.forEach(function (project) {
        container.appendChild(createProjectCard(project));
    });
}

async function loadProjects() {
    try {
        const response = await fetch("data/items.json");
        if (!response.ok) {
            throw new Error("Could not load project data.");
        }

        const projects = await response.json();

        if (featuredContainer) {
            const featured = projects.filter(function (project) {
                return project.featured;
            });
            renderProjects(featuredContainer, featured);
        }

        if (projectContainer) {
            setupGallery(projects);
        }
    } catch (error) {
        const container = featuredContainer || projectContainer;
        container.innerHTML = "";
        const message = document.createElement("p");
        message.className = "message";
        message.textContent = "Projects could not be loaded. Open this website using a local server (see README.md).";
        container.appendChild(message);
    }
}

// 5. Search and category filtering
function setupGallery(projects) {
    const search = document.getElementById("project-search");
    const categorySelect = document.getElementById("category-filter");
    const count = document.getElementById("project-count");

    // Find each unique category from the JSON data.
    const categories = [];
    projects.forEach(function (project) {
        if (!categories.includes(project.category)) {
            categories.push(project.category);
        }
    });

    categories.sort().forEach(function (category) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });

    function filterProjects() {
        const query = search.value.trim().toLowerCase();
        const chosenCategory = categorySelect.value;

        const results = projects.filter(function (project) {
            const matchesName = project.name.toLowerCase().includes(query);
            const matchesCategory = chosenCategory === "all" || project.category === chosenCategory;
            return matchesName && matchesCategory;
        });

        renderProjects(projectContainer, results);
        count.textContent = results.length + (results.length === 1 ? " project" : " projects");
    }

    search.addEventListener("input", filterProjects);
    categorySelect.addEventListener("change", filterProjects);
    filterProjects();
}

if (featuredContainer || projectContainer) {
    loadProjects();
}

// 6. Contact form validation
const form = document.getElementById("contact-form");

if (form) {
    const fullName = document.getElementById("full-name");
    const email = document.getElementById("email");
    const subject = document.getElementById("subject");
    const message = document.getElementById("message");
    const feedback = document.getElementById("form-feedback");

    function showError(field, errorId, messageText) {
        document.getElementById(errorId).textContent = messageText;
        if (messageText) {
            field.setAttribute("aria-invalid", "true");
        } else {
            field.removeAttribute("aria-invalid");
        }
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        feedback.hidden = true;

        let nameError = "";
        let emailError = "";
        let subjectError = "";
        let messageError = "";

        if (fullName.value.trim() === "") {
            nameError = "Please enter your full name.";
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email.value.trim() === "") {
            emailError = "Please enter your email address.";
        } else if (!emailPattern.test(email.value.trim()) || email.validity.typeMismatch) {
            emailError = "Please enter a valid email address.";
        }

        if (subject.value.trim() === "") {
            subjectError = "Please enter a subject.";
        }

        if (message.value.trim() === "") {
            messageError = "Please write a message.";
        }

        showError(fullName, "name-error", nameError);
        showError(email, "email-error", emailError);
        showError(subject, "subject-error", subjectError);
        showError(message, "message-error", messageError);

        if (nameError || emailError || subjectError || messageError) {
            const firstInvalidField = form.querySelector('[aria-invalid="true"]');
            firstInvalidField.focus();
            return;
        }

        form.reset();
        feedback.textContent = "Thanks! Your form passed validation successfully. This demo does not send emails.";
        feedback.hidden = false;
    });

    // Remove a field's old error when the visitor starts editing it.
    form.querySelectorAll("input, textarea").forEach(function (field) {
        field.addEventListener("input", function () {
            showError(field, field.getAttribute("aria-describedby"), "");
            feedback.hidden = true;
        });
    });
}

// 7. Editable social link placeholders
document.querySelectorAll("[data-placeholder-link]").forEach(function (link) {
    link.addEventListener("click", function (event) {
        if (link.getAttribute("href") === "#") {
            event.preventDefault();
            document.getElementById("link-message").textContent =
                link.textContent + " link has not been added yet.";
        }
    });
});
