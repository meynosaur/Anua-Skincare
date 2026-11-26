
const adminName = "admin";
const adminPassword = "admin123";

const defaultProducts = [
    { id: 1, name: "Heartleaf Cleansing Oil", category: "Cleanser", price: 18.5, image: "", description: "Gently removes makeup and dirt without drying your skin." },
    { id: 2, name: "Heartleaf Pore Toner", category: "Toner", price: 22, image: "", description: "Calms redness and tightens the look of pores." },
    { id: 3, name: "Niacinamide Serum", category: "Serum", price: 28, image: "", description: "Evens skin tone and gives a fresh look." },
    { id: 4, name: "Rice Ceramide Cream", category: "Moisturizer", price: 24, image: "", description: "Light cream that keeps skin soft all day." },
    { id: 5, name: "Daily Sunscreen SPF 50", category: "Sunscreen", price: 20, image: "", description: "Light sunscreen with no white cast." },
    { id: 6, name: "Soothing Foam Cleanser", category: "Cleanser", price: 15, image: "", description: "A soft foam for sensitive skin." }
];

let products = [];
let cartItems = [];
let selectedCategory = "All";
let editId = 0; 

const loadData = () => {
    const savedProducts = localStorage.getItem('products');
    if (savedProducts) {
        products = JSON.parse(savedProducts);
    } else {
        products = defaultProducts;
        localStorage.setItem('products', JSON.stringify(products));
    }

    const savedCart = localStorage.getItem('cartItems');
    if (savedCart) {
        cartItems = JSON.parse(savedCart);
    }
};

const isLoggedIn = () => {
    return localStorage.getItem('username') !== null;
};

const isAdmin = () => {
    return localStorage.getItem('role') === 'admin';
};

const openModal = (id) => {
    document.getElementById(id).style.display = 'flex';
};

const closeModal = (id) => {
    document.getElementById(id).style.display = 'none';
};

const updateHeader = () => {
    const username = localStorage.getItem('username');

    if (isLoggedIn()) {
        document.getElementById('userName').style.display = 'inline';
        document.getElementById('userName').innerText = isAdmin() ? 'Admin' : username;
        document.getElementById('loginButton').innerText = 'Logout';
    } else {
        document.getElementById('userName').style.display = 'none';
        document.getElementById('loginButton').innerText = 'Login';
    }

    if (isAdmin()) {
        document.getElementById('adminBar').style.display = 'flex';
        document.getElementById('cartButton').style.display = 'none';
    } else {
        document.getElementById('adminBar').style.display = 'none';
        document.getElementById('cartButton').style.display = 'inline';
    }

const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
document.getElementById('cartCount').innerText = totalCount;


if (totalCount === 0) {
    document.getElementById('cartCount').style.display = 'none';
} else {
    document.getElementById('cartCount').style.display = 'flex';
}
};


const handleLoginButton = () => {
    if (isLoggedIn()) {

        localStorage.removeItem('username');
        localStorage.removeItem('role');
        updateHeader();
        showProducts();
    } else {
        openModal('loginModal');
    }
};

const handleLogin = (e) => {
    e.preventDefault();

    const username = document.getElementById('usernameInput').value;
    const password = document.getElementById('passwordInput').value;


    if (username === adminName && password === adminPassword) {
        localStorage.setItem('role', 'admin');
    } else {
        localStorage.setItem('role', 'customer');
    }
    localStorage.setItem('username', username);

    document.getElementById('usernameInput').value = '';
    document.getElementById('passwordInput').value = '';

    closeModal('loginModal');
    updateHeader();
    showProducts();

    if (isAdmin()) {
        alert('Logged in as Admin!');
    } else {
        alert('Logged in as Customer!');
    }
};



const showCategories = () => {
    
    const categories = ['All'];
    products.forEach((product) => {
        if (!categories.includes(product.category)) {
            categories.push(product.category);
        }
    });

    
    if (!categories.includes(selectedCategory)) {
        selectedCategory = 'All';
    }

    let html = '';
    categories.forEach((category) => {
        const activeClass = category === selectedCategory ? 'active' : '';
        html += `<button class="${activeClass}" onclick="selectCategory('${category}')">${category}</button>`;
    });

    document.getElementById('categoryBar').innerHTML = html;
};

const selectCategory = (category) => {
    selectedCategory = category;
    showProducts();
};


