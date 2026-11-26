// Admin login details
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

// App state
let products = [];
let cartItems = [];
let selectedCategory = "All";
let editId = 0; // 0 means adding a new product

// Load saved products and cart from browser localStorage
function loadData() {
    const savedProducts = localStorage.getItem("products");
    if (savedProducts) {
        products = JSON.parse(savedProducts);
    } else {
        products = [];
        saveProducts();
    }

    const savedCart = localStorage.getItem("cartItems");
    if (savedCart) {
        cartItems = JSON.parse(savedCart);
    } else {
        cartItems = [];
    }
}

// Save products list to localStorage
function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}

// Save cart list to localStorage
function saveCart() {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
}

// Check if a user is logged in
function isLoggedIn() {
    return localStorage.getItem("username") !== null;
}

// Check if current user is admin
function isAdmin() {
    return localStorage.getItem("role") === "admin";
}

// Open or close a modal by ID
function openModal(modalId) {
    document.getElementById(modalId).style.display = "flex";
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = "none";
}

// Update header buttons, role badge, and cart counter
function updateHeader() {
    const username = localStorage.getItem("username");
    const userNameBadge = document.getElementById("userName");
    const loginButton = document.getElementById("loginButton");
    const adminBar = document.getElementById("adminBar");
    const cartButton = document.getElementById("cartButton");
    const cartCount = document.getElementById("cartCount");

    if (isLoggedIn()) {
        userNameBadge.style.display = "inline";
        userNameBadge.innerText = isAdmin() ? "Admin" : username;
        loginButton.innerText = "Logout";
    } else {
        userNameBadge.style.display = "none";
        loginButton.innerText = "Login";
    }

    if (isAdmin()) {
        adminBar.style.display = "flex";
        cartButton.style.display = "none";
    } else {
        adminBar.style.display = "none";
        cartButton.style.display = "inline";
    }

    let totalQuantity = 0;
    for (let i = 0; i < cartItems.length; i++) {
        totalQuantity += cartItems[i].quantity;
    }

    cartCount.innerText = totalQuantity;
    cartCount.style.display = totalQuantity === 0 ? "none" : "flex";
}

// Login button click handler
function handleLoginButton() {
    if (isLoggedIn()) {
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        updateHeader();
        showProducts();
    } else {
        openModal("loginModal");
    }
}

// Handle login form submit
function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById("usernameInput").value.trim();
    const password = document.getElementById("passwordInput").value;

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        localStorage.setItem("role", "admin");
    } else {
        localStorage.setItem("role", "customer");
    }
    localStorage.setItem("username", username);

    document.getElementById("usernameInput").value = "";
    document.getElementById("passwordInput").value = "";

    closeModal("loginModal");
    updateHeader();
    showProducts();

    alert(isAdmin() ? "Logged in as Admin!" : "Logged in as Customer!");
}

// Render category filter buttons from existing products
function showCategories() {
    const categories = ["All"];

    for (let i = 0; i < products.length; i++) {
        const category = products[i].category;
        if (!categories.includes(category)) {
            categories.push(category);
        }
    }

    if (!categories.includes(selectedCategory)) {
        selectedCategory = "All";
    }

    let html = "";
    for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        const activeClass = category === selectedCategory ? "active" : "";
        html += `<button class="${activeClass}" onclick="selectCategory('${category}')">${category}</button>`;
    }

    document.getElementById("categoryBar").innerHTML = html;
}

// Filter by selected category
function selectCategory(category) {
    selectedCategory = category;
    showProducts();
}

// Render product cards
function showProducts() {
    showCategories();

    const filteredProducts = products.filter(function (product) {
        return selectedCategory === "All" || product.category === selectedCategory;
    });

    const productList = document.getElementById("productList");

    if (filteredProducts.length === 0) {
        productList.innerHTML = "<p>No products yet.</p>";
        return;
    }

    let html = "";
    for (let i = 0; i < filteredProducts.length; i++) {
        const product = filteredProducts[i];
        const firstLetter = product.name ? product.name[0].toUpperCase() : "A";

        let imageHtml = firstLetter;
        if (product.image) {
            imageHtml = `<img src="${product.image}" alt="${product.name}">`;
        }

        let buttonsHtml = "";
        if (isAdmin()) {
            buttonsHtml = `
                <div>
                    <button class="gray-button" onclick="openEditForm(${product.id})">Edit</button>
                    <button class="red-button" onclick="deleteProduct(${product.id})">Delete</button>
                </div>
            `;
        } else {
            buttonsHtml = `<button class="green-button" onclick="addToCart(${product.id})">Add to bag</button>`;
        }

        html += `
            <div class="card">
                <div class="card-image">${imageHtml}</div>
                <span class="category-tag">${product.category}</span>
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="card-bottom">
                    <span class="price">$${product.price.toFixed(2)}</span>
                    ${buttonsHtml}
                </div>
            </div>
        `;
    }

    productList.innerHTML = html;
}

