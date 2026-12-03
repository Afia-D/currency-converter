
// Get HTML Elements
const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");

const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swapBtn");
const resetBtn = document.getElementById("resetBtn");

const result = document.getElementById("result");
const exchangeRate = document.getElementById("exchangeRate");
const updatedTime = document.getElementById("updatedTime");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

// Currency symbols
const currencySymbols = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    AED: "د.إ",
    CAD: "C$",
    AUD: "A$",
    SGD: "S$"
};

// Store conversion history
let history = JSON.parse(localStorage.getItem("conversionHistory")) || [];

// Display amount in selected currency
function formatCurrency(value, currency) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currency,
        maximumFractionDigits: 2
    }).format(value);
}

// Show error message
function showError(message) {
    error.textContent = message;
    error.classList.remove("hidden");
}

// Hide error message
function hideError() {
    error.textContent = "";
    error.classList.add("hidden");
}

// Fetch exchange rate from API
async function getExchangeRate(from, to) {

    const response = await fetch(
        `https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`
    );

    if (!response.ok) {
        throw new Error("Unable to connect to the exchange rate service.");
    }

    const data = await response.json();

    if (data.result !== "success" || !data.rates || !data.rates[to]) {
        throw new Error("Exchange rate is currently unavailable.");
    }

    return data;
}

// Convert Currency
async function convertCurrency() {

    const amount = Number(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    hideError();

    if (amountInput.value.trim() === "" || !Number.isFinite(amount) || amount <= 0) {
        showError("Please enter a valid amount greater than zero.");
        result.textContent = "0.00";
        return;
    }

    loading.classList.remove("hidden");
    convertBtn.disabled = true;
    convertBtn.textContent = "Converting...";

    try {

        const data = await getExchangeRate(from, to);
        const rate = data.rates[to];

        const convertedAmount = amount * rate;

        // Display converted amount
        result.textContent = formatCurrency(convertedAmount, to);

        // Display exchange rate
        exchangeRate.textContent =
            `1 ${from} = ${rate.toFixed(6)} ${to}`;

        // Display API update time
        updatedTime.textContent =
            `Rates last updated: ${data.time_last_update_utc}`;

        // Save conversion in history
        addToHistory(
            amount,
            from,
            convertedAmount,
            to
        );

    } catch (err) {

        showError(err.message || "Something went wrong. Please try again.");
        result.textContent = "0.00";
        exchangeRate.textContent = "Exchange rate unavailable.";

    } finally {

        loading.classList.add("hidden");
        convertBtn.disabled = false;
        convertBtn.textContent = "Convert Now";

    }
}

// Add conversion to history
function addToHistory(amount, from, converted, to) {

    const entry = {
        amount: amount,
        from: from,
        converted: converted,
        to: to,
        date: new Date().toLocaleString()
    };

    history.unshift(entry);

    // Keep only the latest 10 conversions
    history = history.slice(0, 10);

    localStorage.setItem(
        "conversionHistory",
        JSON.stringify(history)
    );

    displayHistory();
}

// Display conversion history
function displayHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {

        historyList.innerHTML =
            '<li class="empty-history">No conversions yet.</li>';

        return;
    }

    history.forEach(item => {

        const li = document.createElement("li");

        li.textContent =
            `${formatCurrency(item.amount, item.from)} → ` +
            `${formatCurrency(item.converted, item.to)} | ${item.date}`;

        historyList.appendChild(li);

    });
}

// Swap currencies
swapBtn.addEventListener("click", () => {

    const temp = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;

    hideError();

    result.textContent = "0.00";
    exchangeRate.textContent =
        `1 ${fromCurrency.value} = -- ${toCurrency.value}`;

    updatedTime.textContent = "Click Convert to get the latest rate.";

});

// Convert button
convertBtn.addEventListener("click", convertCurrency);

// Enter key conversion
amountInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        convertCurrency();
    }

});

// Update rate display when currencies change
fromCurrency.addEventListener("change", () => {

    result.textContent = "0.00";

    exchangeRate.textContent =
        `1 ${fromCurrency.value} = -- ${toCurrency.value}`;

    updatedTime.textContent = "Click Convert to get the latest rate.";

    hideError();

});

toCurrency.addEventListener("change", () => {

    result.textContent = "0.00";

    exchangeRate.textContent =
        `1 ${fromCurrency.value} = -- ${toCurrency.value}`;

    updatedTime.textContent = "Click Convert to get the latest rate.";

    hideError();

});

// Reset application
resetBtn.addEventListener("click", () => {

    amountInput.value = "1";

    fromCurrency.value = "INR";
    toCurrency.value = "USD";

    result.textContent = "0.00";
    exchangeRate.textContent = "1 INR = -- USD";

    updatedTime.textContent =
        "Exchange rates will appear here.";

    hideError();

});

// Clear history
clearHistoryBtn.addEventListener("click", () => {

    history = [];

    localStorage.removeItem("conversionHistory");

    displayHistory();

});

// Load saved history when page opens
displayHistory();
