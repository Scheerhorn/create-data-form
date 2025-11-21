import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabase = createClient(
    'https://fxpaqqpddrcunxcwnjgk.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4cGFxcXBkZHJjdW54Y3duamdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3MDAwNzcsImV4cCI6MjA3NTI3NjA3N30.BlCa7aLn9XneDhElnCtwR8YuuxGvTR_8bc2aAkivmcQ'
);

const dailyDealsSection = document.getElementById("dailyDealsSection");
const hoursSection = document.getElementById("hoursSection");
const specialsSection = document.getElementById("specialsSection");
const submitBtn = document.getElementById("submitBtn");
const statusEl = document.getElementById("status");

// Days of the week (matching your database where Sunday = 0)
const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

let selectedDealIcons = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: []
};

let selectedSpecialIcons = [];

// Load icons and insert into array
let iconsList = [];

async function loadIcons() {
    const { data, error } = await supabase
    .from('icons')
    .select('*')
    .order('icon_name');

    if (error) {
    console.error("Error loading icons:", error);
    return;
    }

    iconsList = data;
};

// Function to create 7 daily deal blocks
function buildDailyDeals() {
    for (let i = 0; i < 7; i++) {
        const div = document.createElement("div");
        div.classList.add("deal-block");

        div.innerHTML = `
        <h3>${days[i]}</h3>
        <input id="deal_name_${i}" placeholder="Deal Name" />
        <textarea id="deal_desc_${i}" placeholder="Deal Description"></textarea>

        <!-- Icons will be added here in a later step -->
        <div class="icons-placeholder">
            <em>Icons will be added in the next step</em>
        </div>
        `;

        dailyDealsSection.appendChild(div);
    }
};

function buildHours() {
    for (let i = 0; i < 7; i++) {
        const div = document.createElement("div");
        div.classList.add("deal-block");

        div.innerHTML = `
        <h3>${days[i]}</h3>

        <label>Open:</label>
        <input id="hour_open_${i}" type="time">

        <label>Close:</label>
        <input id="hour_close_${i}" type="time">
        `;

        hoursSection.appendChild(div);
    }
}

function buildSpecials() {
    const div = document.createElement("div");
    div.classList.add("deal-block");
    div.innerHTML = `
        <h3>Special</h3>

        <input id="special_name" placeholder="Special Name" />
        <textarea id="special_desc" placeholder="Special Description"></textarea>

        <label>Start Date:</label>
        <input id="special_start" type="date" />

        <label>End Date:</label>
        <input id="special_end" type="date" />

        <label>Icons:</label>
        <select id="special_iconDropdown">
        <option value="">-- Select icon --</option>
        ${iconsList.map(icon => `
            <option value="${icon.icon_id}">
            ${icon.icon_emoji || ''} ${icon.icon_name}
            </option>
        `).join('')}
        </select>

        <div id="special_selectedIcons" class="selectedIcons"></div>
    `;
    specialsSection.appendChild(div);
};

function addIconsToDeals() {
    for (let i = 0; i < 7; i++) {
        const placeholder = document.querySelectorAll(".icons-placeholder")[i];

        placeholder.innerHTML = `
        <label>Icons:</label>
        <select id="iconDropdown_${i}">
            <option value="">-- Select icon --</option>
            ${iconsList.map(icon => `
            <option value="${icon.icon_id}">
                ${icon.icon_emoji || ''} ${icon.icon_name}
            </option>
            `).join('')}
        </select>

        <div id="selectedIcons_${i}" class="selectedIcons"></div>
        `;
    }
};

function attachDealIconHandlers() {
    for (let i = 0; i < 7; i++) {
    const dropdown = document.getElementById(`iconDropdown_${i}`);
    const selectedDiv = document.getElementById(`selectedIcons_${i}`);

    // Add icon on dropdown change
    dropdown.addEventListener("change", () => {
    const iconId = parseInt(dropdown.value);
    const iconLabel = dropdown.options[dropdown.selectedIndex].text;

    // ignore if no selection
    if (!iconId) {
        dropdown.value = "";
        return;
    }

    // prevent duplicates
    if (!selectedDealIcons[i].includes(iconId)) {
        selectedDealIcons[i].push(iconId);

        const tag = document.createElement("div");
        tag.classList.add("icon-tag");
        tag.textContent = iconLabel;
        tag.dataset.id = iconId;
        tag.title = "Click to remove";
        selectedDiv.appendChild(tag);
    }

    // reset dropdown
    dropdown.value = "";
    });

    // Remove icon on click
    selectedDiv.addEventListener("click", (e) => {
    if (e.target.classList.contains("icon-tag")) {
        const iconId = parseInt(e.target.dataset.id);
        selectedDealIcons[i] = selectedDealIcons[i].filter(id => id !== iconId);
        e.target.remove();
    }
    });
}
};

