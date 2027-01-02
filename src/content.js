async function getApiCredentials()
{
    return new Promise((resolve, reject) => {
        chrome.storage.local.get(["apiKey", "apiSecret"],(settings) => {
                if(chrome.runtime.lastError)
                {
                    reject(chrome.runtime.lastError);
                    return;
                }
                if(!settings.apiKey || !settings.apiSecret)
                {
                    reject(new Error("API credentials are missing."));
                    return;
                }
                resolve({apiKey: settings.apiKey, apiSecret: settings.apiSecret});
            }
        );
    });
}


// generate sha-512 api signatures
async function generateApiSignature(methodName, params, secret)
{
    const randomBytes = crypto.getRandomValues(new Uint8Array(3));
    const rand = Array.from(randomBytes).map(byte => byte.toString(16).padStart(2, "0")).join("");

    const sortedParams = Object.keys(params).sort().map(key => `${key}=${params[key]}`).join("&");
    const signatureString = `${rand}/${methodName}?${sortedParams}#${secret}`;

    const encoder = new TextEncoder();
    const data = encoder.encode(signatureString);

    const hashBuffer = await crypto.subtle.digest("SHA-512", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(byte => byte.toString(16).padStart(2, "0")).join("");
    return rand + hashHex;
}


async function getOnlineFriends() 
{
    const credentials = await getApiCredentials();
    const params = {apiKey: credentials.apiKey, onlyOnline: true, time: Math.floor(Date.now() / 1000)};
    const apiSig = await generateApiSignature("user.friends", params, credentials.apiSecret);
    const requestParams = new URLSearchParams({ ...params, apiSig: apiSig});

    const url = `https://codeforces.com/api/user.friends?${requestParams}`;

    const response = await fetch(url);
    const data = await response.json();
    if(data.status !== "OK")
    {
        throw new Error(data.comment || "Codeforces API request failed");
    }
    return data.result;
}


// adjust slider position
const personalSidebar = document.querySelector(".personal-sidebar");
const accountBox = personalSidebar?.closest(
    "div.roundbox.sidebox.borderTopRound"
);

if(accountBox)
{
    const friendsBox = document.createElement("div");
    friendsBox.id = "cf-online-friends";
    friendsBox.className = "roundbox sidebox borderTopRound";

    friendsBox.innerHTML = `
        <div class="caption titled">
            → Online friends
        </div>

        <div class="cf-friends-content">
            <div class="cf-friends-list">
                tourist
            </div>
        </div>
    `;
    accountBox.insertAdjacentElement("afterend", friendsBox);
}


// getting users info and sorting it
async function getUsersInfo(handles)
{
    const params = new URLSearchParams({handles: handles.join(";")});

    const url = `https://codeforces.com/api/user.info?${params}`;
    const response = await fetch(url);
    const data = await response.json();

    const users = data.result;
    users.sort((a, b) => b.rating - a.rating);
    return users;
}


// colors for each friend
function getRankColor(user)
{
    if(user.rating == null) return "#A0A0A0";

    if(user.rating < 1200) return "#808080";
    if(user.rating < 1400) return "#008000";
    if(user.rating < 1600) return "#03A89E";
    if(user.rating < 1900) return "#0000FF";
    if(user.rating < 2100) return "#AA00AA";
    if(user.rating < 2400) return "#FF8C00";
    return "#FF0000";
}


// render friends data
function renderUsers(users)
{
    const friendsList = document.querySelector("#cf-online-friends .cf-friends-list");

    if(!friendsList)
    {
        return;
    }

    friendsList.innerHTML = "";

    users.forEach((user) => {
        const friendRow = document.createElement("div");
        friendRow.className = "cf-friend-row";

        const onlineDot = document.createElement("span");
        onlineDot.className = "cf-online-dot";
        const handleLink = document.createElement("a");
        handleLink.className = "cf-friend-handle";
        handleLink.href = `https://codeforces.com/profile/${encodeURIComponent(user.handle)}`;

        const rating = user.rating;
        const rankColor = getRankColor(user);
        if(rankColor !== null)
        {
            handleLink.style.color = rankColor;
        }
        if(rating >= 4000)
        {
            const firstLetter = document.createElement("span");
            firstLetter.className = "cf-tourist-first-letter";
            firstLetter.textContent = user.handle[0];

            handleLink.appendChild(firstLetter);
            handleLink.appendChild(document.createTextNode(user.handle.slice(1)));
        }else if(rating >= 3000)
        {
            const firstLetter = document.createElement("span");
            firstLetter.className = "cf-legendary-first-letter";
            firstLetter.textContent = user.handle[0];

            handleLink.appendChild(firstLetter);
            handleLink.appendChild(document.createTextNode(user.handle.slice(1)));
        }else
        {
            handleLink.textContent = user.handle;
        }
        friendRow.appendChild(onlineDot);
        friendRow.appendChild(handleLink);
        friendsList.appendChild(friendRow);
    });
}


function showFriendsMessage(message)
{
    const friendsList = document.querySelector("#cf-online-friends .cf-friends-list");

    if(!friendsList) return;

    friendsList.innerHTML = "";
    const messageElement = document.createElement("div");
    messageElement.className = "cf-friends-message";
    messageElement.textContent = message;
    friendsList.appendChild(messageElement);
}


function getErrorMessage(error)
{
    const message = error.message.toLowerCase();
    if(message.includes("credentials are missing"))
    {
        return "Please configure your API credentials.";
    }
    if(message.includes("signature") || message.includes("authenticated") || message.includes("api key"))
    {
        return "Invalid API credentials. Please check your settings.";
    }
    if(message.includes("failed to fetch"))
    {
        return "Unable to connect to Codeforces.";
    }
    return "Something went wrong. Please try again later.";
}


const REFRESH_INTERVAL = 5 * 60 * 1000;
let lastLoadTime = 0;
let friendsLoaded = false;
let refreshTimer;


// refresh only while the tab is visible, right away if the list is already outdated
function scheduleRefresh()
{
    clearTimeout(refreshTimer);
    if(document.hidden) return;

    const delay = Math.max(0, lastLoadTime + REFRESH_INTERVAL - Date.now());
    refreshTimer = setTimeout(loadFriends, delay);
}


// get the actual ui
async function loadFriends()
{
    lastLoadTime = Date.now();
    scheduleRefresh();

    try
    {
        const handles = await getOnlineFriends();

        if(handles.length === 0)
        {
            showFriendsMessage("No friends online right now.");
            friendsLoaded = true;
            return;
        }

        const users = await getUsersInfo(handles);
        renderUsers(users);
        friendsLoaded = true;

    }catch(error)
    {
        console.error("Failed to load friends:", error);
        // keep the current list if a refresh fails
        if(!friendsLoaded)
        {
            showFriendsMessage(getErrorMessage(error));
        }
    }
}

if(accountBox)
{
    showFriendsMessage("Loading friends...");
    document.addEventListener("visibilitychange", scheduleRefresh);
    loadFriends();
}
