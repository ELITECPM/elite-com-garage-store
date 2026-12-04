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
      .select("id, name, original_price, price, description, category, image_url, created_at")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (error) throw error;

    allCars = data || [];
    searchCars();

    if (typeof updateLatestCars === "function") {
      updateLatestCars();
    }
  } catch (error) {
    console.error("Loading cars failed:", error);
    if (carList) carList.textContent = "Unable to load cars.";
  }
}

function filterCars(category) {
  currentCategory = category;
  searchCars();
}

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
// DISPLAY CARS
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

  if (!filteredCars.length) {
    carList.textContent = "No cars found.";
    return;
  }

  filteredCars.forEach((car, index) => {
    const card = document.createElement("div");
    card.className = "car-card";

    const image = document.createElement("img");
    image.src = car.image_url || "";
    image.alt = car.name || "Car";
    image.loading = "lazy";
    image.onclick = () => openCarDetails(car);

    if (index === 0 && currentCategory === "All" && !searchText) {
      const badge = document.createElement("span");
      badge.textContent = "NEW ARRIVAL";
      badge.className = "new-arrival-badge";
      card.appendChild(badge);
    }

    const name = document.createElement("h3");
    name.textContent = car.name || "Car";
    name.onclick = () => openCarDetails(car);

    const oldPrice = document.createElement("p");
    oldPrice.textContent = "PKR " + (car.original_price ?? "");
    oldPrice.style.textDecoration = "line-through";

    const price = document.createElement("h3");
    price.textContent = "PKR " + car.price;

    const description = document.createElement("p");
    description.textContent = car.description || "";

    const detailsButton = document.createElement("button");
    detailsButton.textContent = "VIEW DETAILS";
    detailsButton.onclick = () => openCarDetails(car);

    const addButton = document.createElement("button");
    addButton.textContent = "ADD TO CART";
    addButton.onclick = () => addToCart(car);

    card.append(
      image,
      name,
      oldPrice,
      price,
      description,
      detailsButton,
      addButton
    );

    carList.appendChild(card);
  });
}


// =====================================
// ACCOUNTS SYSTEM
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
    accountList.textContent = "Unable to load accounts.";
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

  const filteredAccounts = allAccounts.filter(account =>
    (account.name || "").toLowerCase().includes(searchText) ||
    (account.description || "").toLowerCase().includes(searchText)
  );

  if (!filteredAccounts.length) {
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
      video.preload = "none";
      video.muted = true;
      video.src = account.video_url;
      card.appendChild(video);
    }

    const addButton = document.createElement("button");
    addButton.textContent = "ADD TO CART";
    addButton.onclick = () => addAccountToCart(account);
    card.appendChild(addButton);

    const orderButton = document.createElement("button");
    orderButton.textContent = "ORDER ACCOUNT";
    orderButton.onclick = () =>
      orderAccountOnWhatsApp(account.name, account.price);
    card.appendChild(orderButton);

    accountList.appendChild(card);
  });
}


// =====================================
// WHATSAPP ORDERS
// =====================================

function orderAccountOnWhatsApp(accountName, accountPrice) {
  const message =
    "Hello ELITE CPM GARAGE!\n\n" +
    "I want to order this CPM account:\n" +
    "Account: " + accountName + "\n" +
    "Price: PKR " + accountPrice + "\n\n" +
    "Please send me the payment details.";

  window.open(
    "https://wa.me/923196603839?text=" +
    encodeURIComponent(message),
    "_blank"
  );
}

function orderOnWhatsApp(carName, carPrice) {
  const message =
    "Hello ELITE CPM GARAGE!\n\n" +
    "I want to order this car: " + carName +
    "\nPrice: PKR " + carPrice;

  window.open(
    "https://wa.me/923196603839?text=" +
    encodeURIComponent(message),
    "_blank"
  );
}


// =====================================
// CART STORAGE
// =====================================

let cart = [];

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("eliteCart") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

cart = readCart();

function saveCart() {
  localStorage.setItem("eliteCart", JSON.stringify(cart));
  updateCart();
}


// =====================================
// ADD CAR
// =====================================

function addToCart(car) {
  const existing = cart.find(item =>
    String(item.id) === String(car.id) &&
    (item.type || "car") === "car"
  );

  if (existing) {
    existing.quantity = (Number(existing.quantity) || 1) + 1;
  } else {
    cart.push({
      ...car,
      type: "car",
      quantity: 1
    });
  }

  saveCart();
  alert("Car added to cart!");
}


// =====================================
// ADD ACCOUNT
// =====================================