// Open form for adding a new product
function openAddForm() {
    editId = 0;
    document.getElementById("productFormTitle").innerText = "Add Product";
    document.getElementById("nameInput").value = "";
    document.getElementById("categoryInput").value = "";
    document.getElementById("priceInput").value = "";
    document.getElementById("imageInput").value = "";
    document.getElementById("descriptionInput").value = "";
    openModal("productModal");
}

// Open form pre-filled for editing a product
function openEditForm(id) {
    const product = products.find(function (item) {
        return item.id === id;
    });

    if (!product) {
        return;
    }

    editId = id;
    document.getElementById("productFormTitle").innerText = "Edit Product";
    document.getElementById("nameInput").value = product.name;
    document.getElementById("categoryInput").value = product.category;
    document.getElementById("priceInput").value = product.price;
    document.getElementById("imageInput").value = product.image;
    document.getElementById("descriptionInput").value = product.description;
    openModal("productModal");
}

// Add or update product in localStorage
function saveProduct(event) {
    event.preventDefault();

    if (!isAdmin()) {
        alert("Only admin can do this!");
        return;
    }

    const name = document.getElementById("nameInput").value.trim();
    const category = document.getElementById("categoryInput").value.trim();
    const price = parseFloat(document.getElementById("priceInput").value);
    const image = document.getElementById("imageInput").value.trim();
    const description = document.getElementById("descriptionInput").value.trim();

    if (editId === 0) {
        const newProduct = {
            id: Date.now(),
            name: name,
            category: category,
            price: price,
            image: image,
            description: description
        };
        products.push(newProduct);
        alert("Product added!");
    } else {
        const product = products.find(function (item) {
            return item.id === editId;
        });
        if (product) {
            product.name = name;
            product.category = category;
            product.price = price;
            product.image = image;
            product.description = description;
            alert("Product updated!");
        }
    }

    saveProducts();
    closeModal("productModal");
    showProducts();
}

// Delete product from localStorage
function deleteProduct(id) {
    if (!isAdmin()) {
        alert("Only admin can do this!");
        return;
    }

    const confirmed = confirm("Do you want to delete this product?");
    if (confirmed) {
        products = products.filter(function (item) {
            return item.id !== id;
        });
        saveProducts();
        showProducts();
    }
}

// Add product to shopping bag
function addToCart(id) {
    if (!isLoggedIn()) {
        alert("Please login to add items to your bag!");
        openModal("loginModal");
        return;
    }

    const product = products.find(function (item) {
        return item.id === id;
    });

    if (!product) {
        return;
    }

    const existingItem = cartItems.find(function (item) {
        return item.id === id;
    });

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    saveCart();
    updateHeader();
    alert("Added to bag!");
}

// Open cart modal
function openCart() {
    if (!isLoggedIn()) {
        alert("Please login to see your bag!");
        openModal("loginModal");
        return;
    }
    showCart();
    openModal("cartModal");
}

// Render cart items and totals
function showCart() {
    const cartList = document.getElementById("cartList");
    const cartTotal = document.getElementById("cartTotal");

    if (cartItems.length === 0) {
        cartList.innerHTML = '<p class="small-text">Your bag is currently empty.</p>';
        cartTotal.innerHTML = "";
        return;
    }

    let html = "";
    let subtotal = 0;

    for (let i = 0; i < cartItems.length; i++) {
        const item = cartItems[i];
        subtotal += item.price * item.quantity;

        html += `
            <div class="cart-item">
                <div>
                    ${item.name}<br>
                    <span>$${item.price.toFixed(2)}</span>
                </div>
                <div>
                    <button onclick="updateQuantity(${i}, -1)">-</button>
                    ${item.quantity}
                    <button onclick="updateQuantity(${i}, 1)">+</button>
                </div>
            </div>
        `;
    }

    const shipping = subtotal >= 50 ? 0 : 5;
    const grandTotal = subtotal + shipping;

    cartList.innerHTML = html;
    cartTotal.innerHTML = `
        <div class="total-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
        <div class="total-row"><span>Shipping</span><span>${shipping === 0 ? "FREE" : "$" + shipping.toFixed(2)}</span></div>
        <div class="total-row"><b>Total</b><b>$${grandTotal.toFixed(2)}</b></div>
    `;
}

// Change item quantity in cart
function updateQuantity(index, change) {
    cartItems[index].quantity += change;

    if (cartItems[index].quantity <= 0) {
        cartItems.splice(index, 1);
    }

    saveCart();
    showCart();
    updateHeader();
}

// Complete checkout
function handleCheckout() {
    if (cartItems.length === 0) {
        alert("Your bag is empty.");
        return;
    }

    alert("Order placed successfully!");
    cartItems = [];
    localStorage.removeItem("cartItems");
    closeModal("cartModal");
    updateHeader();
}

// Start app
loadData();
updateHeader();
showProducts();