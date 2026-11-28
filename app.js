
// =====================================
// SUPABASE CONFIGURATION
// =====================================

const SUPABASE_URL = "https://mokjbshrwitinabzudrt.supabase.co";

const SUPABASE_KEY = "sb_publishable_EBjXonUcfYLRLQQNw1bV0A_kPaSJ0KN";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// =====================================
// CARS SYSTEM
// =====================================

let allCars = [];
let currentCategory = "All";

async function loadCars() {
  const carList = document.getElementById("carList");

  try {
    const { data, error } = await supabaseClient
      .from("cars")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (error) throw error;

    allCars = data || [];

    allCars.sort((a, b) =>
      new Date(b.created_at) - new Date(a.created_at)
    );

    if (typeof updateLatestCars === "function") {
      updateLatestCars();
    }

    searchCars();

  } catch (error) {
    console.error("Loading cars failed:", error);

    if (carList) {
      carList.textContent = "Unable to load cars.";
    }
  }
}

function filterCars(category) {
  currentCategory = category;
  searchCars();
}


// =====================================
// OPEN CAR DETAILS
// =====================================

function openCarDetails(car) {
  if (!car || !car.id) {
    alert("Car details unavailable.");
    return;
  }

  const url = new URL("view-car-details.html", window.location.href);
  url.searchParams.set("id", String(car.id));

  window.open(url.href, "_blank", "noopener");
}


// =====================================
// SEARCH AND DISPLAY CARS
// =====================================

function searchCars() {
  const carList = document.getElementById("carList");
  const searchInput = document.getElementById("carSearch");

  if (!carList) return;

  const searchText = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  carList.innerHTML = "";

  const filteredCars = allCars.filter(car => {
    const matchesCategory =
      currentCategory === "All" ||
      (car.category || "Trending Cars") === currentCategory;

    const matchesSearch =
      (car.name || "").toLowerCase().includes(searchText);

    return matchesCategory && matchesSearch;
  });

  if (filteredCars.length === 0) {
    carList.textContent = "No cars found.";
    return;
  }

  filteredCars.forEach((car, index) => {
    const card = document.createElement("div");
    card.className = "car-card";

    const image = document.createElement("img");
    image.src = car.image_url;
    image.alt = car.name || "Car";
    image.loading = "lazy";
    image.style.cursor = "pointer";
    image.onclick = () => openCarDetails(car);

    if (index === 0 && currentCategory === "All" && !searchText) {
      const newBadge = document.createElement("span");
      newBadge.textContent = "NEW ARRIVAL";
      newBadge.className = "new-arrival-badge";
      card.appendChild(newBadge);
    }

    const name = document.createElement("h3");
    name.textContent = car.name;
    name.style.cursor = "pointer";
    name.onclick = () => openCarDetails(car);

    const oldPrice = document.createElement("p");
    oldPrice.textContent = "PKR " + car.original_price;
    oldPrice.style.textDecoration = "line-through";

    const price = document.createElement("h3");
    price.textContent = "PKR " + car.price;

    const description = document.createElement("p");
    description.textContent = car.description || "";

    const detailsButton = document.createElement("button");
    detailsButton.textContent = "VIEW DETAILS";
    detailsButton.onclick = () => openCarDetails(car);

    const button = document.createElement("button");
    button.textContent = "ADD TO CART";
    button.onclick = () => addToCart(car);

    card.append(
      image,
      name,
      oldPrice,
      price,
      description,
      detailsButton,
      button
    );

    carList.appendChild(card);
  });
}


// =====================================
// CPM ACCOUNTS SYSTEM
// =====================================

let allAccounts = [];

async function loadAccounts() {
  const accountList = document.getElementById("accountList");

  if (!accountList) return;

  accountList.textContent = "Loading CPM accounts...";

  try {
    const { data, error } = await supabaseClient
      .from("accounts")
      .select("id, name, price, description, video_url, created_at")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    allAccounts = data || [];
    searchAccounts();

  } catch (error) {
    console.error("Loading accounts failed:", error);

    accountList.textContent =
      "Unable to load accounts. Please try again later.";
  }
}


