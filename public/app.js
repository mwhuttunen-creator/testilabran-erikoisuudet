// Global state
let allProducts = [];
let filteredProducts = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Add product form
    document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);
    
    // Edit product form
    document.getElementById('editProductForm').addEventListener('submit', handleEditProduct);
    
    // Search input
    document.getElementById('searchInput').addEventListener('input', filterProducts);
    
    // Category filter
    document.getElementById('categoryFilter').addEventListener('change', filterProducts);
    
    // Sort by
    document.getElementById('sortBy').addEventListener('change', sortProducts);
}

// Load all products from API
async function loadProducts() {
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    const productsGrid = document.getElementById('productsGrid');
    
    try {
        loadingState.style.display = 'block';
        emptyState.style.display = 'none';
        productsGrid.innerHTML = '';
        
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to load products');
        
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        
        loadingState.style.display = 'none';
        
        updateCategoryFilter();
        displayProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        loadingState.innerHTML = '<p style="color: var(--danger-color);">Error loading products. Please try again.</p>';
    }
}

// Display products in grid
function displayProducts() {
    const productsGrid = document.getElementById('productsGrid');
    const emptyState = document.getElementById('emptyState');
    const productCount = document.getElementById('productCount');
    
    productsGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        emptyState.style.display = 'block';
        productCount.textContent = '0 products';
        return;
    }
    
    emptyState.style.display = 'none';
    productCount.textContent = `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`;
    
    filteredProducts.forEach(product => {
        const card = createProductCard(product);
        productsGrid.appendChild(card);
    });
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const stockStatus = getStockStatus(product.quantity);
    
    card.innerHTML = `
        <div class="product-header">
            <div>
                <div class="product-name">${escapeHtml(product.name)}</div>
                <span class="product-category">${escapeHtml(product.category || 'Uncategorized')}</span>
            </div>
        </div>
        <p class="product-description">${escapeHtml(product.description || 'No description')}</p>
        <div class="product-details">
            <div class="product-price">$${parseFloat(product.price).toFixed(2)}</div>
            <div class="product-quantity">
                <span class="quantity-label">Stock</span>
                <span class="quantity-value">${product.quantity}</span>
                <span class="status-badge status-${stockStatus.class}">${stockStatus.text}</span>
            </div>
        </div>
        <div class="quantity-controls">
            <button class="quantity-btn" onclick="updateQuantity(${product.id}, ${product.quantity - 1})">−</button>
            <input type="number" class="quantity-input" value="${product.quantity}" 
                   onchange="updateQuantity(${product.id}, this.value)" min="0">
            <button class="quantity-btn" onclick="updateQuantity(${product.id}, ${product.quantity + 1})">+</button>
        </div>
        <div class="product-actions">
            <button class="btn btn-success" onclick="editProduct(${product.id})">Edit</button>
            <button class="btn btn-danger" onclick="deleteProduct(${product.id}, '${escapeHtml(product.name)}')">Delete</button>
        </div>
    `;
    
    return card;
}

// Get stock status
function getStockStatus(quantity) {
    if (quantity === 0) {
        return { class: 'low', text: 'Out of Stock' };
    } else if (quantity < 20) {
        return { class: 'low', text: 'Low Stock' };
    } else if (quantity < 50) {
        return { class: 'medium', text: 'Medium' };
    } else {
        return { class: 'high', text: 'In Stock' };
    }
}

// Handle add product form submission
async function handleAddProduct(e) {
    e.preventDefault();
    
    const productData = {
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        quantity: parseInt(document.getElementById('productQuantity').value),
        price: parseFloat(document.getElementById('productPrice').value),
        category: document.getElementById('productCategory').value || 'Uncategorized'
    };
    
    try {
        const response = await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        
        if (!response.ok) throw new Error('Failed to add product');
        
        // Clear form
        e.target.reset();
        
        // Reload products
        await loadProducts();
        
        showNotification('Product added successfully!', 'success');
    } catch (error) {
        console.error('Error adding product:', error);
        showNotification('Error adding product. Please try again.', 'error');
    }
}

// Update product quantity
async function updateQuantity(productId, newQuantity) {
    newQuantity = parseInt(newQuantity);
    
    if (isNaN(newQuantity) || newQuantity < 0 || !Number.isInteger(newQuantity)) {
        showNotification('Quantity must be a non-negative whole number', 'error');
        await loadProducts();
        return;
    }
    
    try {
        const response = await fetch(`/api/products/${productId}/quantity`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: newQuantity })
        });
        
        if (!response.ok) throw new Error('Failed to update quantity');
        
        await loadProducts();
        showNotification('Quantity updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating quantity:', error);
        showNotification('Error updating quantity. Please try again.', 'error');
    }
}

// Edit product
function editProduct(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('editProductId').value = product.id;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductDescription').value = product.description || '';
    document.getElementById('editProductQuantity').value = product.quantity;
    document.getElementById('editProductPrice').value = product.price;
    document.getElementById('editProductCategory').value = product.category || '';
    
    document.getElementById('editModal').classList.add('active');
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
}

// Handle edit product form submission
async function handleEditProduct(e) {
    e.preventDefault();
    
    const productId = document.getElementById('editProductId').value;
    const productData = {
        name: document.getElementById('editProductName').value,
        description: document.getElementById('editProductDescription').value,
        quantity: parseInt(document.getElementById('editProductQuantity').value),
        price: parseFloat(document.getElementById('editProductPrice').value),
        category: document.getElementById('editProductCategory').value || 'Uncategorized'
    };
    
    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        
        if (!response.ok) throw new Error('Failed to update product');
        
        closeEditModal();
        await loadProducts();
        showNotification('Product updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating product:', error);
        showNotification('Error updating product. Please try again.', 'error');
    }
}

// Delete product
async function deleteProduct(productId, productName) {
    if (!confirm(`Are you sure you want to delete "${productName}"?`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete product');
        
        await loadProducts();
        showNotification('Product deleted successfully!', 'success');
    } catch (error) {
        console.error('Error deleting product:', error);
        showNotification('Error deleting product. Please try again.', 'error');
    }
}

// Filter products
function filterProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    filteredProducts = allProducts.filter(product => {
        const matchesSearch = 
            product.name.toLowerCase().includes(searchTerm) ||
            (product.description && product.description.toLowerCase().includes(searchTerm)) ||
            (product.category && product.category.toLowerCase().includes(searchTerm));
        
        const matchesCategory = !categoryFilter || product.category === categoryFilter;
        
        return matchesSearch && matchesCategory;
    });
    
    sortProducts();
}

// Sort products
function sortProducts() {
    const sortBy = document.getElementById('sortBy').value;
    
    switch (sortBy) {
        case 'name':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'price-asc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'quantity-asc':
            filteredProducts.sort((a, b) => a.quantity - b.quantity);
            break;
        case 'quantity-desc':
            filteredProducts.sort((a, b) => b.quantity - a.quantity);
            break;
    }
    
    displayProducts();
}

// Update category filter dropdown
function updateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    const categories = [...new Set(allProducts.map(p => p.category).filter(c => c))];
    
    categoryFilter.innerHTML = '<option value="">All Categories</option>';
    categories.sort().forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

// Show notification
function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'var(--success-color)' : 'var(--danger-color)'};
        color: white;
        border-radius: 8px;
        box-shadow: var(--shadow-lg);
        z-index: 2000;
        animation: fadeIn 0.3s ease-out;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Close modal when clicking outside
document.getElementById('editModal').addEventListener('click', (e) => {
    if (e.target.id === 'editModal') {
        closeEditModal();
    }
});
