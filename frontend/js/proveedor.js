// ============================================
// proveedor.js - Perfil público del proveedor
// ============================================

// Obtener provider_id de la URL
const urlParams = new URLSearchParams(window.location.search);
const providerId = urlParams.get('id');

// Elementos del DOM
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const providerContent = document.getElementById('providerContent');
const errorMessage = document.getElementById('errorMessage');

// ============================================
// CARGAR PERFIL DEL PROVEEDOR
// ============================================
async function loadProviderProfile() {
    if (!providerId) {
        showError('No se especificó un proveedor.');
        return;
    }

    try {
        const response = await fetch(`/provider/${providerId}`);
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || 'Error al cargar perfil');
        }
        const provider = await response.json();
        renderProvider(provider);
    } catch (error) {
        showError(error.message);
    }
}

// ============================================
// RENDERIZAR PERFIL
// ============================================
function renderProvider(provider) {
    // Breadcrumb
    document.getElementById('breadcrumbName').textContent = provider.user_name;

    // Banner / Imagen
    const banner = document.getElementById('providerBanner');
    banner.src = provider.company_image || 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80';
    banner.alt = provider.user_name;
    banner.onerror = function() {
        this.src = 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80';
    };

    // Nombre
    document.getElementById('providerName').textContent = provider.user_name;

    // Categoría
    const categoryBadge = document.getElementById('categoryBadge');
    const categoryColors = {
        'veterinaria': { bg: 'bg-green-500/30', text: 'text-green-200', icon: 'fa-stethoscope', label: 'Veterinaria' },
        'servicios': { bg: 'bg-blue-500/30', text: 'text-blue-200', icon: 'fa-scissors', label: 'Servicios' },
        'productos': { bg: 'bg-red-500/30', text: 'text-red-200', icon: 'fa-bone', label: 'Productos' }
    };
    const cat = categoryColors[provider.service_type] || categoryColors['servicios'];
    categoryBadge.className = `text-xs font-bold px-3 py-1 rounded-full ${cat.bg} ${cat.text} backdrop-blur-sm`;
    categoryBadge.innerHTML = `<i class="fa-solid ${cat.icon} mr-1"></i> ${cat.label}`;

    // Rating
    const rating = provider.rating || 4.5;
    document.getElementById('ratingValue').textContent = rating.toFixed(1);
    document.getElementById('reviewCount').textContent = `(${provider.review_count || 0} reseñas)`;
    document.getElementById('ratingBig').textContent = rating.toFixed(1);
    document.getElementById('ratingTotal').textContent = `${provider.review_count || 0} valoraciones`;

    // Estrellas
    const starsContainer = document.getElementById('ratingStars');
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;
    let starsHtml = '';
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) starsHtml += '<i class="fa-solid fa-star"></i>';
        else if (i === fullStars && hasHalf) starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
        else starsHtml += '<i class="fa-regular fa-star"></i>';
    }
    starsContainer.innerHTML = starsHtml;

    // Dirección
    const addressEl = document.getElementById('providerAddress');
    const addressText = [provider.address, provider.neighborhood].filter(Boolean).join(', ') || 'Dirección no especificada';
    addressEl.querySelector('span').textContent = addressText;

    // Info rápida
    document.getElementById('openingHours').textContent = provider.opening_hours || 'No especificado';
    document.getElementById('providerPhone').textContent = provider.phone || provider.user_phone || 'No especificado';
    document.getElementById('promoCount').textContent = provider.promotions ? provider.promotions.length : 0;
    document.getElementById('serviceCount').textContent = provider.services ? provider.services.length : 0;

    // Descripción
    document.getElementById('providerDescription').textContent = provider.description || 'Sin descripción disponible.';

    // Servicios (con botón de contratar solo para veterinaria y servicios)
    renderServices(provider.services || [], provider.service_type);

    // Promociones
    renderPromotions(provider.promotions || []);

    // Reseñas
    renderReviews(provider.reviews || []);

    // Mapa
    renderMap(provider.latitude, provider.longitude, addressText);

    // Mostrar contenido
    loadingState.classList.add('hidden');
    providerContent.classList.remove('hidden');
}

