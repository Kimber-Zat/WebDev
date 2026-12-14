
// ==========================================
// 1. LOAD THE CSV FILES
// ==========================================

// Read a CSV file and return its rows
function loadCSV(filePath) {
    return new Promise((resolve, reject) => {
        Papa.parse(filePath, {
            download: true,
            header: true,
            skipEmptyLines: true,

            complete: function(results) {
                resolve(results.data);
            },

            error: function(error) {
                reject(error);
            }
        });
    });
}


// Load all three CSVs
async function loadItemData() {

    try {

        const [items, missions, missionItems] = await Promise.all([
            loadCSV("../csv-data/All Item Details.csv"),
            loadCSV("../csv-data/All Mission Details.csv"),
            loadCSV("../csv-data/Mission Item Data.csv")
        ]);

        console.log("All CSV files loaded successfully!");

        // Build the item information
        createItemData(items, missions, missionItems);

    } catch (error) {
        console.error("Error loading CSV files:", error);
    }
}


// ==========================================
// 2. ORGANIZE THE ITEM INFORMATION
// ==========================================

let itemData = {};

function createItemData(items, missions, missionItems) {

    // Make a lookup table for mission information
    const missionLookup = {};

    missions.forEach(mission => {
        missionLookup[mission.Mission] = mission;
    });


    // Go through every item
    items.forEach(item => {

        // Find all missions that contain this item
        const drops = missionItems
            .filter(record => record.Item === item.Item)
            .map(record => {

                const mission = missionLookup[record.Mission];

                if (!mission) return null;

                const amount = Number(record["Average Amount"]);
                const time = mission["Average Time"];

                // Convert MM:SS into seconds
                const timeParts = time.split(":");

                const seconds =
                    Number(timeParts[0]) * 60 +
                    Number(timeParts[1]);

                return {
                    name: record.Mission,
                    amount: amount,
                    time: time,
                    seconds: seconds,
                    rate: amount / (seconds / 60),
                    sampleSize: Number(record["Sample Size"])
                };

            })
            .filter(record =>
                record !== null &&
                Number.isFinite(record.amount) &&
                record.seconds > 0
            );


        // Find the three recommended missions
        const highest = drops.length
            ? [...drops].sort((a, b) => b.amount - a.amount)[0]
            : null;

        const fastest = drops.length
            ? [...drops].sort((a, b) => a.seconds - b.seconds)[0]
            : null;

        const efficient = drops.length
            ? [...drops].sort((a, b) => b.rate - a.rate)[0]
            : null;


        // Save everything under the item's name
        itemData[item.Item] = {

            name: item.Item,
            category: item.Category,

            normalPrice: item["Normal Price"],
            specialtyMerchant: item["Specialty Merchant"],
            specialtyPrice: item["Specialty Price"],

            highest: highest,
            fastest: fastest,
            efficient: efficient
        };

    });

    console.log("Item information organized:", itemData);
}


// ==========================================
// 3. CATEGORY FILTERING
// ==========================================

const categoryButtons = document.querySelectorAll(".CategoryButton");
const categories = document.querySelectorAll(".category-items");

categoryButtons.forEach(button => {

    button.addEventListener("click", function() {

        const selectedCategory = this.dataset.category;

        // Highlight the selected category
        categoryButtons.forEach(category => {
            category.classList.remove("selected");
        });

        this.classList.add("selected");


        // Show or hide inventory categories
        categories.forEach(category => {

            if (
                selectedCategory === "All" ||
                category.dataset.category === selectedCategory
            ) {
                category.hidden = false;
            } else {
                category.hidden = true;
            }

        });

    });

});

document.querySelector('[data-category="Fruits"]').click();

// ==========================================
// 4. SELECTING AN ITEM
// ==========================================

const items = document.querySelectorAll(".Item");

items.forEach(item => {

    item.addEventListener("click", function() {

        // Get the selected item's name
        const itemName = this.dataset.item;

        // Find the item's information
        const info = itemData[itemName];

        if (!info) {
            console.error("Item not found in CSV:", itemName);
            return;
        }


        // Update the item information
        document.getElementById("itemName").textContent = info.name;

        document.getElementById("normalRupees").textContent =
            formatNumber(info.normalPrice);

        document.getElementById("specialMerchant").textContent =
            info.specialtyMerchant || "None";

        document.getElementById("specialRupees").textContent =
            formatNumber(info.specialtyPrice);


        // Update the mission recommendations
        updateMission("highest", info.highest);
        updateMission("fastest", info.fastest);
        updateMission("efficient", info.efficient);


        // Highlight the selected item
        items.forEach(i => {
            i.classList.remove("selected");
        });

        this.classList.add("selected");

    });

});


// ==========================================
// 5. UPDATE MISSION INFORMATION
// ==========================================

function updateMission(type, mission) {

    const name = document.getElementById(type + "Name");
    const time = document.getElementById(type + "Time");
    const number = document.getElementById(type + "Number");

    if (!mission) {

        name.textContent = "No data available";
        time.textContent = "-";
        number.textContent = "-";

        if (type === "efficient") {
            document.getElementById("efficientRate").textContent = "-";
        }

        return;
    }

    name.textContent = mission.name;
    time.textContent = mission.time;
    number.textContent = formatNumber(mission.amount);

    if (type === "efficient") {

        document.getElementById("efficientRate").textContent =
            mission.rate.toFixed(2);
    }
}


// ==========================================
// 6. FORMAT NUMBERS
// ==========================================

function formatNumber(value) {

    if (value === null || value === undefined || value === "") {
        return "-";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "-";
    }

    return Number.isInteger(number)
        ? number.toString()
        : number.toFixed(2);
}


// ==========================================
// 7. START EVERYTHING
// ==========================================

loadItemData();
