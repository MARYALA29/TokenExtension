// Background service worker for Token Extractor

let isListening = false;
let targetUrlPattern = null;
let capturedToken = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startListening') {
    targetUrlPattern = message.url;
    isListening = true;
    capturedToken = null;

    // Store state
    chrome.storage.local.set({
      isListening: true,
      targetUrlPattern: targetUrlPattern,
      capturedToken: null
    });

    sendResponse({ success: true });
  } else if (message.action === 'stopListening') {
    isListening = false;
    targetUrlPattern = null;

    chrome.storage.local.set({
      isListening: false,
      targetUrlPattern: null
    });

    sendResponse({ success: true });
  } else if (message.action === 'getStatus') {
    chrome.storage.local.get(['isListening', 'targetUrlPattern', 'capturedToken'], (result) => {
      sendResponse({
        isListening: result.isListening || false,
        targetUrlPattern: result.targetUrlPattern || null,
        capturedToken: result.capturedToken || null
      });
    });
    return true; // Keep channel open for async response
  }

  return true;
});

// Intercept requests and check for Authorization header
chrome.webRequest.onBeforeSendHeaders.addListener(
  (details) => {
    chrome.storage.local.get(['isListening', 'targetUrlPattern'], (result) => {
      if (!result.isListening || !result.targetUrlPattern) {
        return;
      }

      // Check if URL matches the target pattern
      const targetUrl = result.targetUrlPattern.toLowerCase();
      const requestUrl = details.url.toLowerCase();

      // Match if the request URL contains the target domain/pattern
      if (!requestUrl.includes(targetUrl.replace(/^https?:\/\//, '').split('/')[0])) {
        return;
      }

      // Look for Authorization header
      const authHeader = details.requestHeaders.find(
        header => header.name.toLowerCase() === 'authorization'
      );

      if (authHeader && authHeader.value) {
        const token = authHeader.value;

        // Check if it's a Bearer token
        if (token.toLowerCase().startsWith('bearer ')) {
          capturedToken = token;

          // Store the captured token
          chrome.storage.local.set({
            capturedToken: token,
            isListening: false
          });

          // Notify any open popups
          chrome.runtime.sendMessage({
            action: 'tokenCaptured',
            token: token
          }).catch(() => {
            // Popup might not be open, that's fine
          });
        }
      }
    });
  },
  { urls: ['<all_urls>'] },
  ['requestHeaders']
);

// Restore state on service worker startup
chrome.storage.local.get(['isListening', 'targetUrlPattern', 'capturedToken'], (result) => {
  isListening = result.isListening || false;
  targetUrlPattern = result.targetUrlPattern || null;
  capturedToken = result.capturedToken || null;
});