// ============================================
// VARIABLES GLOBALES DEL CARRITO DE PRODUCTOS
// ============================================
let cartItems = {}; // { serviceId: { service, quantity } }
let selectedDeliveryMode = 'local'; // 'local' o 'home'
const DELIVERY_COST = 2500;

// ============================================
// RENDERIZAR SERVICIOS
// ============================================
function renderServices(services, serviceType) {
    const container = document.getElementById('servicesList');
    if (services.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-sm col-span-full">No hay servicios disponibles.</p>';
        return;
    }

    // Solo mostrar botón "Contratar" para veterinaria y servicios
    const canReserve = serviceType === 'veterinaria' || serviceType === 'servicios';
    // Mostrar contador de productos para proveedores de productos
    const isProducts = serviceType === 'productos';

    container.innerHTML = services.map(service => {
        const qty = cartItems[service.id] ? cartItems[service.id].quantity : 0;
        return `
        <div class="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:shadow-md transition-all flex flex-col justify-between">
            <div>
                <div class="flex justify-between items-start mb-2">
                    <h4 class="font-bold text-sm">${service.name}</h4>
                    ${service.price > 0 ? `<span class="text-gold font-bold text-sm">$${service.price.toLocaleString('es-AR')}</span>` : '<span class="text-green-600 text-xs font-bold">Consultar</span>'}
                </div>
                ${service.category ? `<span class="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">${service.category}</span>` : ''}
                ${service.description ? `<p class="text-xs text-gray-500 mt-2">${service.description}</p>` : ''}
            </div>
            <div class="mt-3 flex items-center gap-2">
                ${canReserve ? `
                    <button onclick="openReservationModal(${service.id}, '${service.name.replace(/'/g, "\\'")}', ${service.price})" class="bg-gold hover:bg-gold-dark text-white px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1">
                        <i class="fa-solid fa-check"></i> Contratar
                    </button>
                ` : ''}
                ${isProducts && service.price > 0 ? `
                    <div class="qty-control" id="qty-${service.id}">
                        <button class="qty-minus" onclick="decreaseQty(${service.id}, '${service.name.replace(/'/g, "\\'")}', ${service.price})">
                            <i class="fa-solid fa-minus"></i>
                        </button>
                        <span class="qty-value" id="qty-value-${service.id}">${qty}</span>
                        <button class="qty-plus" onclick="increaseQty(${service.id}, '${service.name.replace(/'/g, "\\'")}', ${service.price})">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
    `}).join('');
}

// ============================================
// FUNCIONES DEL CARRITO DE PRODUCTOS
// ============================================

function increaseQty(serviceId, serviceName, servicePrice) {
    if (!cartItems[serviceId]) {
        cartItems[serviceId] = {
            service: { id: serviceId, name: serviceName, price: servicePrice },
            quantity: 0
        };
    }
    cartItems[serviceId].quantity++;
    updateCartUI();
}

function decreaseQty(serviceId, serviceName, servicePrice) {
    if (!cartItems[serviceId]) return;
    cartItems[serviceId].quantity--;
    if (cartItems[serviceId].quantity <= 0) {
        delete cartItems[serviceId];
    }
    updateCartUI();
}

function updateCartUI() {
    // Actualizar contadores visuales en cada producto
    Object.keys(cartItems).forEach(id => {
        const valEl = document.getElementById(`qty-value-${id}`);
        if (valEl) {
            valEl.textContent = cartItems[id].quantity;
        }
    });

    // También actualizar productos que ahora tienen qty 0 (se reinician visualmente)
    // Recorrer todos los qty-value del DOM y si no están en cartItems, poner 0
    document.querySelectorAll('[id^="qty-value-"]').forEach(el => {
        const id = el.id.replace('qty-value-', '');
        if (!cartItems[id]) {
            el.textContent = '0';
        }
    });

    // Actualizar carrito flotante
    updateFloatingCart();
}

function updateFloatingCart() {
    const cartBtn = document.getElementById('cartFloating');
    const badge = document.getElementById('cartBadge');
    const totalEl = document.getElementById('cartTotal');

    const totalItems = Object.values(cartItems).reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = Object.values(cartItems).reduce((sum, item) => sum + (item.service.price * item.quantity), 0);

    if (totalItems > 0) {
        cartBtn.style.display = 'flex';
        badge.textContent = totalItems;
        totalEl.textContent = `$${totalPrice.toLocaleString('es-AR')}`;
    } else {
        cartBtn.style.display = 'none';
    }
}

// ============================================
// MODAL DE COMPRA
// ============================================
function openPurchaseModal() {
    const savedUser = localStorage.getItem('user');
    if (!savedUser) {
        showToast('Debés iniciar sesión para comprar', 'error');
        openModal('login');
        return;
    }

    const user = JSON.parse(savedUser);
    if (user.user_type !== 'usuario') {
        showToast('Solo los usuarios pueden comprar productos', 'error');
        return;
    }

    // Verificar que haya productos en el carrito
    const items = Object.values(cartItems);
    if (items.length === 0) {
        showToast('No hay productos en el carrito', 'error');
        return;
    }

    // Renderizar lista de productos
    renderPurchaseItems();

    // Resetear modo de entrega
    selectedDeliveryMode = 'local';
    document.getElementById('deliveryLocal').classList.add('border-gold');
    document.getElementById('deliveryLocal').classList.remove('border-gray-200');
    document.getElementById('deliveryHome').classList.remove('border-gold');
    document.getElementById('deliveryHome').classList.add('border-gray-200');
    document.getElementById('deliveryCostLine').classList.add('hidden');

    // Mostrar modal
    const modal = document.getElementById('purchaseModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    setTimeout(() => modal.classList.remove('opacity-0'), 50);
}

function closePurchaseModal() {
    const modal = document.getElementById('purchaseModal');
    modal.classList.add('opacity-0');
    document.body.style.overflow = '';
    setTimeout(() => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }, 300);
}

function renderPurchaseItems() {
    const container = document.getElementById('purchaseItemsList');
    const items = Object.values(cartItems);

    if (items.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-sm text-center py-4">No hay productos en el carrito</p>';
        return;
    }

    container.innerHTML = items.map(item => `
        <div class="purchase-item">
            <div>
                <p class="font-bold text-sm">${item.service.name}</p>
                <p class="text-xs text-gray-500">$${item.service.price.toLocaleString('es-AR')} x ${item.quantity}</p>
            </div>
            <div class="text-right">
                <p class="font-bold text-sm">$${(item.service.price * item.quantity).toLocaleString('es-AR')}</p>
            </div>
        </div>
    `).join('');

    updatePurchaseTotal();
}

function updatePurchaseTotal() {
    const items = Object.values(cartItems);
    const subtotal = items.reduce((sum, item) => sum + (item.service.price * item.quantity), 0);
    const total = selectedDeliveryMode === 'home' ? subtotal + DELIVERY_COST : subtotal;
    document.getElementById('purchaseTotal').textContent = `$${total.toLocaleString('es-AR')}`;
}

function selectDeliveryMode(mode) {
    selectedDeliveryMode = mode;
    
    const localEl = document.getElementById('deliveryLocal');
    const homeEl = document.getElementById('deliveryHome');
    const costLine = document.getElementById('deliveryCostLine');

    if (mode === 'local') {
        localEl.classList.add('border-gold');
        localEl.classList.remove('border-gray-200');
        homeEl.classList.remove('border-gold');
        homeEl.classList.add('border-gray-200');
        document.querySelector('#deliveryLocal input[type="radio"]').checked = true;
        costLine.classList.add('hidden');
    } else {
        homeEl.classList.add('border-gold');
        homeEl.classList.remove('border-gray-200');
        localEl.classList.remove('border-gold');
        localEl.classList.add('border-gray-200');
        document.querySelector('#deliveryHome input[type="radio"]').checked = true;
        costLine.classList.remove('hidden');
    }

    updatePurchaseTotal();
}

// ============================================
// MODAL DE PAGO
// ============================================
function proceedToPayment() {
    closePurchaseModal();
    
    // Mostrar modal de pago
    const modal = document.getElementById('paymentModal');
    document.getElementById('paymentQrState').classList.remove('hidden');
    document.getElementById('paymentConfirmState').classList.add('hidden');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    setTimeout(() => modal.classList.remove('opacity-0'), 50);

    // Simular espera de 5 segundos y luego mostrar confirmación
    setTimeout(() => {
        showPaymentConfirmation();
    }, 5000);
}

function showPaymentConfirmation() {
    document.getElementById('paymentQrState').classList.add('hidden');
    document.getElementById('paymentConfirmState').classList.remove('hidden');

    // Datos de confirmación
    const providerName = document.getElementById('providerName').textContent;
    const items = Object.values(cartItems);
    const itemsSummary = items.map(item => `${item.service.name} (${item.quantity})`).join(', ');
    const subtotal = items.reduce((sum, item) => sum + (item.service.price * item.quantity), 0);
    const total = selectedDeliveryMode === 'home' ? subtotal + DELIVERY_COST : subtotal;

    document.getElementById('purchaseConfirmProvider').textContent = providerName;
    document.getElementById('purchaseConfirmItems').textContent = itemsSummary;
    document.getElementById('purchaseConfirmTotal').textContent = `$${total.toLocaleString('es-AR')}`;

    // Mensaje según modo de entrega
    if (selectedDeliveryMode === 'local') {
        const hours = currentProviderData?.opening_hours || 'en el horario del local';
        document.getElementById('purchaseConfirmDelivery').textContent = `Retiro en el local - Te esperamos ${hours}`;
    } else {
        const user = JSON.parse(localStorage.getItem('user'));
        const address = user.phone || 'tu dirección';
        document.getElementById('purchaseConfirmDelivery').textContent = `Envío a domicilio - El pedido tarda como máximo 24 hs hábiles en llegar a ${address}`;
    }

    // Vaciar carrito
    cartItems = {};
    updateCartUI();
}

function closeAllModals() {
    const paymentModal = document.getElementById('paymentModal');
    paymentModal.classList.add('opacity-0');
    document.body.style.overflow = '';
    setTimeout(() => {
        paymentModal.classList.add('hidden');
        paymentModal.classList.remove('flex');
    }, 300);
}

// Cerrar modales al hacer clic fuera
document.addEventListener('DOMContentLoaded', function() {
    const purchaseModal = document.getElementById('purchaseModal');
    const paymentModal = document.getElementById('paymentModal');

    if (purchaseModal) {
        purchaseModal.addEventListener('click', function(e) {
            if (e.target === purchaseModal) closePurchaseModal();
        });
    }
    if (paymentModal) {
        paymentModal.addEventListener('click', function(e) {
            if (e.target === paymentModal) closeAllModals();
        });
    }
});

// ============================================
// RENDERIZAR PROMOCIONES
// ============================================
function renderPromotions(promotions) {
    const container = document.getElementById('promotionsList');
    if (promotions.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-sm">No hay promociones activas.</p>';
        return;
    }

    container.innerHTML = promotions.map(promo => `
        <div class="bg-gradient-to-r from-gold/5 to-transparent rounded-xl p-4 border border-gold/20 hover:shadow-md transition-all">
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="text-[10px] font-bold bg-gold text-black-premium px-2 py-0.5 rounded-full uppercase">OFERTA</span>
                        <h4 class="font-bold text-sm">${promo.name}</h4>
                    </div>
                    ${promo.description ? `<p class="text-xs text-gray-500">${promo.description}</p>` : ''}
                </div>
                ${promo.price > 0 ? `<div class="text-right ml-4">
                    <p class="text-lg font-bold text-gold">$${promo.price.toLocaleString('es-AR')}</p>
                </div>` : '<div class="text-right ml-4"><span class="text-green-600 font-bold text-sm">GRATIS</span></div>'}
            </div>
        </div>
    `).join('');
}

// ============================================
// RENDERIZAR RESEÑAS
// ============================================
function renderReviews(reviews) {
    const container = document.getElementById('reviewsList');
    if (!reviews || reviews.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-sm text-center py-4">No hay valoraciones aún.</p>';
        return;
    }

    container.innerHTML = reviews.map(review => {
        let stars = '';
        for (let i = 0; i < 5; i++) {
            stars += i < review.rating ? '<i class="fa-solid fa-star"></i>' : '<i class="fa-regular fa-star"></i>';
        }
        return `
            <div class="pb-4 border-b border-gray-100 last:border-0">
                <div class="flex items-center justify-between mb-1">
                    <span class="text-sm font-bold">${review.user}</span>
                    <span class="text-xs text-gray-400">${review.date}</span>
                </div>
                <div class="text-gold text-xs mb-1">${stars}</div>
                <p class="text-xs text-gray-600">${review.comment}</p>
            </div>
        `;
    }).join('');
}

// ============================================
// RENDERIZAR MAPA (OpenStreetMap embebido)
// ============================================
function renderMap(lat, lng, address) {
    const iframe = document.getElementById('mapIframe');
    const mapLoading = document.getElementById('mapLoading');
    const mapAddress = document.getElementById('mapAddress');

    if (lat && lng) {
        iframe.src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01}%2C${lat - 0.01}%2C${lng + 0.01}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lng}`;
        iframe.onload = function() {
            mapLoading.classList.add('hidden');
        };
        mapAddress.innerHTML = `<i class="fa-solid fa-location-dot text-gold"></i> <a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" class="hover:text-gold transition-colors">${address} - Ver en Google Maps</a>`;
    } else {
        mapLoading.classList.add('hidden');
        iframe.style.display = 'none';
        mapAddress.innerHTML = '<i class="fa-solid fa-location-dot text-gold"></i> Ubicación no disponible';
    }
}