function addAccountToCart(account) {
  const existing = cart.find(item =>
    String(item.id) === String(account.id) &&
    item.type === "account"
  );

  if (existing) {
    existing.quantity = (Number(existing.quantity) || 1) + 1;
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
  alert("CPM Account added to cart!");
}


// =====================================
// CART COUNTERS AND DISPLAY
// =====================================

function updateCart() {
  cart = readCart();

  const totalItems = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const count = document.getElementById("cartCount");
  const floatingCount = document.getElementById("floatingCartCount");

  if (count) count.textContent = totalItems;
  if (floatingCount) floatingCount.textContent = totalItems;

  const items = document.getElementById("cartItems");
  const totalElement = document.getElementById("cartTotal");

  if (!items || !totalElement) return;

  items.innerHTML = "";

  let total = 0;

  cart.forEach((item, index) => {
    const quantity = Number(item.quantity) || 1;
    const price = Number(item.price) || 0;
    total += price * quantity;

    const row = document.createElement("p");
    row.textContent =
      "[" + (item.type === "account" ? "Account" : "Car") + "] " +
      item.name + " x" + quantity +
      " - PKR " + (price * quantity);

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.onclick = () => removeCartItem(index);

    row.appendChild(remove);
    items.appendChild(row);
  });

  totalElement.textContent = total;
}

function removeCartItem(index) {
  cart = readCart();
  cart.splice(index, 1);
  saveCart();
}


// =====================================
// OLD CART SECTION
// =====================================

function showCart() {
  const box = document.getElementById("cartBox");
  if (!box) return;

  box.style.display =
    box.style.display === "none" || !box.style.display
      ? "block"
      : "none";

  updateCart();

  if (box.style.display === "block") {
    box.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}


// =====================================
// SEPARATE CART PAGE
// =====================================

function openCartPage() {
  const cartTab = window.open("cart.html", "_blank");

  if (!cartTab) {
    alert("Please allow pop-ups for this website.");
  }
}


// =====================================
// COPY ACCOUNT NUMBER
// =====================================

async function copyEliteAccountNumber(button) {
  const number = "00300113016521";

  try {
    await navigator.clipboard.writeText(number);

    button.textContent = "COPIED!";
    button.style.background = "#168b48";

    setTimeout(() => {
      button.textContent = "COPY ACCOUNT NUMBER";
      button.style.background = "#168cff";
    }, 2000);

  } catch (error) {

    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = number;
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";

    document.body.appendChild(temporaryInput);
    temporaryInput.select();

    try {
      const copied = document.execCommand("copy");

      if (!copied) {
        throw new Error("Copy command failed");
      }

      button.textContent = "COPIED!";
      button.style.background = "#168b48";

      setTimeout(() => {
        button.textContent = "COPY ACCOUNT NUMBER";
        button.style.background = "#168cff";
      }, 2000);

    } catch (fallbackError) {
      alert("Please copy manually: " + number);
    }

    temporaryInput.remove();
  }
}


// =====================================
// PAYMENT POPUP AND CHECKOUT
// =====================================

function checkoutCart() {
  cart = readCart();

  if (!cart.length) {
    alert("Your cart is empty!");
    return;
  }

  const total = cart.reduce(
    (sum, item) =>
      sum + (Number(item.price) || 0) *
      (Number(item.quantity) || 1),
    0
  );

  const order = cart.map(item => {
    const quantity = Number(item.quantity) || 1;
    const price = Number(item.price) || 0;
    const type = item.type === "account" ? "CPM Account" : "Car";

    return (
      type + ": " + item.name +
      " x" + quantity +
      " - PKR " + (price * quantity)
    );
  }).join("\n");

  const existingPopup = document.getElementById("elitePaymentPopup");
  if (existingPopup) existingPopup.remove();

  const popup = document.createElement("div");
  popup.id = "elitePaymentPopup";

  popup.style.cssText = `
    position:fixed;
    inset:0;
    z-index:999999;
    background:rgba(0,0,0,.85);
    display:flex;
    justify-content:center;
    align-items:center;
    padding:15px;
  `;

  popup.innerHTML = `
    <div style="
      width:100%;
      max-width:380px;
      max-height:90vh;
      overflow-y:auto;
      background:#10101e;
      border:1px solid #168cff;
      border-radius:16px;
      padding:24px;
      color:#fff;
      text-align:center;
      box-shadow:0 0 25px #168cff40;
      position:relative;
    ">

      <button id="closePaymentPopup" style="
        position:absolute;
        top:10px;
        right:12px;
        background:transparent;
        color:#fff;
        font-size:24px;
        padding:3px 9px;
      ">×</button>

      <h2 style="
        color:#55b5ff;
        margin-bottom:18px;
      ">PAYMENT DETAILS</h2>

      <div style="
        background:#151527;
        border:1px solid #263c70;
        border-radius:10px;
        padding:15px;
        text-align:left;
        line-height:2;
      ">

        <p><strong>Bank:</strong> Meezan Bank</p>

        <p><strong>Account Title:</strong><br>
        HALEEMA UZAIR</p>

        <p><strong>Account Number / IBAN:</strong><br>
        <span style="
          color:#55b5ff;
          word-break:break-all;
        ">00300113016521</span></p>

        <button id="eliteCopyAccount" type="button" style="
          display:block;
          width:100%;
          padding:11px;
          margin:8px 0 14px;
          background:#168cff;
          color:white;
          border:0;
          border-radius:8px;
          font-weight:bold;
          cursor:pointer;
        ">COPY ACCOUNT NUMBER</button>

        <p><strong>Amount:</strong><br>
        <span style="
          color:#55b5ff;
          font-size:20px;
        ">
          PKR ${total.toLocaleString("en-PK")}
        </span></p>

      </div>

      <p style="
        color:#c5c5d5;
        font-size:13px;
        margin:17px 0;
      ">
        Pay the amount and send your payment screenshot on WhatsApp.
      </p>

      <button id="elitePaidButton" style="
        width:100%;
        padding:15px;
        background:#168b48;
        color:white;
        border:0;
        border-radius:9px;
        font-size:15px;
        font-weight:bold;
        cursor:pointer;
      ">
        I HAVE PAID
      </button>

      <p style="
        color:#a5b2c5;
        font-size:11px;
        margin-top:10px;
      ">
        Send Screenshot & CPM Account Details
      </p>

    </div>
  `;

  document.body.appendChild(popup);


  // COPY ACCOUNT BUTTON

  document.getElementById("eliteCopyAccount").onclick = function() {
    copyEliteAccountNumber(this);
  };


  // CLOSE POPUP

  document.getElementById("closePaymentPopup").onclick = () => {
    popup.remove();
  };

  popup.addEventListener("click", event => {
    if (event.target === popup) {
      popup.remove();
    }
  });


  // I HAVE PAID BUTTON

  document.getElementById("elitePaidButton").onclick = () => {

    const message =
      "Hello ELITE CPM GARAGE!\n\n" +
      "I have completed my payment.\n\n" +
      "MY ORDER:\n" + order +
      "\n\nTOTAL: PKR " + total +
      "\n\nI will attach my payment screenshot here.\n" +
      "My CPM account details are:\n" +
      "Please guide me with the order.";

    window.open(
      "https://wa.me/923196603839?text=" +
      encodeURIComponent(message),
      "_blank"
    );
  };
}


// =====================================
// ORDER METHOD
// =====================================

function chooseOrderMethod() {
  cart = readCart();

  if (!cart.length) {
    alert("Your cart is empty!");
    return;
  }

  const popup = document.createElement("div");

  popup.style.cssText = `
    position:fixed;
    inset:0;
    background:rgba(0,0,0,.8);
    display:flex;
    justify-content:center;
    align-items:center;
    z-index:99999;
  `;

  popup.innerHTML = `
    <div style="
      background:#191919;
      padding:25px;
      border-radius:15px;
      text-align:center;
      width:85%;
      max-width:350px;
      border:1px solid #2589ff;
    ">
      <h2 style="color:#65b5ff">Choose Order Method</h2>

      <button id="cartWhatsApp" style="
        display:block;width:100%;padding:14px;margin:12px 0;
        background:#25D366;color:white;border:0;border-radius:8px;
      ">WhatsApp</button>

      <button id="cartTikTok" style="
        display:block;width:100%;padding:14px;
        background:#333;color:white;border:0;border-radius:8px;
      ">TikTok</button>

      <button id="cartCancel" style="
        display:block;width:100%;padding:10px;margin-top:12px;
        background:#555;color:white;border:0;border-radius:8px;
      ">CANCEL</button>
    </div>
  `;

  document.body.appendChild(popup);

  popup.querySelector("#cartWhatsApp").onclick = () => {
    popup.remove();
    checkoutCart();
  };

  popup.querySelector("#cartTikTok").onclick = () => {
    popup.remove();
    window.open("https://www.tiktok.com/@elitecpmgarage", "_blank");
  };

  popup.querySelector("#cartCancel").onclick = () => popup.remove();
}


// =====================================
// SYNC CART BETWEEN TABS
// =====================================

window.addEventListener("storage", event => {
  if (event.key === "eliteCart") {
    cart = readCart();
    updateCart();
  }
});


// =====================================
// STARTUP
// =====================================

document.addEventListener("DOMContentLoaded", () => {
  cart = readCart();
  loadCars();
  loadAccounts();
  updateCart();
});
