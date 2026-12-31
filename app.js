let currentUser = "";
let currentRoom = "";
const FREE_SHIPPING_GOAL = 75.0;

// DOM Elements
const joinSection = document.getElementById("joinSection");
const workspaceSection = document.getElementById("workspaceSection");
const roomHeaderInfo = document.getElementById("roomHeaderInfo");
const joinForm = document.getElementById("joinForm");
const addItemForm = document.getElementById("addItemForm");

// Generate Random Room Code
document.getElementById("generateCodeBtn").addEventListener("click", () => {
  const randomCode = "CART" + Math.floor(100 + Math.random() * 900);
  document.getElementById("roomCodeInput").value = randomCode;
});

// Join Room
joinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  currentUser = document.getElementById("userNameInput").value.trim();
  currentRoom = document.getElementById("roomCodeInput").value.trim().toUpperCase();

  if (!currentUser || !currentRoom) return;

  // Initialize Room Storage if not exists
  if (!localStorage.getItem(getStorageKey())) {
    saveRoomData({ items: [], logs: [] });
  }

  addLog(`${currentUser} joined the room.`);
  enterWorkspace();
});

// Leave Room
document.getElementById("leaveRoomBtn").addEventListener("click", () => {
  addLog(`${currentUser} left the room.`);
  currentUser = "";
  currentRoom = "";
  workspaceSection.classList.add("d-none");
  roomHeaderInfo.classList.add("d-none");
  joinSection.classList.remove("d-none");
});

function enterWorkspace() {
  joinSection.classList.add("d-none");
  workspaceSection.classList.remove("d-none");
  roomHeaderInfo.classList.remove("d-none");

  document.getElementById("displayRoomCode").textContent = currentRoom;
  document.getElementById("displayUserName").textContent = currentUser;
  document.getElementById("receiptRoomCode").textContent = currentRoom;
  document.getElementById("receiptDate").textContent = new Date().toLocaleDateString();

  renderRoom();
}

function getStorageKey() {
  return `cartshare_room_${currentRoom}`;
}

function getRoomData() {
  const data = localStorage.getItem(getStorageKey());
  return data ? JSON.parse(data) : { items: [], logs: [] };
}

function saveRoomData(data) {
  localStorage.setItem(getStorageKey(), JSON.stringify(data));
}

function addLog(message) {
  const data = getRoomData();
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  data.logs.unshift({ message, time });
  saveRoomData(data);
  renderRoom();
}

// Add Item to Shared Cart
addItemForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("itemName").value.trim();
  const price = parseFloat(document.getElementById("itemPrice").value);
  const qty = parseInt(document.getElementById("itemQty").value);

  const data = getRoomData();
  data.items.push({
    id: Date.now(),
    name,
    price,
    qty,
    addedBy: currentUser
  });

  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  data.logs.unshift({ message: `${currentUser} added ${qty}x ${name} ($${(price * qty).toFixed(2)})`, time });

  saveRoomData(data);
  addItemForm.reset();
  document.getElementById("itemQty").value = 1;
  renderRoom();
});

// Remove Item
function removeItem(id) {
  const data = getRoomData();
  const item = data.items.find(i => i.id === id);
  data.items = data.items.filter(i => i.id !== id);

  if (item) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    data.logs.unshift({ message: `${currentUser} removed ${item.name}`, time });
  }

  saveRoomData(data);
  renderRoom();
}

// Render Cart & Logs
function renderRoom() {
  if (!currentRoom) return;
  const data = getRoomData();
  const tbody = document.getElementById("cartTableBody");
  const logList = document.getElementById("activityLogList");

  let total = 0;

  if (data.items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Cart is empty. Add items above!</td></tr>`;
  } else {
    tbody.innerHTML = data.items.map(item => {
      const subtotal = item.price * item.qty;
      total += subtotal;
      return `
        <tr>
          <td class="fw-semibold">${item.name}</td>
          <td><span class="badge bg-secondary">${item.addedBy}</span></td>
          <td>$${item.price.toFixed(2)}</td>
          <td>${item.qty}</td>
          <td class="fw-bold">$${subtotal.toFixed(2)}</td>
          <td class="no-print">
            <button onclick="removeItem(${item.id})" class="btn btn-sm btn-outline-danger">Remove</button>
          </td>
        </tr>
      `;
    }).join("");
  }

  // Update Total & Free Shipping Progress
  document.getElementById("cartTotal").textContent = total.toFixed(2);
  const percent = Math.min((total / FREE_SHIPPING_GOAL) * 100, 100);
  const progressBar = document.getElementById("thresholdProgress");
  progressBar.style.width = percent + "%";
  
  if (total >= FREE_SHIPPING_GOAL) {
    document.getElementById("thresholdText").textContent = `$${total.toFixed(2)} / $75.00 (Free Shipping Unlocked! 🎉)`;
  } else {
    document.getElementById("thresholdText").textContent = `$${total.toFixed(2)} / $75.00 ($${(FREE_SHIPPING_GOAL - total).toFixed(2)} away)`;
  }

  // Render Activity Log
  if (data.logs.length === 0) {
    logList.innerHTML = `<p class="text-muted small">No activity yet.</p>`;
  } else {
    logList.innerHTML = data.logs.map(log => `
      <div class="activity-item">
        <div>${log.message}</div>
        <div class="activity-time">${log.time}</div>
      </div>
    `).join("");
  }
}

// Real-Time Sync Across Browser Tabs
window.addEventListener("storage", (event) => {
  if (currentRoom && event.key === getStorageKey()) {
    renderRoom();
  }
});