function searchAccounts() {
  const accountList = document.getElementById("accountList");
  const searchInput = document.getElementById("accountSearch");

  if (!accountList) return;

  const searchText = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  accountList.innerHTML = "";

  const filteredAccounts = allAccounts.filter(account => {
    const name = (account.name || "").toLowerCase();
    const description = (account.description || "").toLowerCase();

    return (
      name.includes(searchText) ||
      description.includes(searchText)
    );
  });

  if (filteredAccounts.length === 0) {
    accountList.textContent = "No CPM accounts available.";
    return;
  }

  filteredAccounts.forEach(account => {
    const card = document.createElement("div");
    card.className = "account-card";

    const name = document.createElement("h3");
    name.textContent = account.name || "CPM Account";

    const price = document.createElement("h3");
    price.textContent = "PKR " + account.price;

    const description = document.createElement("p");
    description.textContent = account.description || "";

    card.append(name, price, description);

    if (account.video_url) {
      const video = document.createElement("video");

      video.className = "account-video";
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.muted = true;
      video.src = account.video_url;

      card.appendChild(video);

    } else {
      const noVideo = document.createElement("p");
      noVideo.textContent = "Video not available.";
      card.appendChild(noVideo);
    }

    // ACCOUNT ADD TO CART
    const addButton = document.createElement("button");

    addButton.textContent = "ADD TO CART";
    addButton.onclick = () => addAccountToCart(account);

    card.appendChild(addButton);

    // ACCOUNT ORDER
    const orderButton = document.createElement("button");

    orderButton.textContent = "ORDER ACCOUNT";
    orderButton.onclick = () => {
      orderAccountOnWhatsApp(account.name, account.price);
    };

    card.appendChild(orderButton);

    accountList.appendChild(card);
  });
}


// =====================================
// ACCOUNT WHATSAPP ORDER
// =====================================

function orderAccountOnWhatsApp(accountName, accountPrice) {
  const phone = "923196603839";

  const message =
    "Hello ELITE CPM GARAGE!\n\n" +
    "I want to order this CPM account:\n" +
    "Account: " + accountName + "\n" +
    "Price: PKR " + accountPrice + "\n\n" +
    "Please send me the payment details.";

  window.open(
    "https://wa.me/" + phone +
    "?text=" + encodeURIComponent(message),
    "_blank"
  );
}


// =====================================
// CAR WHATSAPP ORDER
// =====================================

function orderOnWhatsApp(carName, carPrice) {
  const phone = "923196603839";

  const message = `Hello ELITE CPM GARAGE!

I want to pay for this car: ${carName}
Price: PKR ${carPrice}

Please send me your account details.`;

  window.open(
    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
    "_blank"
  );
}


// =====================================
// SHOPPING CART
// =====================================

let cart = [];

try {
  cart = JSON.parse(
    localStorage.getItem("eliteCart") || "[]"
  );

  if (!Array.isArray(cart)) cart = [];

} catch (error) {
  cart = [];
}


function saveCart() {
  localStorage.setItem(
    "eliteCart",
    JSON.stringify(cart)
  );
}


// =====================================
// ADD CAR TO CART
// =====================================

function addToCart(car) {
  const existing = cart.find(item =>
    String(item.id) === String(car.id) &&
    (item.type || "car") === "car"
  );

  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;

  } else {
    cart.push({
      ...car,
      type: "car",
      quantity: 1
    });
  }

  saveCart();
  updateCart();

  alert("Car added to cart!");
}


// =====================================
// ADD ACCOUNT TO CART
// =====================================

function addAccountToCart(account) {
  const existing = cart.find(item =>
    String(item.id) === String(account.id) &&
    item.type === "account"
  );

  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;

  } else {
    cart.push({
      id: account.id,
      name: account.name || "CPM Account",
      price: account.price,
      type: "account",
      quantity: 1
    });
  }

  saveCart();
  updateCart();

  alert("CPM Account added to cart!");
}


// =====================================
// SHOW CART
// =====================================

function showCart() {
  const box = document.getElementById("cartBox");

  if (!box) return;

  box.style.display =
    box.style.display === "none" ? "block" : "none";

  updateCart();

  // Bring cart into view when opened
  if (box.style.display === "block") {
    box.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }
}


// =====================================
// UPDATE CART + FLOATING CART COUNTER
// =====================================

function updateCart() {
  const count = document.getElementById("cartCount");
  const floatingCount = document.getElementById("floatingCartCount");
  const items = document.getElementById("cartItems");
  const totalElement = document.getElementById("cartTotal");

  const totalItems = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  // Normal cart counter
  if (count) {
    count.textContent = totalItems;
  }

  // Floating cart counter
  if (floatingCount) {
    floatingCount.textContent = totalItems;
  }

  if (!items || !totalElement) return;

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * (Number(item.quantity) || 1),
    0
  );

  items.innerHTML = "";

  cart.forEach((item, index) => {
    const row = document.createElement("p");

    const typeLabel =
      item.type === "account" ? "Account" : "Car";

    row.textContent =
      "[" + typeLabel + "] " +
      item.name + " x" + (item.quantity || 1) +
      " - PKR " +
      Number(item.price) * (item.quantity || 1);

    const remove = document.createElement("button");
    remove.textContent = "Remove";

    remove.onclick = () => {
      cart.splice(index, 1);
      saveCart();
      updateCart();
    };

    row.appendChild(remove);
    items.appendChild(row);
  });

  totalElement.textContent = total;
}


// =====================================
// CHECKOUT
// =====================================

