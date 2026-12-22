/* REVIVE - HOME PAGE */

// 1. sample satat and broser storage

const examplePosts =  [
    { id: "p1", name: "Coffee date", author: "Sofia", style: "Vintage", images: ["images/outfit-1.jpg"] },
    { id: "p2", name: "A touch of olive", author: "Emma", style: "Streetwear", images: ["images/outfit-2.jpg"] },
    { id: "p3", name: "Choclate layers", author: "Lily", style: "Classic", images: ["images/outfit-3.jpg"] },
    { id: "p4", name: "Burgundy days", author: "Clara", style: "Vintage", images: ["images/outfit-4.jpg"] },
    { id: "p5", name: "Slow sunday", author: "Sofia", style: "Casual", images: ["images/outfit-5.jpg"] },
    { id: "p6", name: "City essentials ", author: "Emma", style: "Streetwear", images: ["images/outfit-6.jpg"] },
    { id: "p7", name: "Soft pink and neutrals ", author: "Clara", style: "Classic", images: ["images/outfit-7.jpg"] },
    { id: "p8", name: "Autumn in the city", author: "Lily", style: "Casual", images: ["images/outfit-8.jpg"] },
];

// localStorage saves information in the browser even after refresh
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
let likes = loadData("likes", []);
let calendarEntries = loadData("calendar", []);
let profile = loadData("profile", { name: "My profile", bio: "Rediscovering my style, one outfit at a time.", avatar: "", private: false 
}
);

// 2. HELPER FUNCTIONS

// shortcut for selecting an HTML element by its id 
function element(id) {
    return document.getElementById(id);
}

// keep names and descriptions safe when displaying them in HTML
function safe(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML.replaceAll('"', "&quot;").replaceAll("'", "&#39;");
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

function photoMarkup(images, description) {
    // onne picture for a daily outfit, or a grid for a created outfit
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
    // published calendar entries appear at the beginning of the discover feed of th page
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

// 3. HOME / DISCOVER PAGE

let activeStyle = "All";
let postToSave = "";

function renderFeed() {
    const search = element("search").value.toLowerCase();
    let html = "";

    for (let post of allPosts()) {
        const matchesSearch = (post.name + " " + post.style + " " + post.author).toLowerCase().includes(search);
        const matchesStyle = activeStyle === "All" || post.style === activeStyle;
        
        if (matchesSearch && matchesStyle) {
            const saved = favourites.some(function (item) { return item.id === post.id; });
            const liked = likes.includes(post.id);
            
            html += `
            <article class="outfit-card">

                <div class="card-photo">
                    <div class="post-image" role="button" tabindex="0" onclick="openPost('${post.id}')" onkeydown="if(event.key === 'Enter' || event.key === ' ') openPost('${post.id}')">${photoMarkup(post.images, post.name)}
                    </div>
                    
                    <button class="save-icon ${saved ? "saved" : ""}" onclick="chooseSave('${post.id}')" aria-label="${saved ? "Remove saved outfit" : "Save outfit"}" aria-pressed="${saved}">
                        <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
                            <path d="M6 4h12v16l-6-4-6 4z" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
                        </svg>
                    </button>
                </div>

                <div class="card-info">
                <div>
                    <h3>${safe(post.name)}</h3>
                        <button class="author" onclick="openAuthor('${post.id}')">@${safe(post.author.toLowerCase())}
                        </button>
                </div>
                    <button class="like-icon ${liked ? "liked" : ""}" onclick="likePost('${post.id}')" aria-label="Like outfit" aria-pressed="${liked}">${liked ? "♥" : "♡"}
                    </button>
                </div>
                <span class="tag">${safe(post.style)}</span>
            </article>`;
        }
    }
    element("feed").innerHTML = html || emptyMarkup("No outfits match your search.");
}

function likePost(id) {
    if (likes.includes(id)) {
        likes = likes.filter(function (likedId) { return likedId !== id; });
    }

    else {
        likes.push(id);
    }

    saveData("likes", likes);
    renderFeed();
}

function openPost(id) {
    const post = findPost(id);

    element("post-detail").innerHTML = photoMarkup(post.images, post.name) +
        '<h2>' + safe(post.name) + '</h2><p>By ' + safe(post.author) + '</p><button class="button" onclick="closeDialog(\'post-dialog\'); chooseSave(\'' + id + '\')">Save outfit / remove saved</button>';
    element("post-detail").firstElementChild.classList.add("detail-image");
    element("post-dialog").showModal();
}

function openAuthor(id) {
    const post = findPost(id);
    let html = '<h2>' + safe(post.author) + '</h2><p>Outfit inspiration</p><div class="clothing-grid">';
    for (let item of allPosts()) {
        if (item.author === post.author) {
            html += photoMarkup(item.images, item.name);
        }
    }
    element("post-detail").innerHTML = html + '</div>';
    element("post-dialog").showModal();
}

function chooseSave(id) {
    const alreadySaved = favourites.some(function (item) { return item.id === id; });
    if (alreadySaved) {
        favourites = favourites.filter(function (item) { return item.id !== id; });
    
        if (saveData("favourites", favourites)) showMessage("Outfit removed from saved.");
        renderFeed();
    } 
    
    else {
        postToSave = id;
        element("save-dialog").showModal();
    }
}

function startHome() {
    element("search").addEventListener("input", renderFeed);
    const filters = document.querySelectorAll("[data-style]");
    
    for (let button of filters) {
        button.addEventListener("click", function () {
            for (let filter of filters) filter.classList.remove("active");
                button.classList.add("active");
                activeStyle = button.dataset.style;
            renderFeed();
        });
    }

    element("save-form").addEventListener("submit", function (event) {
        event.preventDefault();
        favourites.push({ id: postToSave, folder: element("save-folder").value });
            if (saveData("favourites", favourites)) showMessage("Outfit saved to your folder.");
            closeDialog("save-dialog");
        renderFeed();
    });
    renderFeed();
}

// 4. START THIS PAGE
startHome();