// ============================================
// MOSTRAR ERROR
// ============================================
function showError(msg) {
    loadingState.classList.add('hidden');
    errorState.classList.remove('hidden');
    errorMessage.textContent = msg;
}

// ============================================
// TOAST
// ============================================
function showToast(message, type = 'success') {
    const oldToast = document.querySelector('.toast-notification');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast-notification`;
    toast.style.background = type === 'success' ? '#16a34a' : '#dc2626';
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} text-lg"></i> ${message}`;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('opacity-100'), 100);
    setTimeout(() => {
        toast.classList.remove('opacity-100');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ============================================
// MODAL DE AUTENTICACIÓN (reutilizado de app.js)
// ============================================
const authModal = document.getElementById('authModal');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

function openModal(formType = 'login') {
    authModal.classList.remove('hidden');
    authModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    setTimeout(() => authModal.classList.remove('opacity-0'), 50);

    if (formType === 'register') {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    } else {
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
}

function closeModal() {
    authModal.classList.add('opacity-0');
    document.body.style.overflow = '';
    setTimeout(() => {
        authModal.classList.add('hidden');
        authModal.classList.remove('flex');
    }, 300);
}

function switchToRegister() {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
}

function switchToLogin() {
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
}

async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorEl = document.getElementById('loginError');

    if (!email || !password) {
        errorEl.textContent = 'Completá todos los campos.';
        errorEl.classList.remove('hidden');
        return;
    }

    const result = await loginUser({ email, password });
    if (result.success) {
        localStorage.setItem('user', JSON.stringify(result.data.user));
        closeModal();
        showToast(`¡Bienvenido, ${result.data.user.name}!`);
        updateUIAfterLogin(result.data.user);
    } else {
        errorEl.textContent = result.error || 'Error al iniciar sesión.';
        errorEl.classList.remove('hidden');
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const password2 = document.getElementById('regPassword2').value;
    const userType = document.getElementById('regType').value;
    const errorEl = document.getElementById('registerError');

    if (!name || !email || !password || !password2 || !userType) {
        errorEl.textContent = 'Completá todos los campos.';
        errorEl.classList.remove('hidden');
        return;
    }
    if (password !== password2) {
        errorEl.textContent = 'Las contraseñas no coinciden.';
        errorEl.classList.remove('hidden');
        return;
    }

    const result = await registerUser({ name, email, password, user_type: userType });
    if (result.success) {
        localStorage.setItem('user', JSON.stringify(result.data.user));
        closeModal();
        showToast(`¡Cuenta creada! Bienvenido, ${result.data.user.name}`);
        updateUIAfterLogin(result.data.user);
    } else {
        errorEl.textContent = result.error || 'Error al registrarse.';
        errorEl.classList.remove('hidden');
    }
}

function updateUIAfterLogin(user) {
    const userBtn = document.getElementById('userBtn');
    if (userBtn) {
        userBtn.innerHTML = `<i class="fa-solid fa-user"></i> <span>${user.name}</span>`;
        userBtn.onclick = () => window.location.href = '/perfil.html';
        userBtn.classList.remove('bg-gold', 'hover:bg-gold-dark');
        userBtn.classList.add('bg-black-premium', 'hover:bg-gray-800');
    }
    const userBtnMobile = document.getElementById('userBtnMobile');
    if (userBtnMobile) {
        userBtnMobile.innerHTML = '<i class="fa-solid fa-user"></i>';
        userBtnMobile.onclick = () => window.location.href = '/perfil.html';
    }
}

// ============================================
// INICIALIZAR
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Verificar sesión
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        try {
            const user = JSON.parse(savedUser);
            updateUIAfterLogin(user);
        } catch (e) {
            localStorage.removeItem('user');
        }
    }

    // Cargar perfil del proveedor
    loadProviderProfile();

    // Cerrar modal al hacer clic fuera
    authModal.addEventListener('click', function(e) {
        if (e.target === authModal) closeModal();
    });
});