const showProducts = () => {
    showCategories();

    
    const filteredProducts = products.filter((product) => {
        return selectedCategory === 'All' || product.category === selectedCategory;
    });

    if (filteredProducts.length === 0) {
        document.getElementById('productList').innerHTML = '<p>No products found.</p>';
        return;
    }

    let html = '';
    filteredProducts.forEach((product) => {
        
        let imageHtml = product.name[0];
        if (product.image) {
            imageHtml = `<img src="${product.image}" alt="${product.name}">`;
        }

       
        let buttonsHtml = '';
        if (isAdmin()) {
            buttonsHtml = `
                <div>
                    <button class="gray-button" onclick="openEditForm(${product.id})">Edit</button>
                    <button class="red-button" onclick="deleteProduct(${product.id})">Delete</button>
                </div>`;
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
            </div>`;
    });

    document.getElementById('productList').innerHTML = html;
};



const openAddForm = () => {
    editId = 0;
    document.getElementById('productFormTitle').innerText = 'Add Product';
    document.getElementById('nameInput').value = '';
    document.getElementById('categoryInput').value = '';
    document.getElementById('priceInput').value = '';
    document.getElementById('imageInput').value = '';
    document.getElementById('descriptionInput').value = '';
    openModal('productModal');
};


const openEditForm = (id) => {
    const product = products.find((p) => p.id === id);

    editId = id;
    document.getElementById('productFormTitle').innerText = 'Edit Product';
    document.getElementById('nameInput').value = product.name;
    document.getElementById('categoryInput').value = product.category;
    document.getElementById('priceInput').value = product.price;
    document.getElementById('imageInput').value = product.image;
    document.getElementById('descriptionInput').value = product.description;
    openModal('productModal');
};


const saveProduct = (e) => {
    e.preventDefault();


    if (!isAdmin()) {
        alert('Only admin can do this!');
        return;
    }

    const name = document.getElementById('nameInput').value;
    const category = document.getElementById('categoryInput').value;
    const price = parseFloat(document.getElementById('priceInput').value);
    const image = document.getElementById('imageInput').value;
    const description = document.getElementById('descriptionInput').value;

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
        alert('Product added!');
    } else {

        const product = products.find((p) => p.id === editId);
        product.name = name;
        product.category = category;
        product.price = price;
        product.image = image;
        product.description = description;
        alert('Product updated!');
    }

    localStorage.setItem('products', JSON.stringify(products));
    closeModal('productModal');
    showProducts();
};


const deleteProduct = (id) => {
    if (!isAdmin()) {
        alert('Only admin can do this!');
        return;
    }

    const sure = confirm('Do you want to delete this product?');
    if (sure) {
        products = products.filter((p) => p.id !== id);
        localStorage.setItem('products', JSON.stringify(products));
        showProducts();
    }
};


const addToCart = (id) => {

    if (!isLoggedIn()) {
        alert('Please login to add items to your bag!');
        openModal('loginModal');
        return;
    }

    const product = products.find((p) => p.id === id);

    const oldItem = cartItems.find((item) => item.id === id);
    if (oldItem) {
        oldItem.quantity = oldItem.quantity + 1;
    } else {
        cartItems.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    updateHeader();
    alert('Added to bag!');
};

const openCart = () => {
    if (!isLoggedIn()) {
        alert('Please login to see your bag!');
        openModal('loginModal');
        return;
    }
    showCart();
    openModal('cartModal');
};

const showCart = () => {
    if (cartItems.length === 0) {
        document.getElementById('cartList').innerHTML = '<p class="small-text">Your bag is currently empty.</p>';
        document.getElementById('cartTotal').innerHTML = '';
        return;
    }

    let html = '';
    cartItems.forEach((item, index) => {
        html += `
            <div class="cart-item">
                <div>
                    ${item.name}<br>
                    <span>$${item.price.toFixed(2)}</span>
                </div>
                <div>
                    <button onclick="updateQuantity(${index}, -1)">-</button>
                    ${item.quantity}
                    <button onclick="updateQuantity(${index}, 1)">+</button>
                </div>
            </div>`;
    });
    document.getElementById('cartList').innerHTML = html;


    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);


    const shippingCost = totalAmount >= 50 ? 0 : 5;
    const grandTotal = totalAmount + shippingCost;

    document.getElementById('cartTotal').innerHTML = `
        <div class="total-row"><span>Subtotal</span><span>$${totalAmount.toFixed(2)}</span></div>
        <div class="total-row"><span>Shipping</span><span>${shippingCost === 0 ? 'FREE' : '$' + shippingCost.toFixed(2)}</span></div>
        <div class="total-row"><b>Total</b><b>$${grandTotal.toFixed(2)}</b></div>`;
};

const updateQuantity = (index, change) => {
    cartItems[index].quantity = cartItems[index].quantity + change;

    if (cartItems[index].quantity <= 0) {
        cartItems.splice(index, 1);
    }

    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    showCart();
    updateHeader();
};

const handleCheckout = () => {
    if (cartItems.length === 0) {
        alert('Your bag is empty.');
        return;
    }

    alert('Order placed successfully!');

    cartItems = [];
    localStorage.removeItem('cartItems');
    closeModal('cartModal');
    updateHeader();
};


loadData();
updateHeader();
showProducts();