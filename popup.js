// Popup script for Token Extractor

const targetUrlInput = document.getElementById('targetUrl');
const getTokenBtn = document.getElementById('getTokenBtn');
const stopBtn = document.getElementById('stopBtn');
const statusDiv = document.getElementById('status');
const tokenDisplay = document.getElementById('tokenDisplay');
const tokenValue = document.getElementById('tokenValue');
const copyBtn = document.getElementById('copyBtn');

// Update UI based on current state
function updateUI(state) {
  if (state.capturedToken) {
    // Token was captured
    showStatus('Token captured successfully!', 'success');
    tokenValue.textContent = state.capturedToken;
    tokenDisplay.classList.add('visible');
    getTokenBtn.style.display = 'block';
    stopBtn.style.display = 'none';
    getTokenBtn.disabled = false;

    // Auto-copy to clipboard
    copyToClipboard(state.capturedToken, true);
  } else if (state.isListening) {
    // Currently listening
    showStatus(
      `<div class="listening-indicator">
        <span class="pulse"></span>
        <span>Listening for tokens on: ${state.targetUrlPattern}</span>
      </div>`,
      'info'
    );
    getTokenBtn.style.display = 'none';
    stopBtn.style.display = 'block';
    tokenDisplay.classList.remove('visible');
  } else {
    // Idle state
    getTokenBtn.style.display = 'block';
    stopBtn.style.display = 'none';
    getTokenBtn.disabled = false;
  }
}

function showStatus(message, type) {
  statusDiv.innerHTML = message;
  statusDiv.className = 'status ' + type;
}

function hideStatus() {
  statusDiv.className = 'status';
  statusDiv.innerHTML = '';
}

async function copyToClipboard(text, isAuto = false) {
  try {
    await navigator.clipboard.writeText(text);
    if (isAuto) {
      showStatus('Token captured and copied to clipboard!', 'success');
    } else {
      showStatus('Copied to clipboard!', 'success');
    }
  } catch (err) {
    console.error('Failed to copy:', err);
    if (!isAuto) {
      showStatus('Failed to copy to clipboard', 'error');
    }
  }
}

// Get Token button click
getTokenBtn.addEventListener('click', async () => {
  const url = targetUrlInput.value.trim();

  if (!url) {
    showStatus('Please enter a URL', 'error');
    return;
  }

  // Validate URL format
  let targetUrl = url;
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    targetUrl = 'https://' + url;
  }

  try {
    new URL(targetUrl);
  } catch (e) {
    showStatus('Please enter a valid URL', 'error');
    return;
  }

  // Clear previous token display
  tokenDisplay.classList.remove('visible');

  // Start listening
  chrome.runtime.sendMessage(
    { action: 'startListening', url: targetUrl },
    (response) => {
      if (response && response.success) {
        updateUI({ isListening: true, targetUrlPattern: targetUrl });

        // Open the target URL in a new tab
        chrome.tabs.create({ url: targetUrl });
      }
    }
  );
});

// Stop button click
stopBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ action: 'stopListening' }, (response) => {
    if (response && response.success) {
      hideStatus();
      updateUI({ isListening: false });
    }
  });
});

// Copy button click
copyBtn.addEventListener('click', () => {
  const token = tokenValue.textContent;
  if (token) {
    copyToClipboard(token);
  }
});

// Listen for token captured message from background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'tokenCaptured') {
    updateUI({ capturedToken: message.token });
  }
});

// Initialize UI on popup open
chrome.runtime.sendMessage({ action: 'getStatus' }, (response) => {
  if (response) {
    if (response.targetUrlPattern) {
      targetUrlInput.value = response.targetUrlPattern;
    }
    updateUI(response);
  }
});
