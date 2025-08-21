// Globale Variablen
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];
let categories = [];

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// App Initialisierung
function initializeApp() {
    updateCartUI();
    
    // Seiten-spezifische Initialisierung
    const currentPage = window.location.pathname;
    
    if (currentPage === '/' || currentPage === '/index.html') {
        loadFeaturedProducts();
        loadCategories();
        setupContactForm();
    }
    
    // Event Listeners
    setupEventListeners();
}

// Event Listeners Setup
function setupEventListeners() {
    // Cart Icon Click
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.addEventListener('click', toggleCart);
    }
    
    // Mobile Menu Toggle (falls benötigt)
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    }
    
    // Smooth Scrolling für Anker-Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Featured Products laden
async function loadFeaturedProducts() {
    try {
        const response = await fetch('/api/products');
        const allProducts = await response.json();
        
        // Erste 6 Produkte als Featured anzeigen
        const featuredProducts = allProducts.slice(0, 6);
        
        const grid = document.getElementById('featured-grid');
        if (grid) {
            grid.innerHTML = '';
            featuredProducts.forEach(product => {
                grid.appendChild(createProductCard(product));
            });
        }
    } catch (error) {
        console.error('Fehler beim Laden der Featured Products:', error);
    }
}

// Kategorien laden
async function loadCategories() {
    try {
        const response = await fetch('/api/admin/categories');
        categories = await response.json();
        
        const grid = document.getElementById('categories-grid');
        if (grid) {
            grid.innerHTML = '';
            categories.forEach(category => {
                grid.appendChild(createCategoryCard(category));
            });
        }
    } catch (error) {
        console.error('Fehler beim Laden der Kategorien:', error);
    }
}

// Produkt-Karte erstellen
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const stockStatus = product.stock_quantity > 0 ? 
        `<span class="stock-available">✓ Verfügbar (${product.stock_quantity})</span>` :
        '<span class="stock-unavailable">Nicht verfügbar</span>';
    
    card.innerHTML = `
        <div class="product-image">
            ${product.image_url ? 
                `<img src="${product.image_url}" alt="${product.name}">` :
                '🏺'
            }
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description || ''}</p>
            <div class="product-details">
                ${product.dimensions ? `<small>📏 ${product.dimensions}</small><br>` : ''}
                ${product.glazing ? `<small>🎨 ${product.glazing}</small><br>` : ''}
            </div>
            <div class="product-price">${formatPrice(product.price)}</div>
            <div class="product-stock">${stockStatus}</div>
            <div class="product-actions">
                ${product.stock_quantity > 0 ? 
                    `<button onclick="addToCart(${product.id})" class="primary-button">
                        In den Warenkorb
                    </button>` :
                    '<button class="secondary-button" disabled>Ausverkauft</button>'
                }
                <button onclick="showProductModal(${product.id})" class="secondary-button">
                    Details
                </button>
            </div>
        </div>
    `;
    
    return card;
}

// Kategorie-Karte erstellen
function createCategoryCard(category) {
    const card = document.createElement('div');
    card.className = 'category-card';
    
    card.innerHTML = `
        <div class="category-image">
            <div class="category-icon">${getCategoryIcon(category.name)}</div>
        </div>
        <div class="category-info">
            <h3 class="category-name">${category.name}</h3>
            <p class="category-description">${category.description || ''}</p>
            <a href="/shop?category=${category.id}" class="category-link">
                Produkte ansehen
            </a>
        </div>
    `;
    
    return card;
}

// Kategorie-Icon ermitteln
function getCategoryIcon(categoryName) {
    const icons = {
        'Vasen': '🏺',
        'Tassen & Becher': '☕',
        'Teller & Schalen': '🍽️',
        'Töpfe & Pflanzen': '🪴',
        'Kunstobjekte': '🎨',
        'Lampen': '💡'
    };
    return icons[categoryName] || '🏺';
}

// Warenkorb-Funktionen
function addToCart(productId, quantity = 1) {
    // Prüfen ob Produkt bereits im Warenkorb
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        // Produktdaten holen
        fetchProductData(productId).then(product => {
            if (product && product.stock_quantity >= quantity) {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: quantity,
                    image_url: product.image_url
                });
                
                updateCartUI();
                saveCart();
                showMessage('Produkt wurde zum Warenkorb hinzugefügt!', 'success');
            } else {
                showMessage('Produkt nicht verfügbar oder nicht genügend Lagerbestand!', 'error');
            }
        });
        return;
    }
    
    updateCartUI();
    saveCart();
    showMessage('Warenkorb aktualisiert!', 'success');
}

// Produkt aus Warenkorb entfernen
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    saveCart();
}

// Warenkorb-Menge ändern
function updateCartQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = newQuantity;
            updateCartUI();
            saveCart();
        }
    }
}

// Warenkorb leeren
function clearCart() {
    if (confirm('Möchten Sie den Warenkorb wirklich leeren?')) {
        cart = [];
        updateCartUI();
        saveCart();
        showMessage('Warenkorb wurde geleert.', 'info');
    }
}

// Warenkorb UI aktualisieren
function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    
    // Anzahl der Artikel im Warenkorb
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    // Warenkorb-Inhalt
    if (cartItems) {
        cartItems.innerHTML = '';
        
        if (cart.length === 0) {
            cartItems.innerHTML = '<p>Ihr Warenkorb ist leer.</p>';
        } else {
            cart.forEach(item => {
                const cartItem = createCartItemElement(item);
                cartItems.appendChild(cartItem);
            });
        }
    }
    
    // Gesamtsumme
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (cartTotal) {
        cartTotal.textContent = formatPrice(total);
    }
}

