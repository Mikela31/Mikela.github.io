/* REVIVE - CALENDAR PAGE
   This JavaScript file only controls calendar.html. */

// 1. SAMPLE DATA AND BROWSER STORAGE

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

let createdOutfits = loadData("created", []);
let calendarEntries = loadData("calendar", []);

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

// 3. OUTFIT CALENDAR

let selectedDate = new Date();
let displayDate = new Date();
let calendarView = "month";
let entryImages = [];

function dateKey(date) {
    // Create a local date in YYYY-MM-DD format (no time zone conversion).
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
}

function readableDate(date) {
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function getEntry(date) {
    return calendarEntries.find(function (entry) { return entry.date === dateKey(date); });
}

function renderCalendar() {
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();
    element("month-label").textContent = displayDate.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    let html = "";
    let start = new Date(year, month, 1);
    let numberOfDays = new Date(year, month + 1, 0).getDate();

    if (calendarView === "week") {
        start = new Date(selectedDate);
        start.setDate(start.getDate() - (start.getDay() + 6) % 7);
        numberOfDays = 7;
    } else {
        const blankDays = (start.getDay() + 6) % 7;
        for (let i = 0; i < blankDays; i++) html += '<div class="day blank"></div>';
    }

    for (let i = 0; i < numberOfDays; i++) {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        const entry = getEntry(date);
        let className = "day";
        if (dateKey(date) === dateKey(selectedDate)) className += " selected";
        if (dateKey(date) === dateKey(new Date())) className += " today";
        html += '<button class="' + className + '" aria-label="' + readableDate(date) + '" onclick="selectDate(' + date.getFullYear() + ',' + date.getMonth() + ',' + date.getDate() + ')"><span>' + date.getDate() + '</span>';
        if (entry) html += '<img src="' + entry.images[0] + '" alt="Planned outfit">';
        html += '</button>';
    }
    element("calendar-grid").innerHTML = html;
    element("selected-date").textContent = readableDate(selectedDate);
    const entry = getEntry(selectedDate);
    if (entry) {
        element("daily-outfit").innerHTML = photoMarkup(entry.images, entry.name) +
            '<h3>' + safe(entry.name) + '</h3><p class="muted">' + (entry.published ? "Published to your profile" : "Private calendar entry") 
            + '</p><button class="button" onclick="openEntry()">Edit outfit</button><button class="text-link" onclick="togglePublished()">' 
            + (entry.published ? "Unpublish outfit" : "Publish outfit") + '</button><br><button class="text-link" onclick="deleteEntry()">Remove outfit</button>';
    } 
    else {
        element("daily-outfit").innerHTML = '<div class="empty"><p>No outfit recorded for this date.</p></div><button class="button" onclick="openEntry()">+ Add outfit</button>';
    }
}

function selectDate(year, month, day) {
    selectedDate = new Date(year, month, day);
    displayDate = new Date(selectedDate);
    renderCalendar();
}

function changeMonth(direction) {
    if (calendarView === "week") {
        selectedDate.setDate(selectedDate.getDate() + direction * 7);
    } 
    else {
        selectedDate = new Date(displayDate.getFullYear(), displayDate.getMonth() + direction, 1);
    }
    displayDate = new Date(selectedDate);
    renderCalendar();
}

function setView(view) {
    calendarView = view;
    element("month-view").classList.toggle("active", view === "month");
    element("week-view").classList.toggle("active", view === "week");
    renderCalendar();
}

function openEntry() {
    element("entry-form").reset();
    element("entry-date").textContent = readableDate(selectedDate);
    element("entry-created").innerHTML = '<option value="">Select an outfit</option>';
    for (let outfit of createdOutfits) {
        element("entry-created").innerHTML += '<option value="' + outfit.id + '">' + safe(outfit.name) + '</option>';
    }
    const entry = getEntry(selectedDate);
    entryImages = [];
    if (entry) {
        entryImages = entry.images;
        element("entry-name").value = entry.name;
        element("entry-publish").checked = entry.published;
    }
    updateEntryPreview();
    element("entry-dialog").showModal();
}

function updateEntryPreview() {
    element("entry-preview").innerHTML = entryImages.length ? photoMarkup(entryImages, "Outfit preview") : "";
}

function deleteEntry() {
    if (confirm("Remove the outfit from this date?")) {
        calendarEntries = calendarEntries.filter(function (entry) { return entry.date !== dateKey(selectedDate); });
        saveData("calendar", calendarEntries);
        renderCalendar();
    }
}

function togglePublished() {
    const entry = getEntry(selectedDate);
    entry.published = !entry.published;
    if (saveData("calendar", calendarEntries)) showMessage(entry.published ? "Outfit published to your profile." : "Outfit unpublished.");
    renderCalendar();
}

function startCalendar() {
    element("entry-photo").addEventListener("change", function () {
        readPhoto(this.files[0], function (image) {
            entryImages = [image];
            element("entry-created").value = "";
            updateEntryPreview();
        });
    });
    element("entry-created").addEventListener("change", function () {
        const outfit = createdOutfits.find(function (item) { return item.id === Number(element("entry-created").value); });
        if (outfit) {
            entryImages = outfit.images;
            element("entry-name").value = outfit.name;
            element("entry-photo").value = "";
            updateEntryPreview();
        }
    });
    element("entry-form").addEventListener("submit", function (event) {
        event.preventDefault();
        const name = element("entry-name").value.trim();
        if (!entryImages.length || !name) {
            showMessage("Please add an outfit name and photo or created outfit.");
            return;
        }
        const entry = { date: dateKey(selectedDate), name: name, images: entryImages, published: element("entry-publish").checked };
        calendarEntries = calendarEntries.filter(function (oldEntry) { return oldEntry.date !== entry.date; });
        calendarEntries.push(entry);
        if (saveData("calendar", calendarEntries)) showMessage("Outfit saved to your calendar.");
        closeDialog("entry-dialog");
        renderCalendar();
    });
    renderCalendar();
}

// 4. START THIS PAGE
startCalendar();
