// scripts/main.js

/**
 * Inventory Management System - Prototype using Vanilla JS and localStorage.
 * This script handles all data management, persistence, UI rendering, and user interactions.
 */

// --- I. Data Structures and Persistence ---

const STORAGE_KEYS = {
    PRODUCTS: 'imsProducts',
    SUPPLIERS: 'imsSuppliers',
    PURCHASES: 'imsPurchases',
    SALES: 'imsSales'
};

// Initial sample data
const initialData = {
    products: [
        { id: 1, name: 'Laptop Dell XPS 13', sku: 'LAP-001', category: 'Electronics', costPrice: 950.00, salePrice: 1299.99, quantity: 15, reorderLevel: 5, supplierId: 1 },
        { id: 2, name: 'Wireless Mouse', sku: 'ACC-002', category: 'Accessories', costPrice: 15.00, salePrice: 29.99, quantity: 45, reorderLevel: 10, supplierId: 2 },
        { id: 3, name: 'USB-C Cable', sku: 'ACC-003', category: 'Accessories', costPrice: 5.00, salePrice: 12.99, quantity: 3, reorderLevel: 15, supplierId: 1 },
        { id: 4, name: 'Monitor 27" 4K', sku: 'MON-004', category: 'Electronics', costPrice: 350.00, salePrice: 449.99, quantity: 8, reorderLevel: 5, supplierId: 3 },
        { id: 5, name: 'Mechanical Keyboard', sku: 'ACC-005', category: 'Accessories', costPrice: 50.00, salePrice: 89.99, quantity: 22, reorderLevel: 10, supplierId: 2 },
    ],
    suppliers: [
        { id: 1, name: 'TechSupply Co', contact: 'John Smith', email: 'john@techsupply.com', phone: '555-0101', leadTime: '5 days' },
        { id: 2, name: 'Office Depot', contact: 'Sarah Johnson', email: 'sarah@officedepot.com', phone: '555-0102', leadTime: '3 days' },
        { id: 3, name: 'DisplayWorld', contact: 'Mike Chen', email: 'mike@displayworld.com', phone: '555-0103', leadTime: '7 days' },
    ],
    purchases: [
        { id: 1, date: '2024-12-01', productId: 1, quantity: 10, unitCost: 950.00, totalCost: 9500.00, supplierId: 1, reference: 'PO-001' },
        { id: 2, date: '2024-12-02', productId: 2, quantity: 30, unitCost: 15.00, totalCost: 450.00, supplierId: 2, reference: 'PO-002' },
    ],
    sales: [
        { id: 1, date: '2024-12-05', productId: 1, quantity: 2, total: 2599.98, customer: 'ABC Corp' },
        { id: 2, date: '2024-12-05', productId: 2, quantity: 5, total: 149.95, customer: 'John Doe' },
    ]
};

let data = {};

/**
 * Loads data from localStorage, or initializes with dummy data if none exists.
 */
function loadData() {
    // Check if localStorage has any data, if not, use initial data
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
        data.products = initialData.products;
        data.suppliers = initialData.suppliers;
        data.purchases = initialData.purchases;
        data.sales = initialData.sales;
        saveAllData(); // Save initial data to localStorage
        console.log("Initialized with dummy data.");
    } else {
        data.products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
        data.suppliers = JSON.parse(localStorage.getItem(STORAGE_KEYS.SUPPLIERS) || '[]');
        data.purchases = JSON.parse(localStorage.getItem(STORAGE_KEYS.PURCHASES) || '[]');
        data.sales = JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES) || '[]');
        console.log("Data loaded from localStorage.");
    }
}

/**
 * Saves all current data to localStorage.
 */
function saveAllData() {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(data.products));
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(data.suppliers));
    localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(data.purchases));
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(data.sales));
}

/**
 * Finds an item in an array by its ID.
 * @param {Array} array - The array to search.
 * @param {number} id - The ID of the item.
 * @returns {object|null} The found item or null.
 */
function findItem(array, id) {
    return array.find(item => item.id === parseInt(id));
}

/**
 * Shows a notification message to the user.
 * @param {string} message - The notification message.
 * @param {string} type - The notification type ('success', 'error', 'info').
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Create styles if not already in CSS
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 6px;
                color: white;
                font-weight: 500;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                z-index: 2000;
                animation: slideIn 0.3s ease;
            }
            
            .notification-success {
                background-color: #10b981;
            }
            
            .notification-error {
                background-color: #ef4444;
            }
            
            .notification-info {
                background-color: #3b82f6;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// --- II. Utility Functions (Formatting, Calculations) ---

/**
 * Formats a number as currency.
 * @param {number} amount - The number to format.
 * @returns {string} Formatted currency string.
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

/**
 * Calculates dashboard statistics.
 * @returns {object} Statistics object.
 */
