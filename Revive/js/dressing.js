/* REVIVE - DRESSING PAGE
   This JavaScript file only controls dressing.html. */

// 1. SAMPLE DATA AND BROWSER STORAGE

const exampleClothes = [
    { id: 1, name: "Burgundy knit", category: "Tops", image: "../images/sweater.jpg" },
    { id: 2, name: "Straight-leg jeans", category: "Bottoms", image: "../images/jeans.jpg" },
    { id: 3, name: "Leather shoulder bag", category: "Accessories", image: "../images/bag.jpg" },
    { id: 4, name: "Cream ballet flats", category: "Shoes", image: "../images/shoes.jpg" }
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

let clothes = loadData("clothes", exampleClothes);
let createdOutfits = loadData("created", []);

// 2. HELPER FUNCTIONS

// A shortcut for selecting an HTML element by its ID.
function element(id) {
    return document.getElementById(id);
}

// Keep user-entered names and descriptions safe when displaying them in HTML.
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

// 3. DRESSING ROOM

let selectedPieces = [];

function renderDressing() {
    let html = "";
    for (let item of clothes) {
        const selected = selectedPieces.some(function (piece) { return piece.id === item.id; });
        html += `<article class="clothing-card"><img src="${item.image}" 
        alt="${safe(item.name)}">
        <div class="clothing-info">
        <h3>${safe(item.name)}</h3>
        <button class="button ${selected ? "secondary" : ""}" onclick="choosePiece(${item.id})">${selected ? "Remove" : "+ Add to outfit"}</button>
        </div>
        </article>`;
    }
    element("dressing-grid").innerHTML = html || emptyMarkup("Add clothing to your closet first.");
    let board = "";
    for (let item of selectedPieces) {
        board += `<div class="board-piece">
                <img src="${item.image}" alt="${safe(item.name)}">
                <button onclick="choosePiece(${item.id})" aria-label="Remove ${safe(item.name)}">
                </button>
                </div>`;
    }
    element("outfit-board").innerHTML = board || emptyMarkup("Your selected pieces will appear here.");
    renderCreatedOutfits("created-grid");
}

function choosePiece(id) {
    const item = clothes.find(function (piece) { return piece.id === id; });
    const alreadySelected = selectedPieces.some(function (piece) { return piece.id === id; });
    if (alreadySelected) {
        selectedPieces = selectedPieces.filter(function (piece) { return piece.id !== id; });
    } else {
        // Replace the previous piece in the same clothing category.
        selectedPieces = selectedPieces.filter(function (piece) { return piece.category !== item.category; });
        selectedPieces.push(item);
    }
    renderDressing();
}

function resetOutfit() {
    selectedPieces = [];
    element("outfit-name").value = "";
    renderDressing();
}

function saveCreatedOutfit() {
    const name = element("outfit-name").value.trim();
    if (selectedPieces.length === 0 || !name) {
        showMessage("Choose clothing and enter an outfit name.");
        return;
    }
    const images = selectedPieces.map(function (item) { return item.image; });
    createdOutfits.push({ id: Date.now(), name: name, images: images });
    if (saveData("created", createdOutfits)) showMessage("Outfit saved! You can add it to your calendar.");
    resetOutfit();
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
        renderCreatedOutfits("created-grid");
    }
}

// 4. START THIS PAGE
renderDressing();
