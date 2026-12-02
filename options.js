const apiForm = document.getElementById("api-form");
const apiKeyInput = document.getElementById("api-key");
const apiSecretInput = document.getElementById("api-secret");
const statusMessage = document.getElementById("status");

// Load saved settings when the page opens
chrome.storage.local.get(
    ["apiKey", "apiSecret"],
    (settings) => {
        apiKeyInput.value = settings.apiKey || "";
        apiSecretInput.value = settings.apiSecret || "";
    }
);

// Save settings when the form is submitted
apiForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const apiKey = apiKeyInput.value.trim();
    const apiSecret = apiSecretInput.value.trim();

    chrome.storage.local.set(
        {
            apiKey: apiKey,
            apiSecret: apiSecret
        },
        () => {
            statusMessage.textContent = "Settings saved successfully!";
        }
    );
});