function calculateDashboardStats() {
    const totalProducts = data.products.length;
    const lowStockProducts = data.products.filter(p => p.quantity <= p.reorderLevel);
    const totalStockValue = data.products.reduce((sum, p) => sum + (p.quantity * p.costPrice), 0);
    const totalRecentSales = data.sales.slice(-5).reduce((sum, s) => sum + s.total, 0);
    
    // Calculate total profit from all sales
    const totalProfit = data.sales.reduce((sum, s) => {
        const product = getProductById(s.productId);
        const profit = product ? (product.salePrice - product.costPrice) * s.quantity : 0;
        return sum + profit;
    }, 0);

    return {
        totalProducts,
        totalStockValue,
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
        totalRecentSales,
        totalProfit
    };
}

/**
 * Gets a product by its ID.
 * @param {number} productId - The ID of the product.
 * @returns {object|undefined} The product object.
 */
function getProductById(productId) {
    return data.products.find(p => p.id === productId);
}

/**
 * Gets a supplier by its ID.
 * @param {number} supplierId - The ID of the supplier.
 * @returns {object|undefined} The supplier object.
 */
function getSupplierById(supplierId) {
    return data.suppliers.find(s => s.id === supplierId);
}

// --- III. Modal Handling ---

const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalForm = document.getElementById('modal-form');
const closeModalBtn = document.getElementById('close-modal-btn');
let currentModalType = '';
let currentEditId = null;

// Event listeners for opening/closing modals
document.querySelectorAll('.nav-btn, .action-btn, .action-buttons button').forEach(el => {
    el.addEventListener('click', (e) => {
        const page = e.currentTarget.dataset.page;
        if (page) {
            switchPage(page);
            return;
        }

        const id = e.currentTarget.id;
        if (id === 'add-product-btn') openModal('product', null);
        if (id === 'add-supplier-btn') openModal('supplier', null);
        if (id === 'record-purchase-btn') openModal('purchase', null);
        if (id === 'record-sale-btn') openModal('sale', null);
        
        // Edit/Delete handlers are attached dynamically in render functions
    });
});

closeModalBtn.onclick = () => closeModal();
window.onclick = (event) => {
    if (event.target === modal) closeModal();
};

/**
 * Opens the main modal with the specified type (add/edit/record).
 * @param {string} type - The type of operation ('product', 'supplier', 'purchase', 'sale').
 * @param {object|null} item - The item to edit, or null for add/record.
 */
function openModal(type, item) {
    currentModalType = type;
    currentEditId = item ? item.id : null;
    
    let title = '';
    if (type === 'product') {
        title = item ? '✏️ Edit Product' : '➕ Add New Product';
    } else if (type === 'supplier') {
        title = item ? '✏️ Edit Supplier' : '➕ Add New Supplier';
    } else if (type === 'purchase') {
        title = '🛒 Record Incoming Stock';
    } else if (type === 'sale') {
        title = '💳 Record Sale';
    }
    
    modalTitle.textContent = title;
    modalForm.innerHTML = generateFormHTML(type, item);
    modal.style.display = 'block';

    // Set initial date for purchase/sale
    if (type === 'purchase' || type === 'sale') {
        const dateInput = modalForm.querySelector('#form-date');
        if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
    }
}

/**
 * Closes the main modal.
 */
function closeModal() {
    modal.style.display = 'none';
    modalForm.innerHTML = '';
    currentModalType = '';
    currentEditId = null;
}

/**
 * Generates the HTML form content based on the modal type.
 * @param {string} type - The type of form ('product', 'supplier', 'purchase', 'sale').
 * @param {object|null} item - Initial data for the form.
 * @returns {string} The HTML form content.
 */
