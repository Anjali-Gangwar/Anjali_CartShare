# CartShare - Collaborative Shopping Ecosystem

## Overview
CartShare is a real-time collaborative shopping cart web application designed for shared living spaces, office teams, and travel groups. Users can create or join unique rooms, add or remove items together, track live activity logs across browser tabs, and print an audit-ready receipt.

## Features Implemented
- **Room Creation & Joining:** Users enter their name and a unique room code to collaborate.
- **Real-Time Multi-Tab Sync:** Uses HTML5 `localStorage` and the `storage` event listener to sync cart updates across open browser tabs instantly.
- **Free Shipping Tracker:** Dynamic progress bar tracking the $75.00 free delivery threshold.
- **Live Activity Log:** Tracks who added or removed items with timestamps.
- **Printable Receipt:** Clean, print-formatted receipt generated using CSS `@media print`.
- **Responsive UI:** Built with HTML5, CSS3, and Bootstrap 5 for mobile and desktop compatibility.

## How to Run Locally
1. Download or clone this repository (`FullName_CartShare`).
2. Open the folder and double-click `index.html` to launch it in any modern web browser.
3. Open the same URL in a second browser tab, enter a different username with the **same Room Code**, and test real-time cart syncing.