// Warenkorb-Element erstellen
function createCartItemElement(item) {
    const div = document.createElement('div');
    div.className = 'cart-item';
    
    div.innerHTML = `
        <div class="cart-item-image">
            ${item.image_url ? 
                `<img src="${item.image_url}" alt="${item.name}">` :
                '🏺'
            }
        </div>
        <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">${formatPrice(item.price)}</div>
            <div class="quantity-controls">
                <button onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
            </div>
        </div>
        <button onclick="removeFromCart(${item.id})" class="remove-item">×</button>
    `;
    
    return div;
}

// Warenkorb Toggle
function toggleCart() {
    const cartSidebar = document.getElementById('cart-sidebar');
    if (cartSidebar) {
        cartSidebar.classList.toggle('open');
    }
}

// Zur Kasse gehen
function goToCheckout() {
    if (cart.length === 0) {
        showMessage('Ihr Warenkorb ist leer!', 'error');
        return;
    }
    
    // Warenkorb-Daten für Checkout-Seite speichern
    localStorage.setItem('checkoutCart', JSON.stringify(cart));
    window.location.href = '/checkout';
}

// Warenkorb speichern
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Produktdaten abrufen
async function fetchProductData(productId) {
    try {
        const response = await fetch(`/api/products/${productId}`);
        if (response.ok) {
            return await response.json();
        }
        return null;
    } catch (error) {
        console.error('Fehler beim Laden der Produktdaten:', error);
        return null;
    }
}

// Produkt-Modal anzeigen
async function showProductModal(productId) {
    const product = await fetchProductData(productId);
    if (!product) {
        showMessage('Produktdaten konnten nicht geladen werden.', 'error');
        return;
    }
    
    const modal = document.getElementById('product-modal');
    const modalContent = document.getElementById('modal-product-details');
    
    if (modal && modalContent) {
        modalContent.innerHTML = `
            <div class="product-modal-content">
                <div class="product-modal-image">
                    ${product.image_url ? 
                        `<img src="${product.image_url}" alt="${product.name}">` :
                        '<div class="placeholder-image">🏺</div>'
                    }
                </div>
                <div class="product-modal-info">
                    <h2>${product.name}</h2>
                    <p class="product-description">${product.description || ''}</p>
                    
                    <div class="product-specifications">
                        <h4>Spezifikationen</h4>
                        ${product.dimensions ? `<p><strong>Abmessungen:</strong> ${product.dimensions}</p>` : ''}
                        ${product.weight ? `<p><strong>Gewicht:</strong> ${product.weight} kg</p>` : ''}
                        ${product.glazing ? `<p><strong>Glasur:</strong> ${product.glazing}</p>` : ''}
                        ${product.firing_temperature ? `<p><strong>Brenntemperatur:</strong> ${product.firing_temperature}°C</p>` : ''}
                        <p><strong>Kategorie:</strong> ${product.category_name || 'Unbekannt'}</p>
                    </div>
                    
                    <div class="product-pricing">
                        <div class="price">${formatPrice(product.price)}</div>
                        <div class="stock-info">
                            ${product.stock_quantity > 0 ? 
                                `<span class="in-stock">✓ ${product.stock_quantity} verfügbar</span>` :
                                '<span class="out-of-stock">Ausverkauft</span>'
                            }
                        </div>
                    </div>
                    
                    <div class="modal-actions">
                        ${product.stock_quantity > 0 ? 
                            `<button onclick="addToCart(${product.id}); closeProductModal();" class="primary-button">
                                In den Warenkorb
                            </button>` :
                            '<button class="secondary-button" disabled>Ausverkauft</button>'
                        }
                        <button onclick="closeProductModal()" class="secondary-button">Schließen</button>
                    </div>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }
}

// Produkt-Modal schließen
function closeProductModal() {
    const modal = document.getElementById('product-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Kontaktformular Setup
function setupContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Hier könnte eine echte E-Mail-Funktionalität implementiert werden
            showMessage('Vielen Dank für Ihre Nachricht! Wir melden uns bald bei Ihnen.', 'success');
            contactForm.reset();
        });
    }
}

// Mobile Menu Toggle
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.classList.toggle('mobile-active');
    }
}

// Utility-Funktionen
function formatPrice(price) {
    return new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: 'EUR'
    }).format(price);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('de-DE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function showMessage(message, type = 'info') {
    // Erstelle eine Benachrichtigung
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;
    
    // Füge CSS-Styles hinzu wenn nicht vorhanden
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                z-index: 9999;
                display: flex;
                align-items: center;
                gap: 1rem;
                min-width: 300px;
                animation: slideIn 0.3s ease;
            }
            
            .notification.success {
                background: #d4edda;
                color: #155724;
                border-left: 4px solid #28a745;
            }
            
            .notification.error {
                background: #f8d7da;
                color: #721c24;
                border-left: 4px solid #dc3545;
            }
            
            .notification.info {
                background: #d1ecf1;
                color: #0c5460;
                border-left: 4px solid #17a2b8;
            }
            
            .notification button {
                background: none;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                opacity: 0.7;
            }
            
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Zur Seite hinzufügen
    document.body.appendChild(notification);
    
    // Nach 5 Sekunden automatisch entfernen
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Event-Handler für Modal-Schließung bei Klick außerhalb
document.addEventListener('click', function(e) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
});

// Scroll-basierte Animationen (optional)
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Elemente für Animation markieren
    document.querySelectorAll('.product-card, .category-card, .stat-card').forEach(el => {
        observer.observe(el);
    });
}

// Seite vollständig geladen
window.addEventListener('load', function() {
    initScrollAnimations();
});

// Zur Homepage gehen (für Success-Modal)
function goToHome() {
    window.location.href = '/';
}