function generateFormHTML(type, item = {}) {
    let html = '';
    const isEdit = !!item;

    if (type === 'product') {
        html = `
            <div class="form-group"><label for="form-name">Product Name *</label><input type="text" id="form-name" value="${item.name || ''}" required></div>
            <div class="form-group"><label for="form-sku">SKU *</label><input type="text" id="form-sku" value="${item.sku || ''}" required></div>
            <div class="form-group"><label for="form-category">Category *</label><input type="text" id="form-category" value="${item.category || ''}" required></div>
            <div class="form-group"><label for="form-quantity">Current Quantity ${isEdit ? '(read-only)' : '*'}</label><input type="number" id="form-quantity" value="${item.quantity || ''}" required ${isEdit ? 'disabled' : ''}></div>
            <div class="form-group"><label for="form-costPrice">Cost Price ($) *</label><input type="number" id="form-costPrice" value="${item.costPrice || ''}" step="0.01" required></div>
            <div class="form-group"><label for="form-salePrice">Sale Price ($) *</label><input type="number" id="form-salePrice" value="${item.salePrice || ''}" step="0.01" required></div>
            <div class="form-group"><label for="form-reorderLevel">Reorder Level *</label><input type="number" id="form-reorderLevel" value="${item.reorderLevel || ''}" required></div>
            <div class="form-group"><label for="form-supplierId">Supplier *</label>
                <select id="form-supplierId" required>
                    <option value="">Select Supplier</option>
                    ${data.suppliers.map(s => `<option value="${s.id}" ${item.supplierId === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
                </select>
            </div>
        `;
    } else if (type === 'supplier') {
        html = `
            <div class="form-group"><label for="form-name">Supplier Name *</label><input type="text" id="form-name" value="${item.name || ''}" required></div>
            <div class="form-group"><label for="form-contact">Contact Person *</label><input type="text" id="form-contact" value="${item.contact || ''}" required></div>
            <div class="form-group"><label for="form-email">Email *</label><input type="email" id="form-email" value="${item.email || ''}" required></div>
            <div class="form-group"><label for="form-phone">Phone</label><input type="tel" id="form-phone" value="${item.phone || ''}"></div>
            <div class="form-group"><label for="form-leadTime">Lead Time (e.g., '5 days')</label><input type="text" id="form-leadTime" value="${item.leadTime || ''}"></div>
        `;
    } else if (type === 'purchase') {
        html = `
            <div class="form-group"><label for="form-date">Date *</label><input type="date" id="form-date" required></div>
            <div class="form-group"><label for="form-productId">Product *</label>
                <select id="form-productId" required>
                    <option value="">Select Product</option>
                    ${data.products.map(p => `<option value="${p.id}">${p.name} (${p.sku})</option>`).join('')}
                </select>
            </div>
            <div class="form-group"><label for="form-quantity">Quantity *</label><input type="number" id="form-quantity" min="1" required></div>
            <div class="form-group"><label for="form-unitCost">Unit Cost ($) *</label><input type="number" id="form-unitCost" step="0.01" min="0.01" required></div>
            <div class="form-group"><label for="form-supplierId">Supplier *</label>
                <select id="form-supplierId" required>
                    <option value="">Select Supplier</option>
                    ${data.suppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                </select>
            </div>
            <div class="form-group"><label for="form-reference">Reference/Invoice #</label><input type="text" id="form-reference"></div>
        `;
    } else if (type === 'sale') {
        html = `
            <div class="form-group"><label for="form-date">Date *</label><input type="date" id="form-date" required></div>
            <div class="form-group"><label for="form-productId">Product *</label>
                <select id="form-productId" required>
                    <option value="">Select Product</option>
                    ${data.products.map(p => `<option value="${p.id}">${p.name} (${p.sku}) - Stock: ${p.quantity}</option>`).join('')}
                </select>
            </div>
            <div class="form-group"><label for="form-quantity">Quantity *</label><input type="number" id="form-quantity" min="1" required></div>
            <div class="form-group"><label for="form-customer">Customer/Reference *</label><input type="text" id="form-customer" required></div>
            <p id="sale-stock-check" style="color:#ef4444; margin-top:10px; font-weight: 500;"></p>
        `;

        // Event listener for sale stock check
        setTimeout(() => { // ensure elements exist
            const productSelect = document.getElementById('form-productId');
            const quantityInput = document.getElementById('form-quantity');
            if (productSelect) productSelect.addEventListener('change', checkSaleStock);
            if (quantityInput) quantityInput.addEventListener('input', checkSaleStock);
        }, 0);
    }

    html += `<div class="form-actions"><button type="submit" class="action-btn primary-btn">${isEdit ? '💾 Update' : '➕ Add'}</button></div>`;
    return html;
}

/**
 * Handles form submission based on the current modal type.
 */
modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    
    // Client-side validation is enforced by 'required' and 'type' attributes in HTML, 
    // and specific checks within the submit handlers below.
    
    if (currentModalType === 'product') handleProductSubmit(form);
    if (currentModalType === 'supplier') handleSupplierSubmit(form);
    if (currentModalType === 'purchase') handlePurchaseSubmit(form);
    if (currentModalType === 'sale') handleSaleSubmit(form);
    
    // Re-render the current page after data change
    switchPage(document.querySelector('.main-nav .active').dataset.page);
});

// --- IV. CRUD and Module Logic ---

/**
 * Handles Add/Edit Product submission.
 */
function handleProductSubmit(form) {
    const name = form.elements['form-name'].value.trim();
    const sku = form.elements['form-sku'].value.trim();
    const category = form.elements['form-category'].value.trim();
    const costPrice = parseFloat(form.elements['form-costPrice'].value);
    const salePrice = parseFloat(form.elements['form-salePrice'].value);
    const reorderLevel = parseInt(form.elements['form-reorderLevel'].value);
    const supplierId = parseInt(form.elements['form-supplierId'].value);

    // Validation
    if (!name) { alert('Product name is required.'); return; }
    if (!sku) { alert('SKU is required.'); return; }
    if (costPrice <= 0) { alert('Cost price must be greater than zero.'); return; }
    if (salePrice <= 0) { alert('Sale price must be greater than zero.'); return; }
    if (salePrice < costPrice) { alert('Sale price must be at least equal to cost price.'); return; }
    if (reorderLevel <= 0) { alert('Reorder level must be greater than zero.'); return; }
    if (!supplierId) { alert('Please select a supplier.'); return; }

    const newProduct = {
        name,
        sku,
        category,
        costPrice,
        salePrice,
        reorderLevel,
        supplierId,
    };

    if (currentEditId) {
        // Edit Product
        data.products = data.products.map(p => p.id === currentEditId ? { ...p, ...newProduct } : p);
    } else {
        // Add Product
        newProduct.id = Date.now();
        newProduct.quantity = parseInt(form.elements['form-quantity'].value); // Only set quantity on ADD
        data.products.push(newProduct);
    }

    saveAllData();
    closeModal();
}

/**
 * Deletes a product.
 * @param {number} id - The ID of the product to delete.
 */
function deleteProduct(id) {
    const product = findItem(data.products, id);
    if (!product) return;
    
    if (confirm(`Are you sure you want to delete "${product.name}"? This action cannot be undone.`)) {
        data.products = data.products.filter(p => p.id !== id);
        saveAllData();
        switchPage('products'); // Re-render page
        showNotification('Product deleted successfully', 'success');
    }
}

/**
 * Handles Add/Edit Supplier submission.
 */
function handleSupplierSubmit(form) {
    const name = form.elements['form-name'].value.trim();
    const contact = form.elements['form-contact'].value.trim();
    const email = form.elements['form-email'].value.trim();
    const phone = form.elements['form-phone'].value.trim();
    const leadTime = form.elements['form-leadTime'].value.trim();

    // Validation
    if (!name) { alert('Supplier name is required.'); return; }
    if (!contact) { alert('Contact person is required.'); return; }
    if (!email) { alert('Email is required.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert('Please enter a valid email address.'); return; }
    if (phone && !/^[\d\s\-\+\(\)]+$/.test(phone)) { alert('Please enter a valid phone number.'); return; }

    const newSupplier = {
        name,
        contact,
        email,
        phone,
        leadTime,
    };

    if (currentEditId) {
        // Edit Supplier
        data.suppliers = data.suppliers.map(s => s.id === currentEditId ? { ...s, ...newSupplier } : s);
    } else {
        // Add Supplier
        newSupplier.id = Date.now();
        data.suppliers.push(newSupplier);
    }

    saveAllData();
    closeModal();
}

/**
 * Deletes a supplier.
 * @param {number} id - The ID of the supplier to delete.
 */
function deleteSupplier(id) {
    // Basic check: prevent deletion if supplier is linked to products
    const isSupplierUsed = data.products.some(p => p.supplierId === id);
    if (isSupplierUsed) {
        alert('Cannot delete supplier: they are still linked to one or more products.');
        return;
    }

    const supplier = findItem(data.suppliers, id);
    if (!supplier) return;

    if (confirm(`Are you sure you want to delete "${supplier.name}"? This action cannot be undone.`)) {
        data.suppliers = data.suppliers.filter(s => s.id !== id);
        saveAllData();
        switchPage('suppliers'); // Re-render page
        showNotification('Supplier deleted successfully', 'success');
    }
}

/**
 * Handles Record Purchase submission (incoming stock).
 */
function handlePurchaseSubmit(form) {
    const productId = parseInt(form.elements['form-productId'].value);
    const quantity = parseInt(form.elements['form-quantity'].value);
    const unitCost = parseFloat(form.elements['form-unitCost'].value);
    const date = form.elements['form-date'].value;
    const supplierId = parseInt(form.elements['form-supplierId'].value);

    // Validation
    if (!productId) { alert('Please select a product.'); return; }
    if (quantity <= 0) { alert('Quantity must be greater than zero.'); return; }
    if (unitCost <= 0) { alert('Unit cost must be greater than zero.'); return; }
    if (!date) { alert('Please select a date.'); return; }
    if (!supplierId) { alert('Please select a supplier.'); return; }

    const newPurchase = {
        id: Date.now(),
        date,
        productId,
        supplierId,
        quantity,
        unitCost,
        totalCost: quantity * unitCost,
        reference: form.elements['form-reference'].value || 'N/A'
    };

    // 1. Add to Purchase History
    data.purchases.push(newPurchase);

    // 2. Update Product Quantity
    data.products = data.products.map(p => 
        p.id === productId ? { ...p, quantity: p.quantity + quantity, costPrice: unitCost } : p
    ); // Also updates the product's cost price to the latest unit cost

    saveAllData();
    closeModal();
    showNotification('Purchase recorded successfully! Stock updated.', 'success');
}

/**
 * Checks for sufficient stock during a sale.
 */
function checkSaleStock() {
    const productSelect = document.getElementById('form-productId');
    const quantityInput = document.getElementById('form-quantity');
    const stockCheckMessage = document.getElementById('sale-stock-check');

    const productId = parseInt(productSelect.value);
    const requestedQuantity = parseInt(quantityInput.value);
    const product = getProductById(productId);

    stockCheckMessage.textContent = '';
    if (!product || isNaN(requestedQuantity) || requestedQuantity <= 0) return;

    if (requestedQuantity > product.quantity) {
        stockCheckMessage.textContent = `Insufficient stock! Only ${product.quantity} units available.`;
    }
}

/**
 * Handles Record Sale submission.
 */
function handleSaleSubmit(form) {
    const productId = parseInt(form.elements['form-productId'].value);
    const quantity = parseInt(form.elements['form-quantity'].value);
    const date = form.elements['form-date'].value;
    const customer = form.elements['form-customer'].value.trim();
    const product = getProductById(productId);

    // Validation
    if (!productId) { alert('Please select a product.'); return; }
    if (quantity <= 0) { alert('Quantity must be greater than zero.'); return; }
    if (!date) { alert('Please select a date.'); return; }
    if (!customer) { alert('Customer/Reference is required.'); return; }
    if (!product) { alert('Product not found.'); return; }
    
    // Check for insufficient stock (Validation)
    if (quantity > product.quantity) {
        alert('Sale failed: Insufficient stock! Available: ' + product.quantity);
        return;
    }

    const totalSale = quantity * product.salePrice;

    const newSale = {
        id: Date.now(),
        date,
        productId,
        quantity,
        total: totalSale,
        customer
    };

    // 1. Add to Sales History
    data.sales.push(newSale);

    // 2. Decrease Product Quantity
    data.products = data.products.map(p => 
        p.id === productId ? { ...p, quantity: p.quantity - quantity } : p
    );

    saveAllData();
    
    // Show receipt
    closeModal();
    showReceipt(newSale, product);
    showNotification('Sale recorded successfully!', 'success');
}

/**
 * Shows the receipt modal after a successful sale.
 * @param {object} sale - The new sale record.
 * @param {object} product - The product sold.
 */
function showReceipt(sale, product) {
    const receiptModal = document.getElementById('receipt-modal');
    const receiptDetails = document.getElementById('receipt-details');
    
    receiptDetails.innerHTML = `
        <h4>Retail Receipt</h4>
        <p><strong>Date:</strong> ${sale.date}</p>
        <p><strong>Customer:</strong> ${sale.customer}</p>
        <p>-------------------------</p>
        <div id="receipt-items">
            <div class="receipt-item-row"><span>${product.name}</span><span>@ ${formatCurrency(product.salePrice)}</span></div>
            <div class="receipt-item-row"><span>Qty: ${sale.quantity}</span><span>Subtotal: ${formatCurrency(sale.total)}</span></div>
        </div>
        <div class="receipt-total">
            <div class="receipt-item-row"><span>TOTAL:</span><span>${formatCurrency(sale.total)}</span></div>
        </div>
        <p style="text-align:center; margin-top: 15px;">Thank you for your business!</p>
    `;

    receiptModal.style.display = 'block';
    
    document.getElementById('close-receipt-btn').onclick = () => receiptModal.style.display = 'none';
    window.onclick = (event) => {
        if (event.target === receiptModal) receiptModal.style.display = 'none';
    };
}

// --- V. UI Rendering and Navigation ---

/**
 * Switches the active page (SPA effect).
 * @param {string} pageId - The ID of the page section to show.
 */
function switchPage(pageId) {
    document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.nav-btn[data-page="${pageId}"]`).classList.add('active');

    // Render content for the active page
    if (pageId === 'dashboard') renderDashboard();
    if (pageId === 'products') renderProductsPage();
    if (pageId === 'suppliers') renderSuppliersPage();
    if (pageId === 'purchase') renderPurchaseHistory();
    if (pageId === 'sales') renderSalesHistory();
    if (pageId === 'reports') renderReportsPage();
}

/**
 * Renders the Dashboard with calculated statistics.
 */
function renderDashboard() {
    const stats = calculateDashboardStats();
    
    document.getElementById('stat-total-products').textContent = stats.totalProducts;
    document.getElementById('stat-stock-value').textContent = formatCurrency(stats.totalStockValue);
    document.getElementById('stat-recent-sales').textContent = formatCurrency(stats.totalRecentSales);
    document.getElementById('stat-low-stock-count').textContent = stats.lowStockCount;

    // Render Low Stock Alert List
    const lowStockList = document.getElementById('low-stock-list');
    if (stats.lowStockProducts.length === 0) {
        lowStockList.innerHTML = '<p class="no-data">✅ All stock levels are good!</p>';
    } else {
        const table = document.createElement('table');
        table.classList.add('data-table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Current Stock</th>
                    <th>Reorder Level</th>
                </tr>
            </thead>
            <tbody>
                ${stats.lowStockProducts.map(p => `
                    <tr>
                        <td>${p.name}</td>
                        <td class="stock-low stock-badge">${p.quantity}</td>
                        <td>${p.reorderLevel}</td>
                    </tr>
                `).join('')}
            </tbody>
        `;
        lowStockList.innerHTML = '';
        lowStockList.appendChild(table);
    }
    
    // Render Recent Sales List
    const recentSalesList = document.getElementById('recent-sales-list');
    const last5Sales = data.sales.slice(-5).reverse();
    if (last5Sales.length === 0) {
        recentSalesList.innerHTML = '<p class="no-data">No recent sales recorded.</p>';
    } else {
        recentSalesList.innerHTML = last5Sales.map(s => {
            const product = getProductById(s.productId);
            return `
                <div class="recent-item">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: 600;">${s.customer} bought ${s.quantity}x ${product ? product.name : 'Unknown Product'}</span>
                        <span style="color: var(--secondary-color); font-weight: 700; font-size: 1.1rem;">${formatCurrency(s.total)}</span>
                    </div>
                    <span style="font-size: 0.85rem; color: var(--text-light);">📅 ${s.date}</span>
                </div>
            `;
        }).join('');
    }
}

/**
 * Renders the Products page content, including search, filter, and table.
 */
function renderProductsPage() {
    const tableBody = document.querySelector('#product-list .data-table tbody');
    const searchInput = document.getElementById('product-search');
    const filterSelect = document.getElementById('product-filter-category');
    const sortSelect = document.getElementById('product-sort');

    // Populate category filter options
    const categories = [...new Set(data.products.map(p => p.category))];
    filterSelect.innerHTML = `<option value="all">All Categories</option>` + categories.map(c => `<option value="${c}">${c}</option>`).join('');
    
    // Set current filter/sort/search values
    filterSelect.value = filterSelect.dataset.current || 'all';
    sortSelect.value = sortSelect.dataset.current || 'name-asc';
    searchInput.value = searchInput.dataset.current || '';

    const filterProducts = () => {
        const searchTerm = searchInput.value.toLowerCase();
        const categoryFilter = filterSelect.value;
        const sortBy = sortSelect.value;
        
        searchInput.dataset.current = searchTerm;
        filterSelect.dataset.current = categoryFilter;
        sortSelect.dataset.current = sortBy;

        let filteredProducts = data.products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm) || p.sku.toLowerCase().includes(searchTerm);
            const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
            return matchesSearch && matchesCategory;
        });

        // Sort Logic
        filteredProducts.sort((a, b) => {
            if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
            if (sortBy === 'quantity-desc') return b.quantity - a.quantity;
            if (sortBy === 'price-asc') return a.salePrice - b.salePrice;
            return 0;
        });

        tableBody.innerHTML = '';
        if (filteredProducts.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" class="no-data">No products found matching the criteria.</td></tr>';
            return;
        }

        filteredProducts.forEach(product => {
            const supplier = getSupplierById(product.supplierId);
            let stockClass = 'stock-high';
            if (product.quantity <= product.reorderLevel) stockClass = 'stock-low';
            else if (product.quantity <= product.reorderLevel * 2) stockClass = 'stock-medium';
            
            const profitMargin = ((product.salePrice - product.costPrice) / product.costPrice * 100).toFixed(1);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.sku}</td>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td><span class="stock-badge ${stockClass}">${product.quantity}</span></td>
                <td>${formatCurrency(product.salePrice)}</td>
                <td>${supplier ? supplier.name : 'N/A'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="edit-btn" title="Edit" onclick="openModal('product', findItem(data.products, ${product.id}))"><i class="material-icons">edit</i></button>
                        <button class="delete-btn" title="Delete" onclick="deleteProduct(${product.id})"><i class="material-icons">delete</i></button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });
    };

    // Attach event listeners (if not already attached)
    if (!searchInput.dataset.initialized) {
        searchInput.addEventListener('input', filterProducts);
        filterSelect.addEventListener('change', filterProducts);
        sortSelect.addEventListener('change', filterProducts);
        searchInput.dataset.initialized = 'true';
    }
    
    filterProducts(); // Initial render
}

/**
 * Renders the Suppliers page content as a grid of cards.
 */
function renderSuppliersPage() {
    const supplierList = document.getElementById('supplier-list');
    supplierList.innerHTML = '';

    if (data.suppliers.length === 0) {
        supplierList.innerHTML = '<p class="no-data">No suppliers found.</p>';
        return;
    }

    data.suppliers.forEach(supplier => {
        const card = document.createElement('div');
        card.classList.add('supplier-card');
        card.innerHTML = `
            <div class="supplier-actions">
                <button class="edit-btn" title="Edit supplier" onclick="openModal('supplier', findItem(data.suppliers, ${supplier.id}))"><i class="material-icons">edit</i></button>
                <button class="delete-btn" title="Delete supplier" onclick="deleteSupplier(${supplier.id})"><i class="material-icons">delete</i></button>
            </div>
            <h4>🏢 ${supplier.name}</h4>
            <div style="border-left: 3px solid var(--primary-color); padding-left: 12px; margin-top: 12px;">
                <p><strong>👤 Contact:</strong> ${supplier.contact}</p>
                <p><strong>📧 Email:</strong> <a href="mailto:${supplier.email}" style="color: var(--primary-color);">${supplier.email}</a></p>
                <p><strong>📱 Phone:</strong> ${supplier.phone || 'N/A'}</p>
                <p><strong>⏱️ Lead Time:</strong> ${supplier.leadTime || 'N/A'}</p>
            </div>
        `;
        supplierList.appendChild(card);
    });
}

function renderPurchaseHistory() {
    const tableBody = document.querySelector('#purchase-history-list .data-table tbody');
    tableBody.innerHTML = '';

    const sortedPurchases = data.purchases.slice().sort((a, b) => new Date(b.date) - new Date(a.date));

    if (sortedPurchases.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="no-data">No purchase records found.</td></tr>';
        return;
    }

    let totalPurchaseValue = 0;

    sortedPurchases.forEach(purchase => {
        const product = getProductById(purchase.productId);
        const supplier = getSupplierById(purchase.supplierId);
        totalPurchaseValue += purchase.totalCost;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${purchase.date}</td>
            <td>${product ? product.name : 'N/A'}</td>
            <td>${supplier ? supplier.name : 'N/A'}</td>
            <td>${purchase.quantity}</td>
            <td>${formatCurrency(purchase.unitCost)}</td>
            <td style="font-weight: 600; color: var(--primary-color);">${formatCurrency(purchase.totalCost)}</td>
        `;
        tableBody.appendChild(row);
    });

    // Add total row
    const totalRow = document.createElement('tr');
    totalRow.style.cssText = 'background-color: #f3f4f6; font-weight: 700; border-top: 2px solid var(--border-color);';
    totalRow.innerHTML = `
        <td colspan="5">Total Purchase Value</td>
        <td style="color: var(--primary-color);">${formatCurrency(totalPurchaseValue)}</td>
    `;
    tableBody.appendChild(totalRow);
}

/**
 * Renders the Sales History table.
 */
function renderSalesHistory() {
    const tableBody = document.querySelector('#sales-history-list .data-table tbody');
    tableBody.innerHTML = '';

    const sortedSales = data.sales.slice().sort((a, b) => new Date(b.date) - new Date(a.date));

    if (sortedSales.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" class="no-data">No sales records found.</td></tr>';
        return;
    }

    let totalSalesRevenue = 0;
    let totalProfit = 0;

    sortedSales.forEach(sale => {
        const product = getProductById(sale.productId);
        totalSalesRevenue += sale.total;
        const profit = product ? (product.salePrice - product.costPrice) * sale.quantity : 0;
        totalProfit += profit;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${sale.date}</td>
            <td>${product ? product.name : 'N/A'}</td>
            <td>${sale.quantity}</td>
            <td style="color: var(--secondary-color); font-weight: 700;">${formatCurrency(sale.total)}</td>
            <td>${sale.customer}</td>
        `;
        tableBody.appendChild(row);
    });

    // Add totals row
    const totalRow = document.createElement('tr');
    totalRow.style.cssText = 'background-color: #f3f4f6; font-weight: 700; border-top: 2px solid var(--border-color);';
    totalRow.innerHTML = `
        <td colspan="3">Total Revenue</td>
        <td style="color: var(--secondary-color);">${formatCurrency(totalSalesRevenue)}</td>
        <td></td>
    `;
    tableBody.appendChild(totalRow);
}

/**
 * Renders the Reports page content.
 */
function renderReportsPage() {
    // 1. Low Stock Report (same logic as dashboard, just more formal table)
    const lowStockProducts = calculateDashboardStats().lowStockProducts;
    const lowStockTableBody = document.querySelector('#report-low-stock .data-table tbody');
    lowStockTableBody.innerHTML = '';
    
    if (lowStockProducts.length === 0) {
        lowStockTableBody.innerHTML = '<tr><td colspan="4" class="no-data">✅ All stock levels are good!</td></tr>';
    } else {
        lowStockProducts.forEach(p => {
            const supplier = getSupplierById(p.supplierId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${p.name}</td>
                <td class="stock-low stock-badge">${p.quantity}</td>
                <td>${p.reorderLevel}</td>
                <td>${supplier ? supplier.name : 'N/A'}</td>
            `;
            lowStockTableBody.appendChild(row);
        });
    }

    // 2. Purchase History Report (same as Purchase page)
    const purchaseReportDiv = document.getElementById('report-purchase-history');
    purchaseReportDiv.innerHTML = document.getElementById('purchase-history-list').innerHTML;
    
    // 3. Sales Summary by Date Range
    const generateReportBtn = document.getElementById('generate-sales-report-btn');
    if (!generateReportBtn.dataset.initialized) {
        generateReportBtn.addEventListener('click', generateSalesSummaryReport);
        generateReportBtn.dataset.initialized = 'true';
    }
    
    // Initial empty state for Sales Summary
    document.getElementById('sales-summary-output').innerHTML = '<p class="no-data">Select a date range and click "Generate Report" to view sales summary.</p>';
}

/**
 * Generates and displays the Sales Summary Report for a date range.
 */
function generateSalesSummaryReport() {
    const startDate = document.getElementById('sales-report-start').value;
    const endDate = document.getElementById('sales-report-end').value;
    const outputDiv = document.getElementById('sales-summary-output');

    if (!startDate || !endDate) {
        alert('Please select both a start and end date.');
        return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setDate(end.getDate() + 1); // Include the end date fully

    const filteredSales = data.sales.filter(s => {
        const saleDate = new Date(s.date);
        return saleDate >= start && saleDate < end;
    });

    if (filteredSales.length === 0) {
        outputDiv.innerHTML = `<p class="no-data">No sales recorded between ${startDate} and ${endDate}.</p>`;
        return;
    }

    const summary = filteredSales.reduce((acc, sale) => {
        const product = getProductById(sale.productId);
        const name = product ? product.name : 'Unknown Product';
        
        if (!acc[name]) {
            acc[name] = { quantity: 0, total: 0, profit: 0, costPrice: product ? product.costPrice : 0 };
        }
        
        acc[name].quantity += sale.quantity;
        acc[name].total += sale.total;
        acc[name].profit += (product ? (product.salePrice - product.costPrice) : 0) * sale.quantity;
        return acc;
    }, {});

    let totalRevenue = 0;
    let totalProfit = 0;

    const summaryTable = document.createElement('table');
    summaryTable.classList.add('data-table');
    summaryTable.innerHTML = `
        <thead>
            <tr>
                <th>Product Name</th>
                <th>Units Sold</th>
                <th>Total Revenue</th>
                <th>Estimated Profit</th>
            </tr>
        </thead>
        <tbody>
            ${Object.keys(summary).map(name => {
                totalRevenue += summary[name].total;
                totalProfit += summary[name].profit;
                return `
                    <tr>
                        <td>${name}</td>
                        <td>${summary[name].quantity}</td>
                        <td style="color: var(--secondary-color);">${formatCurrency(summary[name].total)}</td>
                        <td>${formatCurrency(summary[name].profit)}</td>
                    </tr>
                `;
            }).join('')}
            <tr style="font-weight: bold; background-color: #f0f0f0;">
                <td colspan="2">TOTALS</td>
                <td style="color: var(--secondary-color);">${formatCurrency(totalRevenue)}</td>
                <td>${formatCurrency(totalProfit)}</td>
            </tr>
        </tbody>
    `;

    outputDiv.innerHTML = '';
    outputDiv.appendChild(summaryTable);
}

// --- VI. Initialization ---

/**
 * Capitalizes the first letter of a string.
 */
function capitalize(s) {
    if (typeof s !== 'string') return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Initializes the application.
 */
function init() {
    loadData();
    switchPage('dashboard');
}

// Start the application when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);