# Token Extractor Chrome Extension

A Chrome extension that captures Authorization Bearer tokens from network requests.

## Features

- Enter a target URL to monitor
- Automatically captures Bearer tokens from Authorization headers
- Auto-copies captured tokens to clipboard
- Simple, clean UI

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select this folder

## Usage

1. Click the extension icon in Chrome toolbar
2. Enter the target URL (e.g., `api.example.com`)
3. Click "Get Token"
4. A new tab opens - complete the login flow
5. The extension captures the Bearer token automatically
6. Token is copied to clipboard and displayed in the popup

## How It Works

The extension uses Chrome's `webRequest` API to intercept HTTP requests and capture Authorization headers containing Bearer tokens.
