/* REVIVE - CLOSET PAGE
   This JavaScript file only controls closet.html. */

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

function closeDialog(id) {
    element(id).close();
}

// Read an uploaded photo so it can be displayed and saved in localStorage.
// Resize large photos to save browser storage space.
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

function emptyMarkup(message) {
    return '<div class="empty"><p>' + safe(message) + '</p></div>';
}

// 3. MY CLOSET PAGE

let activeCategory = "All";
let editingId = null;
let clothingImage = "";

function renderCloset() {
    let html = "";
    let count = 0;
    for (let item of clothes) {
        if (activeCategory === "All" || activeCategory === item.category) {
            count++;
            html += `
            <article class="clothing-card">
                <img src="${item.image}" alt="${safe(item.name)}">
                <div class="clothing-info"><h3>${safe(item.name)}</h3><span class="tag">${safe(item.category)}</span>
                    <div class="actions">
                        <button class="text-link" onclick="openClothingForm(${item.id})">Edit</button>
                        <button class="text-link" onclick="deleteClothing(${item.id})">Delete</button>
                    </div>
                </div>
            </article>`;
        }
    }
    element("closet-count").textContent = count + " items";
    element("closet-grid").innerHTML = html || emptyMarkup("No clothing here yet. Add a piece from your wardrobe.");
}

function openClothingForm(id) {
    editingId = id || null;
    element("clothing-form").reset();
    clothingImage = "";
    element("clothing-title").textContent = "Add clothing";
    if (editingId) {
        const item = clothes.find(function (clothing) { return clothing.id === editingId; });
        element("clothing-title").textContent = "Edit clothing";
        element("clothing-name").value = item.name;
        element("clothing-category").value = item.category;
        clothingImage = item.image;
    }
    element("clothing-preview").src = clothingImage;
    element("clothing-preview").hidden = !clothingImage;
    element("clothing-dialog").showModal();
}

function deleteClothing(id) {
    if (confirm("Delete this piece from your closet?")) {
        clothes = clothes.filter(function (item) { return item.id !== id; });
        saveData("clothes", clothes);
        renderCloset();
    }
}

function startCloset() {
    const filters = document.querySelectorAll("[data-category]");
    for (let button of filters) {
        button.addEventListener("click", function () {
            for (let filter of filters) filter.classList.remove("active");
            button.classList.add("active");
            activeCategory = button.dataset.category;
            renderCloset();
        });
    }
    element("clothing-photo").addEventListener("change", function () {
        readPhoto(this.files[0], function (image) {
            clothingImage = image;
            element("clothing-preview").src = image;
            element("clothing-preview").hidden = false;
        });
    });
    element("clothing-form").addEventListener("submit", function (event) {
        event.preventDefault();
        if (!clothingImage) {
            showMessage("Please upload a clothing photo.");
            return;
        }
        const item = {
            id: editingId || Date.now(),
            name: element("clothing-name").value.trim(),
            category: element("clothing-category").value,
            image: clothingImage
        };
        if (!item.name) {
            showMessage("Enter a clothing name.");
            return;
        }
        if (editingId) {
            const index = clothes.findIndex(function (clothing) { return clothing.id === editingId; });
            clothes[index] = item;
        } else {
            clothes.push(item);
        }
        if (saveData("clothes", clothes)) showMessage("Clothing saved to your closet.");
        closeDialog("clothing-dialog");
        activeCategory = "All";
        for (let filter of filters) filter.classList.toggle("active", filter.dataset.category === "All");
        renderCloset();
    });
    renderCloset();
}

// 4. START THIS PAGE
startCloset();
