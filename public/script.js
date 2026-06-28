let cart = [];
let products = [];

// DOM Elements
const productsSection = document.getElementById('products-section');
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const closeCartBtn = document.getElementById('closeCart');
const overlay = document.getElementById('overlay');
const cartItemsContainer = document.getElementById('cartItems');
const cartCountElement = document.getElementById('cartCount');
const totalPriceElement = document.getElementById('totalPrice');
const checkoutBtn = document.getElementById('checkoutBtn');
const toast = document.getElementById('toast');

// Fetch Products from Backend
async function fetchProducts() {
    try {
        const response = await fetch('/api/products');
        products = await response.json();
        renderProducts();
    } catch (error) {
        console.error('Error fetching products:', error);
        showToast('Failed to load products');
    }
}

// Render Products to UI
function renderProducts() {
    productsSection.innerHTML = '';
    products.forEach(product => {
        const card = document.createElement('div');
        card.classList.add('product-card');
        
        card.innerHTML = `
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/200?text=No+Image'">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
            </div>
            <div class="product-action">
                <div class="price">₹${product.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" onclick="addToCart('${product.id}')">Add to Cart</button>
            </div>
        `;
        
        productsSection.appendChild(card);
    });
}

// Add item to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    showToast(`${product.name} added to cart!`);
}

// Update Cart Quantity
function updateQuantity(productId, change) {
    const itemIndex = cart.findIndex(item => item.id === productId);
    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        updateCartUI();
    }
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

// Update UI
function updateCartUI() {
    // Update count
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalCount;

    // Update Sidebar
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted); margin-top: 2rem;">Your cart is empty.</p>';
        checkoutBtn.disabled = true;
    } else {
        checkoutBtn.disabled = false;
        cart.forEach(item => {
            const el = document.createElement('div');
            el.classList.add('cart-item');
            el.innerHTML = `
                <div class="cart-item-img">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/60?text=Img'">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">₹${(item.price * item.quantity).toFixed(2)}</div>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart('${item.id}')">🗑️</button>
            `;
            cartItemsContainer.appendChild(el);
        });
    }

    // Update Total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPriceElement.textContent = `₹${total.toFixed(2)}`;
}

// Sidebar Toggle
function toggleCart() {
    cartSidebar.classList.toggle('open');
    overlay.classList.toggle('visible');
}

cartBtn.addEventListener('click', toggleCart);
closeCartBtn.addEventListener('click', toggleCart);
overlay.addEventListener('click', toggleCart);

// Show Toast Notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    
    // Trigger reflow
    void toast.offsetWidth;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.classList.add('hidden'), 400); // Wait for transition
    }, 3000);
}

// Stripe Checkout
checkoutBtn.addEventListener('click', async () => {
    if (cart.length === 0) return;
    
    checkoutBtn.textContent = 'Processing...';
    checkoutBtn.disabled = true;

    try {
        const response = await fetch('/api/create-checkout-session', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ items: cart }),
        });

        const data = await response.json();
        
        if (data.url) {
            window.location.href = data.url;
        } else if (data.error) {
            showToast(data.error);
            checkoutBtn.textContent = 'Checkout Securely with Stripe';
            checkoutBtn.disabled = false;
        }
    } catch (error) {
        console.error('Checkout error:', error);
        showToast('Checkout failed. Try again later.');
        checkoutBtn.textContent = 'Checkout Securely with Stripe';
        checkoutBtn.disabled = false;
    }
});

// Check for success or cancel URL params
function checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success')) {
        showToast('Payment Successful! Thank you for your order.');
        // Clean up URL
        window.history.replaceState(null, '', window.location.pathname);
    }
    if (urlParams.get('canceled')) {
        showToast('Payment was canceled.');
        window.history.replaceState(null, '', window.location.pathname);
    }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    checkUrlParams();
    updateCartUI(); // Initial UI state
});
