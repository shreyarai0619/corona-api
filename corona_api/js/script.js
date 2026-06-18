let allCountries = [];

// Fetch and display COVID data
async function loadCovidData() {
    const loading = document.getElementById("loadingSpinner");
    loading.classList.add("active");

    try {
        // Fetch global data
        const globalResponse = await fetch("https://disease.sh/v3/covid-19/all");
        const globalData = await globalResponse.json();
        displayGlobalStats(globalData);

        // Fetch countries data
        const countriesResponse = await fetch("https://disease.sh/v3/covid-19/countries");
        allCountries = await countriesResponse.json();

        // Sort by cases by default
        allCountries.sort((a, b) => b.cases - a.cases);

        displayCountries(allCountries);
        updateLastUpdated();

        loading.classList.remove("active");

    } catch (error) {
        console.error("Error loading data:", error);
        loading.classList.remove("active");
        showError("Failed to load data. Please try again later.");
    }
}

// Display global statistics
function displayGlobalStats(data) {
    document.getElementById("globalCases").textContent = data.cases.toLocaleString();
    document.getElementById("globalRecovered").textContent = data.recovered.toLocaleString();
    document.getElementById("globalDeaths").textContent = data.deaths.toLocaleString();
    document.getElementById("globalActive").textContent = data.active.toLocaleString();
}

// Display countries data in table
function displayCountries(countries) {
    const tableBody = document.getElementById("tableBody");
    const noResults = document.getElementById("noResults");

    if (countries.length === 0) {
        tableBody.innerHTML = "";
        noResults.classList.add("active");
        return;
    }

    noResults.classList.remove("active");

    tableBody.innerHTML = countries.map(country => `
        <tr>
            <td>
                <img src="${country.countryInfo?.flag || ''}" alt="${country.country}" onerror="this.style.display='none'">
            </td>
            <td>${country.country}</td>
            <td>${country.cases.toLocaleString()}</td>
            <td>${country.recovered.toLocaleString()}</td>
            <td>${country.deaths.toLocaleString()}</td>
            <td>${country.active.toLocaleString()}</td>
            <td>${country.casesPerOneMillion ? country.casesPerOneMillion.toLocaleString() : 'N/A'}</td>
        </tr>
    `).join("");
}

// Search functionality
document.getElementById("searchInput").addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filtered = allCountries.filter(country =>
        country.country.toLowerCase().includes(searchTerm)
    );
    displayCountries(filtered);
});

// Sort functionality
document.getElementById("sortSelect").addEventListener("change", (e) => {
    const sortBy = e.target.value;
    const sorted = [...allCountries].sort((a, b) => {
        return b[sortBy] - a[sortBy];
    });
    displayCountries(sorted);
});

// Update last updated time
function updateLastUpdated() {
    const now = new Date();
    const timeString = now.toLocaleString();
    document.getElementById("lastUpdated").textContent = timeString;
}

// Show error message
function showError(message) {
    const noResults = document.getElementById("noResults");
    noResults.textContent = message;
    noResults.classList.add("active");
}

// Load data on page load
loadCovidData();

// Refresh data every 5 minutes
setInterval(loadCovidData, 5 * 60 * 1000);