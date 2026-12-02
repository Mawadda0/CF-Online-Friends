# CF Online Friends

A lightweight browser extension that displays your currently online Codeforces friends directly in the Codeforces sidebar.

## Features

- Displays your online Codeforces friends.
- Sorts friends by rating in descending order.
- Uses Codeforces rank colors for usernames.
- Shows a green indicator next to each online friend.
- Opens a friend's Codeforces profile when clicking their handle.
- Supports unrated users.
- Keeps your API credentials locally in your browser.

## Preview

<p align="center">
  <img src="screenshots/extension-sidebar.png" width="300" alt="Online Friends Sidebar">
  <img src="screenshots/extension-settings.png" width="300" alt="Extension Settings">
</p>

## Installation

You can install the extension locally using your browser's Developer Mode.

### 1. Download the repository

Clone the repository using Git:

```bash
git clone https://github.com/Mawadda0/CF-Online-Friends.git
```

Alternatively, download the repository as a ZIP file from GitHub and extract it.

### 2. Open the extensions page

If you are using **Brave**, open:

```text
brave://extensions
```

If you are using **Google Chrome**, open:

```text
chrome://extensions
```

You can also navigate to the Extensions page through your browser's settings.

### 3. Enable Developer Mode

Enable the **Developer mode** toggle in the top-right corner of the Extensions page.

This allows you to load and test extensions directly from their source code without publishing them to the Chrome Web Store.

### 4. Load the extension

1. Click the **Load unpacked** button.
2. Navigate to the directory where you downloaded or cloned the repository.
3. Select the project's root directory — the folder containing `manifest.json`.
4. Click **Select Folder**.

The extension should now appear in your installed extensions list.

### 5. Pin the extension

In Brave or Chrome:

1. Click the Extensions puzzle-piece icon next to the address bar.
2. Find **CF Online Friends**.
3. Click the pin icon to keep it visible in the browser toolbar.

## Codeforces API Setup

CF Online Friends uses the Codeforces API to retrieve your online friends.

### 1. Generate your API credentials

1. Log in to your Codeforces account.
2. Open the official API settings page:

   https://codeforces.com/settings/api

3. Generate an API Key and API Secret if you do not already have them.
4. Keep both values private.

Your API Key identifies your API credentials, while your API Secret is used to generate the request signature.

### 2. Configure the extension

1. Click the **CF Online Friends** icon in your browser toolbar.
2. The extension's settings popup will open.
3. Enter your Codeforces API Key in the API Key field.
4. Enter your Codeforces API Secret in the API Secret field.
5. Click **Save Settings**.

Your credentials will be stored locally using the browser's `chrome.storage.local` API.

You only need to configure these credentials once per browser profile.

### Important

- Never share your API Secret publicly.
- Do not commit your API credentials to GitHub.
- Do not hardcode your personal credentials into the extension's source code.
- Each user should generate and configure their own credentials.

## Usage

1. Open any page on Codeforces:

   https://codeforces.com

2. Make sure you are logged in to your Codeforces account.
3. Look for the **Online Friends** section in the right sidebar, below your account information.
4. Your currently online friends will appear there, sorted by rating.

Clicking a username opens that user's Codeforces profile.

The list is loaded when the Codeforces page is opened or refreshed.

## Troubleshooting

### The friends list does not appear

- Make sure you are logged in to Codeforces.
- Check that your API Key and API Secret are configured correctly.
- Refresh the Codeforces page.
- Open the browser's extension management page and check for errors.

### The extension shows an authentication error

Make sure your API credentials are correct and that you generated them from your own Codeforces account.

## Documentation & References

The following documentation and resources were used during the development of this project:

- [Codeforces API Documentation](https://codeforces.com/apiHelp)
- [Codeforces API Settings](https://codeforces.com/settings/api)
- [Chrome Extensions Documentation](https://developer.chrome.com/docs/extensions/)
- [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage)
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
