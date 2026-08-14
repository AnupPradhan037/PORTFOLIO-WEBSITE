"use strict";

/*
|--------------------------------------------------------------------------
| Portfolio JavaScript
|--------------------------------------------------------------------------
| Features:
| 1. Smooth scrolling
| 2. Dark mode
| 3. Scroll animations
| 4. Contact form handling
| 5. Optional backend project loading
| 6. Dynamic copyright year
|--------------------------------------------------------------------------
*/


/* =========================================================
   SMOOTH SCROLLING
   ========================================================= */

const navigationLinks = document.querySelectorAll('nav a, .footer-links a');

navigationLinks.forEach((link) => {

    link.addEventListener("click", (event) => {

        const targetId = link.getAttribute("href");

        // Ignore invalid links
        if (!targetId || !targetId.startsWith("#")) {
            return;
        }

        const targetElement = document.querySelector(targetId);

        if (!targetElement) {
            return;
        }

        event.preventDefault();

        const header = document.querySelector("header");
        const headerHeight = header ? header.offsetHeight : 0;

        const targetPosition =
            targetElement.getBoundingClientRect().top +
            window.scrollY -
            headerHeight;

        window.scrollTo({
            top: targetPosition,
            behavior: "smooth"
        });

    });

});


/* =========================================================
   DARK MODE
   ========================================================= */

const darkModeToggle = document.getElementById("darkModeToggle");

const prefersDarkScheme =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

const savedTheme = localStorage.getItem("darkMode");


function enableDarkMode() {

    document.body.classList.add("dark-mode");

    if (darkModeToggle) {
        darkModeToggle.setAttribute(
            "aria-label",
            "Switch to light mode"
        );
    }

}


function disableDarkMode() {

    document.body.classList.remove("dark-mode");

    if (darkModeToggle) {
        darkModeToggle.setAttribute(
            "aria-label",
            "Switch to dark mode"
        );
    }

}


// Load saved theme
if (savedTheme === "enabled") {

    enableDarkMode();

} else if (savedTheme === "disabled") {

    disableDarkMode();

} else if (prefersDarkScheme) {

    enableDarkMode();

}


// Toggle theme
if (darkModeToggle) {

    darkModeToggle.addEventListener("click", () => {

        const isDark =
            document.body.classList.toggle("dark-mode");

        localStorage.setItem(
            "darkMode",
            isDark ? "enabled" : "disabled"
        );

        darkModeToggle.setAttribute(
            "aria-label",
            isDark
                ? "Switch to light mode"
                : "Switch to dark mode"
        );

    });

}


/* =========================================================
   SCROLL ANIMATION
   ========================================================= */

const sections = document.querySelectorAll("section");


function animateOnScroll() {

    const windowHeight = window.innerHeight;

    sections.forEach((section) => {

        const sectionTop =
            section.getBoundingClientRect().top;

        const visibleOffset = 120;

        if (sectionTop < windowHeight - visibleOffset) {

            section.classList.add("section-visible");

        }

    });

}


// Initial animation state
sections.forEach((section) => {

    section.classList.add("section-hidden");

});


window.addEventListener("load", animateOnScroll);

window.addEventListener(
    "scroll",
    animateOnScroll,
    { passive: true }
);


/* =========================================================
   CONTACT FORM
   ========================================================= */

const contactForm =
    document.getElementById("contactForm");


