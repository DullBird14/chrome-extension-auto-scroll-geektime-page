# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
This is a Chrome extension that automatically scrolls web pages. It includes:
- A popup UI for controlling scroll speed and starting/stopping
- Content script that performs the actual scrolling
- Storage for persisting settings across sessions

## Architecture
- `manifest.json`: Chrome extension manifest defining permissions, content scripts, and popup
- `popup.html/js`: UI for controlling the extension with speed input and start/stop button
- `content.js`: Main logic that listens for messages and performs scrolling
- `icons/`: Extension icons in various sizes

## Key Implementation Details
- Uses chrome.storage.sync for persisting scroll speed and state
- Content script listens for messages from popup to start/stop scrolling
- Scrolling is implemented with setInterval, calculating distance based on speed
- Extension automatically stops when reaching the bottom of a page
- Enhanced error handling and message passing between popup and content script

## Development Notes
- No build process required - pure HTML/CSS/JavaScript
- Changes can be loaded immediately via Chrome's extension developer mode
- Test by loading the extension and navigating to any webpage
- No automated tests or linting configured
- Recent improvements include:
  * Enhanced message passing with error handling
  * Improved scroll detection logic with position change tracking
  * Prevention of duplicate script loading
  * Better cleanup on page unload
  * More robust scrolling algorithm that works with various page types

## Testing
- The extension works with the provided example.html file which has sufficient content for scrolling
- Test with different scroll speeds to verify functionality
- Verify that scrolling automatically stops at the bottom of the page
- Check that the start/stop button correctly toggles the scrolling state