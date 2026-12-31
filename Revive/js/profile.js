/* REVIVE - PROFILE PAGE
   This JavaScript file only controls profile.html. */

// 1. SAMPLE DATA AND BROWSER STORAGE

const examplePosts = [
    { id: "p1", name: "Cuntyy", author: "Sofia", style: "Streetwear", images: ["../images/outfit-1.png"] },
    { id: "p2", name: "Chocolate layers", author: "Emma", style: "Vintage", images: ["../images/outfit-3.jpeg"] },
    { id: "p3", name: "A touch of Athens", author: "Lily", style: "Vintage", images: ["../images/outfit-4.png"] },
    { id: "p4", name: "Pop of colours", author: "Clara", style: "Classic", images: ["../images/outfit-9.JPG"] },
    { id: "p5", name: "Summer in the town", author: "Sofia", style: "Classic", images: ["../images/outfit-5.png"] },
    { id: "p6", name: "Slow sundayy", author: "Emma", style: "Streetwear", images: ["../images/outfit-6.jpeg"] },
    { id: "p7", name: "Baby blue & neutrals", author: "Clara", style: "Classic", images: ["../images/outfit-7.png"] },
    { id: "p8", name: "City essentials", author: "Lily", style: "Casual", images: ["../images/outfit-8.jpeg"] }
];

// localStorage saves information in the browser, even after refreshing.
function loadData(key, defaultValue) {
    const saved = localStorage.getItem("revive-" + key);
    if (saved) {
        return JSON.parse(saved);
    }
    return defaultValue;
}

function saveData(key, value) {
    try {
        localStorage.setItem("revive-" + key, JSON.stringify(value));
        return true;
    } catch (error) {
        showMessage("Browser storage is full or unavailable. Try a smaller image.");
        return false;
    }
}

let favourites = loadData("favourites", []);
let createdOutfits = loadData("created", []);
let calendarEntries = loadData("calendar", []);
let profile = loadData("profile", { name: "My profile", bio: "Rediscovering my style, one outfit at a time.", avatar: "", private: false });

// 2. HELPER FUNCT
// A shortcut for selecting an HTML element by its ID.
function element(id) {
    return document.getElementById(id);
}



function showMessage(message) {
    element("message").textContent = message;
    element("message").style.display = "block";
    setTimeout(function () {
        element("message").style.display = "none";
    }, 3500);
}

function closeDialog(id) {
    element(id).close();
}

// read the uploaded picture so it can show in the profile and be saved in the localStorage
// Resize large photos to save browser storage space
function readPhoto(file, callback) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
        showMessage("Please choose an image file.");
        return;
    }
    const reader = new FileReader();
    reader.onload = function () {
        const image = new Image();
        image.onload = function () {
            const canvas = document.createElement("canvas");
            const scale = Math.min(1, 850 / Math.max(image.width, image.height));
            canvas.width = image.width * scale;
            canvas.height = image.height * scale;
            canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
            callback(canvas.toDataURL("image/jpeg", 0.8));
        };
        image.onerror = function () { showMessage("This image could not be opened."); };
        image.src = reader.result;
    };
    reader.readAsDataURL(file);
}

function photoMarkup(images, description) {
    // One picture for a daily outfit, or a grid for a created outfit.
    if (images.length === 1) {
        return '<img src="' + images[0] + '" alt="' + safe(description) + '">';
    }
    let html = '<div class="mini-outfit">';
    for (let image of images) {
        html += '<img src="' + image + '" alt="' + safe(description) + '">';
    }
    return html + '</div>';
}

function emptyMarkup(message) {
    return '<div class="empty"><p>' + safe(message) + '</p></div>';
}

function allPosts() {
    // Published calendar entries appear at the beginning of the discover feed.
    let posts = [];
    for (let entry of calendarEntries) {
        if (entry.published && !profile.private) {
            posts.push({ id: "entry-" + entry.date, name: entry.name, author: profile.name, style: "Casual", images: entry.images });
        }
    }
    return posts.concat(examplePosts);
}

function findPost(id) {
    return allPosts().find(function (post) { return post.id === id; });
}

function renderCreatedOutfits(target) {
    let html = "";
    for (let outfit of createdOutfits) {
        html += '<article class="outfit-card">' + photoMarkup(outfit.images, outfit.name) +
            '<div class="card-info"><h3>' + safe(outfit.name) 
            + '</h3><button class="text-link" onclick="removeCreated(' + outfit.id + ')">Delete</button></div></article>';
    }
    element(target).innerHTML = html || emptyMarkup("You have not created any outfits yet.");
}

