// Auth Check
if (!localStorage.getItem('adminToken')) {
    window.location.href = '/login.html';
}

function logout() {
    localStorage.removeItem('adminToken');
    window.location.href = '/login.html';
}

function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.sidebar li').forEach(t => t.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
}

// Fetch Orders
async function loadOrders() {
    try {
        const res = await fetch('/api/orders');
        const orders = await res.json();
        
        const tbody = document.getElementById('ordersBody');
        tbody.innerHTML = '';
        
        orders.forEach(order => {
            const tr = document.createElement('tr');
            
            // Format items
            const itemsList = order.items.map(i => `${i.quantity}x ${i.price_data ? i.price_data.product_data.name : 'Item'}`).join(', ');

            tr.innerHTML = `
                <td>#${order.id.slice(-6)}</td>
                <td>${order.customer_name}</td>
                <td>${itemsList}</td>
                <td>₹${order.total_price.toFixed(2)}</td>
                <td><span style="background:#fef08a; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem;">${order.status}</span></td>
                <td>${new Date(order.created_at).toLocaleString()}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) {
        console.error('Failed to load orders', e);
    }
}

// Fetch Products
async function loadProducts() {
    try {
        const res = await fetch('/api/products');
        const products = await res.json();
        
        const tbody = document.getElementById('productsBody');
        tbody.innerHTML = '';
        
        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${p.image}" class="img-thumb" onerror="this.src='https://via.placeholder.com/40'"></td>
                <td>${p.name}</td>
                <td>₹${p.price.toFixed(2)}</td>
                <td><button class="btn-danger" onclick="deleteProduct('${p.id}')">Delete</button></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) {
        console.error('Failed to load products', e);
    }
}

// Add Product
document.getElementById('addProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const product = {
        name: document.getElementById('pName').value,
        price: parseFloat(document.getElementById('pPrice').value),
        image: document.getElementById('pImage').value,
        description: document.getElementById('pDesc').value,
    };
    
    try {
        await fetch('/api/products', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(product)
        });
        
        e.target.reset();
        loadProducts(); // refresh
    } catch (error) {
        alert('Failed to add product');
    }
});

// Delete Product
async function deleteProduct(id) {
    if(confirm('Are you sure?')) {
        await fetch(`/api/products/${id}`, { method: 'DELETE' });
        loadProducts();
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    loadProducts();
});