function checkoutCart() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const order = cart.map(item => {
    const typeLabel =
      item.type === "account" ? "CPM Account" : "Car";

    return (
      typeLabel + ": " + item.name +
      " x" + (item.quantity || 1) +
      " - PKR " +
      Number(item.price) * (item.quantity || 1)
    );
  }).join("\n");

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * (Number(item.quantity) || 1),
    0
  );

  const message =
    "Hello ELITE CPM GARAGE!\n\nMy order:\n" +
    order +
    "\n\nTotal: PKR " + total;

  window.open(
    "https://wa.me/923196603839?text=" +
    encodeURIComponent(message),
    "_blank"
  );
}


// =====================================
// CHOOSE ORDER METHOD
// =====================================

function chooseOrderMethod() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const popup = document.createElement("div");

  popup.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.8);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 99999;
  `;

  popup.innerHTML = `
    <div style="
      background: #191919;
      padding: 25px;
      border-radius: 15px;
      text-align: center;
      width: 85%;
      max-width: 350px;
      border: 1px solid #2589ff;
    ">

      <h2 style="color:#65b5ff; margin-bottom:20px;">
        Choose Order Method
      </h2>

      <button id="zbWhatsApp" style="
        display:block;
        width:100%;
        padding:14px;
        margin-bottom:12px;
        background:#25D366;
        color:white;
        border:0;
        border-radius:8px;
        font-weight:bold;
      ">WhatsApp</button>

      <button id="zbTikTok" style="
        display:block;
        width:100%;
        padding:14px;
        background:#333;
        color:white;
        border:0;
        border-radius:8px;
        font-weight:bold;
      ">TikTok</button>

      <button id="closeOrderPopup" style="
        display:block;
        width:100%;
        padding:10px;
        margin-top:12px;
        background:#555;
        color:white;
        border:0;
        border-radius:8px;
      ">CANCEL</button>

    </div>
  `;

  document.body.appendChild(popup);

  popup.querySelector("#zbWhatsApp").onclick = function() {
    popup.remove();
    checkoutCart();
  };

  popup.querySelector("#zbTikTok").onclick = function() {
    popup.remove();

    window.open(
      "https://www.tiktok.com/@elitecpmgarage",
      "_blank"
    );
  };

  popup.querySelector("#closeOrderPopup").onclick = function() {
    popup.remove();
  };
}


// =====================================
// WEBSITE STARTUP
// =====================================

document.addEventListener("DOMContentLoaded", () => {
  loadCars();
  loadAccounts();
  updateCart();
});
// =====================================
// FLOATING CART COUNTER
// =====================================

function updateFloatingCartCount() {
  const floatingCount =
    document.getElementById("floatingCartCount");

  const totalItems = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  if (floatingCount) {
    floatingCount.textContent = totalItems;
  }
}


// =====================================
// OPEN CART IN A NEW TAB
// =====================================

function openCartPage() {
  const cartWindow = window.open("", "_blank");

  if (!cartWindow) {
    alert("Please allow pop-ups for this website.");
    return;
  }

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * (Number(item.quantity) || 1),
    0
  );

  const rows = cart.map((item, index) => `
    <div class="item">
      <h3>${escapeCartText(item.name)}</h3>
      <p>Type: ${item.type === "account" ? "CPM Account" : "Car"}</p>
      <p>Quantity: ${Number(item.quantity) || 1}</p>
      <p>Price: PKR ${Number(item.price) * (Number(item.quantity) || 1)}</p>
      <button onclick="removeCartItem(${index})">Remove</button>
    </div>
  `).join("");

  cartWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>ELITE CPM GARAGE - My Cart</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body {
          background: #080812;
          color: white;
          font-family: Arial, sans-serif;
          padding: 20px;
        }
        h1 { color: #168cff; }
        .item {
          background: #151527;
          border: 1px solid #263c70;
          border-radius: 12px;
          padding: 16px;
          margin: 15px 0;
        }
        button {
          background: #ff35b8;
          color: white;
          border: 0;
          padding: 10px 16px;
          border-radius: 7px;
          cursor: pointer;
        }
        .total {
          font-size: 22px;
          color: #55b5ff;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <h1>ELITE CPM GARAGE</h1>
      <h2>MY SHOPPING CART</h2>
      <div id="items">${rows || "<p>Your cart is empty.</p>"}</div>
      <p class="total">Total: PKR ${total}</p>
      <button onclick="window.opener.checkoutCart(); window.close();">
        PROCEED TO CHECKOUT
      </button>
      <script>
        function removeCartItem(index) {
          if (window.opener && !window.opener.closed) {
            window.opener.removeCartItemFromCart(index);
            window.location.reload();
          }
        }
      <\/script>
    </body>
    </html>
  `);

  cartWindow.document.close();
}


// Safely display item names
function escapeCartText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}


// Remove item from the original cart
function removeCartItemFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCart();
}