function removeCreated(id) {
    if (confirm("Delete this created outfit?")) {
        createdOutfits = createdOutfits.filter(function (outfit) { return outfit.id !== id; });
        saveData("created", createdOutfits);
        renderProfile();
    }
}
function safe(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

// 3. MY PROFILE

let activeTab = "posts";
let newAvatar = "";

function renderProfile() {

    element("profile-name").textContent = profile.name;
    element("profile-bio").textContent = profile.bio;

    element("profile-avatar").textContent =
        profile.name.charAt(0).toUpperCase();

    if (profile.avatar) {
        element("profile-avatar").innerHTML =
            '<img src="' + profile.avatar + '" alt="Profile photo">';
    }

    // Get the published outfits from the calendar.
    const published = calendarEntries.filter(function (entry) {
        return entry.published;
    });

    // Update the profile statistics.
    element("profile-stats").textContent =
        published.length + " posts · " +
        favourites.length + " saved · " +
        createdOutfits.length + " created";

    element("profile-folder").hidden = activeTab !== "saved";

    let html = "";

    // MY POSTS
    if (activeTab === "posts") {

        element("profile-section-title").textContent = "My posts";

        for (let entry of published) {
            html += `
                <article class="outfit-card">

                    ${photoMarkup(entry.images, entry.name)}

                    <div class="card-info">
                        <h3>${safe(entry.name)}</h3>

                        <button class="text-link"
                            onclick="unpublish('${entry.date}')">
                            Unpublish
                        </button>
                    </div>

                </article>
            `;
        }

        element("profile-grid").innerHTML = html ||
            '<div class="empty">' +
            '<h3>No published outfits yet</h3>' +
            '<p>Share a daily outfit from your calendar.</p>' +
            '<a class="button" href="calendar.html">Open calendar</a>' +
            '</div>';

        return;
    }

    // SAVED OUTFITS
    if (activeTab === "saved") {

        element("profile-section-title").textContent = "Saved outfits";

        const folder = element("profile-folder").value;

        for (let favourite of favourites) {

            const post = findPost(favourite.id);

            if (post && (folder === "All folders" ||
                folder === favourite.folder)) {

                html += `
                    <article class="outfit-card">

                        ${photoMarkup(post.images, post.name)}

                        <div class="card-info">
                            <h3>${safe(post.name)}</h3>

                            <button class="text-link"
                                onclick="removeFavourite('${post.id}')">
                                Remove
                            </button>
                        </div>

                        <span class="tag">${safe(favourite.folder)}</span>

                    </article>
                `;
            }
        }

        element("profile-grid").innerHTML = html ||
            '<div class="empty">' +
            '<p>No saved outfits in this folder.</p>' +
            '<a class="button" href="home.html">Discover outfits</a>' +
            '</div>';

        return;
    }

    // CREATED OUTFITS
    if (activeTab === "created") {

        element("profile-section-title").textContent = "Created outfits";

        renderCreatedOutfits("profile-grid");
    }
}

function removeFavourite(id) {
    favourites = favourites.filter(function (item) { return item.id !== id; });
    saveData("favourites", favourites);
    renderProfile();
}

function unpublish(date) {
    const entry = calendarEntries.find(function (item) { return item.date === date; });
    entry.published = false;
    saveData("calendar", calendarEntries);
    renderProfile();
}

function openProfileForm() {
    element("edit-name").value = profile.name;
    element("edit-bio").value = profile.bio;
    element("edit-avatar").value = "";
    newAvatar = profile.avatar;
    element("profile-dialog").showModal();
}

function saveSettings() {
    profile.private = element("private-profile").checked;
    if (saveData("profile", profile)) showMessage("Settings saved.");
    closeDialog("settings-dialog");
}

function startProfile() {
    const tabs = document.querySelectorAll("[data-tab]");
    for (let button of tabs) {
        button.addEventListener("click", function () {
            for (let tab of tabs) tab.classList.remove("active");
            button.classList.add("active");
            activeTab = button.dataset.tab;
            renderProfile();
        });
    }
    element("profile-folder").addEventListener("change", renderProfile);
    element("private-profile").checked = profile.private;
    element("edit-avatar").addEventListener("change", function () {
        readPhoto(this.files[0], function (image) { newAvatar = image; });
    });
    element("profile-form").addEventListener("submit", function (event) {
        event.preventDefault();
        profile.name = element("edit-name").value.trim();
        if (!profile.name) profile.name = "My profile";
        profile.bio = element("edit-bio").value;
        profile.avatar = newAvatar;
        if (saveData("profile", profile)) showMessage("Profile updated.");
        closeDialog("profile-dialog");
        renderProfile();
    });

    renderProfile();
}

// 4. START THIS PAGE
startProfile();