// ============================================
// VARIABLES GLOBALES DE RESERVA
// ============================================
let currentProviderData = null;
let selectedServiceData = null;
const reservationModal = document.getElementById('reservationModal');

// Variables del calendario
let calendarCurrentDate = new Date();
let selectedDateStr = '';
let selectedTimeStr = '';

// ============================================
// FUNCIONES DEL CALENDARIO
// ============================================
const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const MONTH_NAMES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

function renderCalendar() {
    const year = calendarCurrentDate.getFullYear();
    const month = calendarCurrentDate.getMonth();
    
    document.getElementById('currentMonthLabel').textContent = `${MONTH_NAMES[month]} ${year}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let html = '';
    // Días de la semana
    ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'].forEach(d => {
        html += `<div class="text-center font-bold text-gray-400 py-1">${d}</div>`;
    });
    
    // Celdas vacías antes del primer día
    for (let i = 0; i < firstDay; i++) {
        html += '<div></div>';
    }
    
    // Días del mes
    for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(year, month, day);
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isPast = dateObj < today;
        const isToday = dateObj.getTime() === today.getTime();
        const isSelected = dateStr === selectedDateStr;
        
        let classes = 'text-center py-2 rounded-lg transition-all cursor-pointer ';
        if (isPast) {
            classes += 'text-gray-300 cursor-not-allowed ';
        } else if (isSelected) {
            classes += 'bg-gold text-white font-bold ';
        } else {
            classes += 'hover:bg-gold/20 text-gray-700 ';
        }
        
        html += `<div class="${classes}" onclick="${isPast ? '' : `selectDate('${dateStr}', ${day}, ${month}, ${year})`}">${day}</div>`;
    }
    
    document.getElementById('calendarGrid').innerHTML = html;
}

function changeMonth(delta) {
    calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() + delta);
    renderCalendar();
    // Ocultar horarios al cambiar de mes
    document.getElementById('timeSlotsContainer').classList.add('hidden');
    document.getElementById('resDate').value = '';
    selectedDateStr = '';
}

async function selectDate(dateStr, day, month, year) {
    selectedDateStr = dateStr;
    document.getElementById('resDate').value = dateStr;
    renderCalendar();
    
    // Cargar horarios disponibles
    await loadTimeSlots(dateStr);
}

async function loadTimeSlots(dateStr) {
    const container = document.getElementById('timeSlotsGrid');
    const slotsContainer = document.getElementById('timeSlotsContainer');
    const noSlotsMsg = document.getElementById('noSlotsMessage');
    
    container.innerHTML = '<div class="col-span-4 text-center py-2"><i class="fa-solid fa-spinner fa-spin text-gold"></i> Cargando horarios...</div>';
    slotsContainer.classList.remove('hidden');
    noSlotsMsg.classList.add('hidden');
    
    try {
        const response = await fetch(`/reservations/availability/${providerId}?date=${dateStr}`);
        const data = await response.json();
        
        if (data.available_slots && data.available_slots.length > 0) {
            container.innerHTML = data.available_slots.map(time => `
                <button type="button" onclick="selectTime('${time}')" 
                    class="time-slot-btn px-2 py-2 rounded-lg text-xs font-medium border border-gray-200 hover:border-gold hover:bg-gold/10 transition-all text-center ${selectedTimeStr === time ? 'bg-gold text-white border-gold' : 'text-gray-600'}">
                    ${time}
                </button>
            `).join('');
            noSlotsMsg.classList.add('hidden');
        } else {
            container.innerHTML = '';
            noSlotsMsg.classList.remove('hidden');
        }
    } catch (e) {
        container.innerHTML = '<div class="col-span-4 text-center text-red-500 text-xs">Error al cargar horarios</div>';
    }
}

function selectTime(time) {
    selectedTimeStr = time;
    document.getElementById('resTime').value = time;
    
    // Actualizar visualmente los botones
    document.querySelectorAll('.time-slot-btn').forEach(btn => {
        if (btn.textContent.trim() === time) {
            btn.className = 'time-slot-btn px-2 py-2 rounded-lg text-xs font-medium bg-gold text-white border-gold transition-all text-center';
        } else {
            btn.className = 'time-slot-btn px-2 py-2 rounded-lg text-xs font-medium border border-gray-200 hover:border-gold hover:bg-gold/10 transition-all text-center text-gray-600';
        }
    });
}

// ============================================
// ABRIR MODAL DE RESERVA (desde un servicio)
// ============================================
async function openReservationModal(serviceId, serviceName, servicePrice) {
    // Verificar si el usuario está logueado
    const savedUser = localStorage.getItem('user');
    if (!savedUser) {
        showToast('Debés iniciar sesión para contratar un servicio', 'error');
        openModal('login');
        return;
    }

    const user = JSON.parse(savedUser);
    if (user.user_type !== 'usuario') {
        showToast('Solo los usuarios pueden contratar servicios', 'error');
        return;
    }

    // Guardar datos del servicio seleccionado
    selectedServiceData = { id: serviceId, name: serviceName, price: servicePrice };

    // Cargar datos del proveedor si no los tenemos
    if (!currentProviderData) {
        try {
            const response = await fetch(`/provider/${providerId}`);
            currentProviderData = await response.json();
        } catch (e) {
            showToast('Error al cargar datos del proveedor', 'error');
            return;
        }
    }

    // Configurar el modal - Paso 1
    document.getElementById('reservationStep1').classList.remove('hidden');
    document.getElementById('reservationStep2').classList.add('hidden');
    document.getElementById('reservationServiceName').textContent = `${serviceName}${servicePrice > 0 ? ' - $' + servicePrice.toLocaleString('es-AR') : ''}`;
    document.getElementById('reservationProviderName').textContent = currentProviderData.user_name;

    // Cargar mascotas del usuario
    const petSelect = document.getElementById('resPet');
    petSelect.innerHTML = '<option value="">Cargando mascotas...</option>';
    
    const profileResult = await getUserProfile(user.id);
    if (profileResult.success && profileResult.data.pets && profileResult.data.pets.length > 0) {
        petSelect.innerHTML = '<option value="">Seleccioná una mascota</option>';
        profileResult.data.pets.forEach(pet => {
            const opt = document.createElement('option');
            opt.value = pet.id;
            opt.textContent = `${pet.name} (${pet.type})${pet.breed ? ' - ' + pet.breed : ''}`;
            petSelect.appendChild(opt);
        });
    } else {
        petSelect.innerHTML = '<option value="">No tenés mascotas registradas</option>';
    }

    // Inicializar calendario
    calendarCurrentDate = new Date();
    selectedDateStr = '';
    selectedTimeStr = '';
    document.getElementById('resDate').value = '';
    document.getElementById('resTime').value = '';
    document.getElementById('timeSlotsContainer').classList.add('hidden');
    renderCalendar();

    // Limpiar observación y errores
    document.getElementById('resNotes').value = '';
    document.getElementById('reservationError').classList.add('hidden');

    // Mostrar modal
    reservationModal.classList.remove('hidden');
    reservationModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    setTimeout(() => reservationModal.classList.remove('opacity-0'), 50);
}

// ============================================
// CERRAR MODAL DE RESERVA
// ============================================
function closeReservationModal() {
    reservationModal.classList.add('opacity-0');
    document.body.style.overflow = '';
    setTimeout(() => {
        reservationModal.classList.add('hidden');
        reservationModal.classList.remove('flex');
    }, 300);
}

// ============================================
// MANEJAR ENVÍO DE RESERVA
// ============================================
async function handleReservation(event) {
    event.preventDefault();
    const errorEl = document.getElementById('reservationError');
    errorEl.classList.add('hidden');

    const savedUser = localStorage.getItem('user');
    if (!savedUser) {
        showToast('Debés iniciar sesión', 'error');
        closeReservationModal();
        return;
    }

    const user = JSON.parse(savedUser);
    const petId = document.getElementById('resPet').value;
    const notes = document.getElementById('resNotes').value.trim();

    if (!petId) {
        errorEl.textContent = 'Seleccioná una mascota';
        errorEl.classList.remove('hidden');
        return;
    }

    // Obtener nombre de la mascota seleccionada
    const petSelect = document.getElementById('resPet');
    const petName = petSelect.options[petSelect.selectedIndex].text;

    const date = document.getElementById('resDate').value;
    const time = document.getElementById('resTime').value;

    if (!date) {
        errorEl.textContent = 'Seleccioná un día disponible';
        errorEl.classList.remove('hidden');
        return;
    }
    if (!time) {
        errorEl.textContent = 'Seleccioná un horario disponible';
        errorEl.classList.remove('hidden');
        return;
    }

    const reservationData = {
        user_id: user.id,
        provider_id: parseInt(providerId),
        service_id: selectedServiceData.id,
        service_name: selectedServiceData.name,
        pet_id: parseInt(petId),
        pet_name: petName,
        date: date,
        time: time,
        notes: notes
    };

    const result = await createReservation(reservationData);
    if (result.success) {
        // Mostrar paso 2: Confirmación
        document.getElementById('reservationStep1').classList.add('hidden');
        document.getElementById('reservationStep2').classList.remove('hidden');
        
        document.getElementById('confirmProvider').textContent = currentProviderData.user_name;
        document.getElementById('confirmService').textContent = selectedServiceData.name;
        document.getElementById('confirmPet').textContent = petName;
        // Formatear fecha para mostrar
        const dateParts = date.split('-');
        const months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
        const formattedDate = `${parseInt(dateParts[2])} de ${months[parseInt(dateParts[1])-1]} de ${dateParts[0]}`;
        document.getElementById('confirmDateTime').textContent = `${formattedDate} - ${time} hs`;
        document.getElementById('confirmNotes').textContent = notes || 'Sin observaciones';
    } else {
        errorEl.textContent = result.error || 'Error al crear la reserva';
        errorEl.classList.remove('hidden');
    }
}

// ============================================
// CERRAR MODAL AL HACER CLIC FUERA
// ============================================
reservationModal.addEventListener('click', function(e) {
    if (e.target === reservationModal) closeReservationModal();
});