if (contactForm) {

    contactForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            const submitButton =
                contactForm.querySelector(
                    ".submit-btn"
                );

            const name =
                document.getElementById("name").value.trim();

            const email =
                document.getElementById("email").value.trim();

            const message =
                document.getElementById("message").value.trim();


            // Basic validation
            if (!name || !email || !message) {

                alert("Please fill in all fields.");

                return;

            }


            // Check email format
            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {

                alert("Please enter a valid email address.");

                return;

            }


            // Disable button while submitting
            if (submitButton) {

                submitButton.disabled = true;

                submitButton.innerHTML = `
                    <span>Sending...</span>
                    <i class="fas fa-spinner fa-spin"></i>
                `;

            }


            const formData = {
                name: name,
                email: email,
                message: message
            };


            try {

                /*
                 * Backend endpoint.
                 *
                 * If you do not have a backend yet, set:
                 * USE_BACKEND = false
                 *
                 * Then the form will use mailto instead.
                 */

                const USE_BACKEND = false;

                if (USE_BACKEND) {

                    const response = await fetch(
                        "http://localhost:5000/api/contact",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type": "application/json"
                            },

                            body: JSON.stringify(formData)
                        }
                    );


                    if (!response.ok) {

                        throw new Error(
                            "Failed to send message."
                        );

                    }


                    alert(
                        "Message sent successfully! Thank you."
                    );

                    contactForm.reset();

                } else {

                    /*
                     * No backend:
                     * Open the user's email client.
                     */

                    const recipient =
                        "anuppradhan9292@gmail.com";

                    const subject =
                        encodeURIComponent(
                            `Portfolio Contact from ${name}`
                        );

                    const body =
                        encodeURIComponent(
                            `Name: ${name}\n\n` +
                            `Email: ${email}\n\n` +
                            `Message:\n${message}`
                        );

                    window.location.href =
                        `mailto:${recipient}?subject=${subject}&body=${body}`;

                }

            } catch (error) {

                console.error(
                    "Contact form error:",
                    error
                );

                alert(
                    "Unable to send your message. Please try again later."
                );

            } finally {

                // Re-enable button
                if (submitButton) {

                    submitButton.disabled = false;

                    submitButton.innerHTML = `
                        <span>Send Message</span>
                        <i class="fas fa-paper-plane"></i>
                    `;

                }

            }

        }
    );

}


/* =========================================================
   LOAD PROJECTS FROM BACKEND
   ========================================================= */

/*
 * Keep this false if your projects are written directly
 * inside index.html.
 *
 * Change to true only when your backend is running.
 */

const LOAD_PROJECTS_FROM_BACKEND = false;


async function loadProjects() {

    if (!LOAD_PROJECTS_FROM_BACKEND) {
        return;
    }


    const projectsGrid =
        document.getElementById("projectsGrid");

    if (!projectsGrid) {
        return;
    }


    try {

        const response =
            await fetch(
                "http://localhost:5000/api/projects"
            );


        if (!response.ok) {

            throw new Error(
                "Unable to fetch projects."
            );

        }


        const projects =
            await response.json();


        if (!Array.isArray(projects)) {

            throw new Error(
                "Invalid projects data."
            );

        }


        projectsGrid.innerHTML = "";


        projects.forEach((project) => {

            const card =
                document.createElement("article");

            card.className = "project-card";


            const tags =
                Array.isArray(project.tags)
                    ? project.tags
                    : [];


            card.innerHTML = `

                <div class="project-image">

                    <img
                        src="${escapeHTML(project.imageUrl || "")}"
                        alt="${escapeHTML(project.title || "Project")}"
                        loading="lazy"
                    >

                </div>


                <div class="project-content">

                    <h3>
                        ${escapeHTML(project.title || "Untitled Project")}
                    </h3>

                    <p>
                        ${escapeHTML(project.description || "")}
                    </p>


                    <div class="project-tags">

                        ${tags.map((tag) => `
                            <span class="project-tag">
                                ${escapeHTML(tag)}
                            </span>
                        `).join("")}

                    </div>


                    <div class="project-links">

                        <a
                            href="${escapeHTML(project.liveLink || "#")}"
                            class="project-link primary"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            View Project
                        </a>

                        <a
                            href="${escapeHTML(project.githubLink || "#")}"
                            class="project-link secondary"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Code
                        </a>

                    </div>

                </div>
            `;


            projectsGrid.appendChild(card);

        });

    } catch (error) {

        console.error(
            "Failed to load projects:",
            error
        );

        /*
         * The static projects already present in HTML
         * remain available if the backend fails.
         */

    }

}


/* =========================================================
   HTML ESCAPING
   ========================================================= */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =========================================================
   CURRENT YEAR
   ========================================================= */

const currentYear =
    document.getElementById("currentYear");


if (currentYear) {

    currentYear.textContent =
        new Date().getFullYear();

}


/* =========================================================
   INITIALIZE
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadProjects();

    }
);