function attachSpecialIconHandlers() {
    const dropdown = document.getElementById("special_iconDropdown");
    const selectedDiv = document.getElementById("special_selectedIcons");

    // Add icon
    dropdown.addEventListener("change", () => {
        const iconId = parseInt(dropdown.value);
        const label = dropdown.options[dropdown.selectedIndex].text;

        if (!iconId) {
        dropdown.value = "";
        return;
        }

        if (!selectedSpecialIcons.includes(iconId)) {
        selectedSpecialIcons.push(iconId);

        const tag = document.createElement("div");
        tag.classList.add("icon-tag");
        tag.textContent = label;
        tag.dataset.id = iconId;
        tag.title = "Click to remove";

        selectedDiv.appendChild(tag);
        }

        dropdown.value = "";
    });

    // Remove icon
    selectedDiv.addEventListener("click", (e) => {
        if (e.target.classList.contains("icon-tag")) {
        const id = parseInt(e.target.dataset.id);
        selectedSpecialIcons = selectedSpecialIcons.filter(x => x !== id);
        e.target.remove();
        }
    });
};

submitBtn.addEventListener("click", handleSubmit);

async function handleSubmit() {

    statusEl.textContent = "Submitting...";

    const disp_name = document.getElementById("disp_name").value.trim();
    const disp_address = document.getElementById("disp_address").value.trim();
    const disp_city = document.getElementById("disp_city").value.trim();
    const disp_state = document.getElementById("disp_state").value.trim();
    const disp_lat = parseFloat(document.getElementById("disp_lat").value);
    const disp_long = parseFloat(document.getElementById("disp_long").value);
    const disp_region = document.getElementById("disp_region").value.trim();

    if (!disp_name || !disp_address || !disp_city || !disp_state ||
        isNaN(disp_lat) || isNaN(disp_long) || !disp_region) {
        statusEl.textContent = "❌ Please fill out all fields.";
        return;
    };

    // ------------------------
    // Insert Dispensary
    // ------------------------
    let disp_id;

    try {
    const { data, error } = await supabase
        .from("dispensaries")
        .insert([{
        disp_name,
        disp_address,
        disp_city,
        disp_state,
        disp_lat,
        disp_long,
        disp_region
        }])
        .select("disp_id")
        .single();

    if (error) throw error;

    disp_id = data.disp_id;
    console.log("New dispensary ID:", disp_id);

    } catch (err) {
    statusEl.textContent = "❌ Failed to insert dispensary.";
    console.error(err);
    return;
    };

    statusEl.textContent = "✔ Dispensary created. Continuing...";

    // ------------------------
    // Build Hours Array
    // ------------------------
    let hoursToInsert = [];

    for (let i = 0; i < 7; i++) {
        const open = document.getElementById(`hour_open_${i}`).value;
        const close = document.getElementById(`hour_close_${i}`).value;

        // If both are empty → skip this day entirely
        if (!open && !close) continue;

        // If one is filled but not the other → error
        if (!open || !close) {
            statusEl.textContent = `❌ Error: Missing open/close time for ${days[i]}.`;
            return;
        }

        hoursToInsert.push({
            disp_id,
            day_of_week: i,       
            hour_open: open,
            hour_close: close
        });
    };

    // ------------------------
    // Insert Hours
    // ------------------------
    if (hoursToInsert.length > 0) {
        try {
        const { error } = await supabase
            .from("hours")
            .insert(hoursToInsert);
    
        if (error) throw error;
    
        console.log("Inserted hours:", hoursToInsert);
        statusEl.textContent = "✔ Hours added. Continuing...";
    
        } catch (err) {
        statusEl.textContent = "❌ Failed to insert hours.";
        console.error(err);
        return;
        }
    } else {
        console.log("No hours entered — skipping insert.");
    };


    // ------------------------
    // Build Daily Deals
    // ------------------------
    let dealsInserted = [];

    for (let i = 0; i < 7; i++) {
        const name = document.getElementById(`deal_name_${i}`).value.trim();
        const desc = document.getElementById(`deal_desc_${i}`).value.trim();
    
        // Skip if both empty
        if (!name && !desc) continue;
    
        // Validate consistency
        if (!name || !desc) {
        statusEl.textContent = `❌ Error: Daily deal for ${days[i]} must have BOTH name AND description (or neither).`;
        return;
        }
    
        // Add to insert queue
        dealsInserted.push({
        index: i,
        deal_name: name,
        deal_description: desc
        });
    }

    // ------------------------
    // Insert Each Deal
    // ------------------------
    for (let d of dealsInserted) {
        try {
        const { data, error } = await supabase
            .from("daily_deals")
            .insert([{
            disp_id,
            deal_name: d.deal_name,
            deal_description: d.deal_description,
            day_of_week: d.index   // 0–6, matches DB
            }])
            .select("deal_id")
            .single();
    
        if (error) throw error;
    
        // Save returned ID for icon insertion later
        d.deal_id = data.deal_id;
    
        } catch (err) {
        statusEl.textContent = `❌ Failed to insert daily deal for ${days[d.index]}.`;
        console.error(err);
        return;
        }
    };

    if (dealsInserted.length > 0) {
        statusEl.textContent = "✔ Daily deals added. Continuing...";
        console.log("Deals inserted:", dealsInserted);
    } else {
    console.log("No daily deals entered — skipping insert.");
    };

    // ------------------------
    // Insert Icons for Each Deal
    // ------------------------
    for (let d of dealsInserted) {
        const iconsForDeal = selectedDealIcons[d.index];
    
        // Skip if no icons were selected for this deal
        if (!iconsForDeal || iconsForDeal.length === 0) continue;
    
        const rows = iconsForDeal.map(icon_id => ({
        deal_id: d.deal_id,
        icon_id
        }));
    
        try {
        const { error } = await supabase
            .from("deal_icons")
            .insert(rows);
    
        if (error) throw error;
    
        } catch (err) {
        statusEl.textContent = `❌ Failed to insert icons for daily deal on ${days[d.index]}.`;
        console.error(err);
        return;
        }
    }

    statusEl.textContent = "✔ Deal icons added. Continuing...";

    // ------------------------
    // Collect Special Data
    // ------------------------
    const special_name = document.getElementById("special_name").value.trim();
    const special_desc = document.getElementById("special_desc").value.trim();
    const special_start = document.getElementById("special_start").value;
    const special_end = document.getElementById("special_end").value;

    // Check if user is entering a special
    const specialEntered = special_desc || special_start || special_end;

    if (specialEntered) {
        // All fields required
        if (!special_desc || !special_start || !special_end) {
            statusEl.textContent = "❌ Error: Special must include description, start date, and end date.";
            return;
        };
        
        // Date range check
        if (special_start > special_end) {
            statusEl.textContent = "❌ Error: Special start date cannot be after end date.";
            return;
        };
    };

    let special_id = null;

    if (specialEntered) {
    try {
        const { data, error } = await supabase
        .from("specials")
        .insert([{
            disp_id,
            special_name,
            special_description: special_desc,
            start_date: special_start,
            end_date: special_end
        }])
        .select("special_id")
        .single();

        if (error) throw error;

        special_id = data.special_id;
        statusEl.textContent = "✔ Special added. Continuing...";
        console.log("Inserted special:", special_id);

    } catch (err) {
        statusEl.textContent = "❌ Failed to insert special.";
        console.error(err);
        return;
    };
    };

    // ------------------------
    // Insert Special Icons
    // ------------------------
    if (special_id && selectedSpecialIcons.length > 0) {
        const rows = selectedSpecialIcons.map(icon_id => ({
        special_id,
        icon_id
        }));
    
        try {
        const { error } = await supabase
            .from("special_icons")
            .insert(rows);
    
        if (error) throw error;
    
        statusEl.textContent = "✔ Special icons added. Finishing...";
        console.log("Special icons inserted:", rows);
    
        } catch (err) {
        statusEl.textContent = "❌ Failed to insert special icons.";
        console.error(err);
        return;
        };
    };

    statusEl.textContent = "🎉 All data successfully created!";














































};


(async function init() {
    await loadIcons();       
    buildDailyDeals();       
    addIconsToDeals();       
    attachDealIconHandlers();
    buildHours();
    buildSpecials();               
    attachSpecialIconHandlers();
})();




