// ============================================
// app.js - Lógica del Modal de Autenticación
// ============================================

// Elementos del DOM
const authModal = document.getElementById('authModal');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const recoverForm = document.getElementById('recoverForm');
const loginFormElement = document.getElementById('loginFormElement');
const registerFormElement = document.getElementById('registerFormElement');
const recoverFormElement = document.getElementById('recoverFormElement');

// ============================================
// ABRIR MODAL
// ============================================
function openModal(formType = 'login') {
    authModal.classList.add('active');
    document.body.style.overflow = 'hidden';

    if (formType === 'register') {
        switchToRegister();
    } else if (formType === 'recover') {
        switchToRecover();
    } else {
        switchToLogin();
    }

    // Limpiar errores previos
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('registerError').style.display = 'none';
    document.getElementById('recoverError').style.display = 'none';
}

// ============================================
// CERRAR MODAL
// ============================================
function closeModal() {
    authModal.classList.remove('active');
    document.body.style.overflow = '';
    loginFormElement.reset();
    registerFormElement.reset();
    if (recoverFormElement) recoverFormElement.reset();
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('registerError').style.display = 'none';
    const recoverError = document.getElementById('recoverError');
    if (recoverError) recoverError.style.display = 'none';
}

// ============================================
// CAMBIAR A FORMULARIO DE REGISTRO
// ============================================
function switchToRegister() {
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    if (recoverForm) recoverForm.classList.add('hidden');
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('registerError').style.display = 'none';
}

// ============================================
// CAMBIAR A FORMULARIO DE LOGIN
// ============================================
function switchToLogin() {
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    if (recoverForm) recoverForm.classList.add('hidden');
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('registerError').style.display = 'none';
}

// ============================================
// CAMBIAR A FORMULARIO DE RECUPERAR CONTRASEÑA
// ============================================
function switchToRecover() {
    loginForm.classList.add('hidden');
    registerForm.classList.add('hidden');
    if (recoverForm) recoverForm.classList.remove('hidden');
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('registerError').style.display = 'none';
}

// ============================================
// MANEJAR ENVÍO DEL FORMULARIO DE LOGIN
// ============================================
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorEl = document.getElementById('loginError');

    if (!email || !password) {
        errorEl.textContent = 'Por favor, completá todos los campos.';
        errorEl.style.display = 'block';
        return;
    }

    const submitBtn = loginFormElement.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Ingresando...';

    const result = await loginUser({ email, password });

    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-right-to-bracket mr-2"></i> Iniciar Sesión';

    if (result.success) {
        localStorage.setItem('user', JSON.stringify(result.data.user));
        closeModal();
        showToast(`¡Bienvenido, ${result.data.user.name}!`);
        updateUIAfterLogin(result.data.user);
    } else {
        errorEl.textContent = result.error || 'Error al iniciar sesión. Verificá tus credenciales.';
        errorEl.style.display = 'block';
    }
}

// ============================================
// MANEJAR ENVÍO DEL FORMULARIO DE REGISTRO
// ============================================
async function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const password2 = document.getElementById('regPassword2').value;
    const userType = document.getElementById('regType').value;
    const errorEl = document.getElementById('registerError');

    if (!name || !email || !password || !password2 || !userType) {
        errorEl.textContent = 'Por favor, completá todos los campos.';
        errorEl.style.display = 'block';
        return;
    }

    if (password !== password2) {
        errorEl.textContent = 'Las contraseñas no coinciden.';
        errorEl.style.display = 'block';
        return;
    }

    if (password.length < 6) {
        errorEl.textContent = 'La contraseña debe tener al menos 6 caracteres.';
        errorEl.style.display = 'block';
        return;
    }

    const submitBtn = registerFormElement.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Registrando...';

    const userData = {
        name: name,
        email: email,
        password: password,
        user_type: userType
    };

    const result = await registerUser(userData);

    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-user-check mr-2"></i> Crear cuenta';

    if (result.success) {
        localStorage.setItem('user', JSON.stringify(result.data.user));
        closeModal();
        showToast(`¡Cuenta creada con éxito! Bienvenido, ${result.data.user.name}`);
        updateUIAfterLogin(result.data.user);
    } else {
        errorEl.textContent = result.error || 'Error al registrarse. Intentalo de nuevo.';
        errorEl.style.display = 'block';
    }
}

// ============================================
// MANEJAR RECUPERACIÓN DE CONTRASEÑA
// ============================================
async function handleRecoverPassword(event) {
    event.preventDefault();
    
    const email = document.getElementById('recoverEmail').value.trim();
    const errorEl = document.getElementById('recoverError');

    if (!email) {
        errorEl.textContent = 'Por favor, ingresá tu correo electrónico.';
        errorEl.style.display = 'block';
        return;
    }

    const submitBtn = recoverFormElement.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Enviando...';

    const result = await recoverPassword(email);

    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane mr-2"></i> Enviar';

    if (result.success) {
        showToast('Se ha enviado una nueva contraseña a tu correo electrónico');
        switchToLogin();
    } else {
        errorEl.textContent = result.error || 'Error al recuperar contraseña.';
        errorEl.style.display = 'block';
    }
}

// ============================================
// MOSTRAR TOAST (notificación flotante)
// ============================================
function showToast(message, type = 'success') {
    const oldToast = document.querySelector('.toast-notification');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast-notification fixed bottom-8 right-8 z-[1100] px-6 py-4 rounded-xl shadow-2xl text-white font-medium text-sm flex items-center gap-3 transition-all transform translate-y-0 opacity-0`;
    
    if (type === 'success') {
        toast.classList.add('bg-green-600');
        toast.innerHTML = `<i class="fa-solid fa-check-circle text-lg"></i> ${message}`;
    } else {
        toast.classList.add('bg-red-600');
        toast.innerHTML = `<i class="fa-solid fa-exclamation-circle text-lg"></i> ${message}`;
    }

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove('opacity-0');
        toast.classList.add('opacity-100');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('opacity-100');
        toast.classList.add('opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ============================================
// ACTUALIZAR UI DESPUÉS DEL LOGIN
// ============================================
function updateUIAfterLogin(user) {
    // Botón de escritorio: icono + nombre + botón cerrar sesión
    const userBtn = document.getElementById('userBtn');
    if (userBtn) {
        userBtn.innerHTML = `
            <i class="fa-solid fa-user"></i>
            <span>${user.name}</span>
            <span class="mx-1 text-white/60">|</span>
            <i class="fa-solid fa-right-from-bracket text-xs" onclick="event.stopPropagation(); logout()"></i>
        `;
        userBtn.onclick = () => {
            window.location.href = '/perfil.html';
        };
        userBtn.classList.remove('bg-gold', 'hover:bg-gold-dark');
        userBtn.classList.add('bg-black-premium', 'hover:bg-gray-800');
    }

    // Botón mobile: icono de usuario (redirige a perfil)
    const userBtnMobile = document.getElementById('userBtnMobile');
    if (userBtnMobile) {
        userBtnMobile.innerHTML = `<i class="fa-solid fa-user"></i>`;
        userBtnMobile.onclick = () => {
            window.location.href = '/perfil.html';
        };
    }

    // También actualizar el botón del hero si existe
    const heroBtn = document.getElementById('heroUserBtn');
    if (heroBtn) {
        heroBtn.innerHTML = `<i class="fa-solid fa-user mr-2"></i> ${user.name}`;
        heroBtn.onclick = () => {
            window.location.href = '/perfil.html';
        };
    }
}

// ============================================
// CERRAR SESIÓN
// ============================================
function logout() {
    localStorage.removeItem('user');
    showToast('Sesión cerrada correctamente');
    setTimeout(() => {
        window.location.href = '/';
    }, 500);
}

// ============================================
// CARGAR PROMOCIONES DESDE LA BD
// ============================================
async function loadPromotions() {
    const carousel = document.getElementById('promos-carousel');
    if (!carousel) return;

    const result = await getFeaturedPromotions();
    if (!result.success || result.data.length === 0) {
        // Fallback: mostrar mensaje si no hay promociones
        carousel.innerHTML = `
            <div class="w-full flex-shrink-0 snap-start h-[320px] relative rounded-xl overflow-hidden shadow-md bg-gray-100 flex items-center justify-center">
                <p class="text-gray-400 text-sm">No hay promociones disponibles actualmente</p>
            </div>
        `;
        return;
    }

    carousel.innerHTML = '';
    result.data.forEach(promo => {
        const badgeClass = promo.price === 0 ? 'bg-white text-black-premium' : 'bg-gold text-black-premium';
        const badgeText = promo.price === 0 ? 'GRATIS' : 'OFERTA';

        const slide = document.createElement('div');
        slide.className = 'w-full flex-shrink-0 snap-start h-[320px] relative rounded-xl overflow-hidden shadow-md group cursor-pointer';
        slide.innerHTML = `
            <img src="${promo.image || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'}" 
                 alt="${promo.name}" 
                 class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                 onerror="this.src='https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'">
            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
            <div class="absolute bottom-0 left-0 p-5 text-white w-full">
                <span class="${badgeClass} text-[10px] font-bold px-2 py-0.5 rounded-full uppercase mb-1 inline-block">${badgeText}</span>
                <h4 class="font-serif text-lg font-bold mb-0.5">${promo.provider_name || 'Proveedor'}</h4>
                <p class="text-xs text-gray-300 mb-2">${promo.description || promo.name}</p>
                ${promo.price > 0 ? `<p class="text-xs text-gold font-bold mb-2">$${promo.price.toLocaleString('es-AR')}</p>` : ''}
            </div>
        `;
        carousel.appendChild(slide);
    });

    // Iniciar carrusel después de cargar
    if (carousel.children.length > 0) {
        startPromosAutoplay();
        carousel.addEventListener('touchstart', stopPromosAutoplay);
        carousel.addEventListener('mousedown', stopPromosAutoplay);
        carousel.addEventListener('touchend', startPromosAutoplay);
        carousel.addEventListener('mouseup', startPromosAutoplay);
        carousel.addEventListener('mouseleave', startPromosAutoplay);
    }
}

// ============================================
// CARGAR PROVEEDORES DESDE LA BD
// ============================================
async function loadProviders() {
    const grid = document.getElementById('empresas-grid');
    if (!grid) return;

    const result = await getProviders('todos');
    if (!result.success || result.data.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-10">
                <p class="text-gray-400 text-sm">No hay proveedores disponibles actualmente</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = '';
    result.data.forEach(provider => {
        const categoryColors = {
            'veterinaria': { bg: 'bg-green-100', text: 'text-green-600', icon: 'fa-stethoscope', label: 'Veterinaria' },
            'servicios': { bg: 'bg-blue-100', text: 'text-blue-600', icon: 'fa-scissors', label: 'Servicios' },
            'productos': { bg: 'bg-red-100', text: 'text-red-600', icon: 'fa-bone', label: 'Productos' }
        };
        const cat = categoryColors[provider.service_type] || categoryColors['servicios'];
        
        // Tomar primeros 2 servicios como tags
        const tags = provider.services.slice(0, 2).map(s => 
            `<span class="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">${s.category || s.name}</span>`
        ).join('');

        // Calcular rating simulado basado en cantidad de servicios
        const rating = Math.min(5, (provider.services.length / 2) + 2);
        const fullStars = Math.floor(rating);
        const hasHalf = rating - fullStars >= 0.5;
        let starsHtml = '';
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) starsHtml += '<i class="fa-solid fa-star"></i>';
            else if (i === fullStars && hasHalf) starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
            else starsHtml += '<i class="fa-regular fa-star"></i>';
        }

        const card = document.createElement('div');
        card.className = 'bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group flex flex-col';
        card.setAttribute('data-category', provider.service_type);
        card.innerHTML = `
            <div class="h-48 overflow-hidden relative">
                <img src="${provider.company_image || 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'}" 
                     alt="${provider.user_name}" 
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                     onerror="this.src='https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'">
                <div class="absolute top-3 right-3 ${cat.bg} backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm">
                    <span class="${cat.text} font-bold text-xs flex items-center gap-1">
                        <i class="fa-solid ${cat.icon}"></i> ${cat.label}
                    </span>
                </div>
            </div>
            <div class="p-5 flex-1 flex flex-col">
                <div class="flex justify-between items-start mb-2">
                    <h4 class="font-serif text-lg font-bold text-black-premium">${provider.user_name}</h4>
                    <div class="flex text-gold text-xs">
                        ${starsHtml}
                        <span class="text-gray-400 ml-1">(${rating.toFixed(1)})</span>
                    </div>
                </div>
                <p class="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">${provider.address || ''} - ${provider.neighborhood || ''}</p>
                <div class="flex flex-wrap gap-2 mb-4">
                    ${tags}
                </div>
                <div class="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
                    <a href="/proveedor.html?id=${provider.id}" class="text-xs font-bold text-black-premium hover:text-gold transition-colors flex items-center gap-1">
                        Ver perfil <i class="fa-solid fa-arrow-right"></i>
                    </a>
                    <span class="text-xs text-gray-400">${provider.neighborhood || ''}</span>
                </div>

            </div>
        `;
        grid.appendChild(card);
    });
}

// ============================================
// FILTRO DE CATEGORÍAS (dinámico desde BD)
// ============================================
function filterByCategory(category) {
    const buttons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('#empresas-grid > div');

    buttons.forEach(btn => {
        btn.classList.remove('active', 'bg-black-premium', 'text-white');
        btn.classList.add('bg-white', 'text-gray-600', 'border', 'border-gray-200');
    });

    const clickedBtn = event.currentTarget;
    clickedBtn.classList.add('active', 'bg-black-premium', 'text-white');
    clickedBtn.classList.remove('bg-white', 'text-gray-600', 'border', 'border-gray-200');

    cards.forEach(card => {
        if (category === 'todos') {
            card.style.display = 'flex';
        } else {
            const cardCategory = card.getAttribute('data-category');
            if (cardCategory === category) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        }
    });
}

// ============================================
// VERIFICAR SESIÓN AL CARGAR LA PÁGINA
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        try {
            const user = JSON.parse(savedUser);
            updateUIAfterLogin(user);
        } catch (e) {
            localStorage.removeItem('user');
        }
    }

    // Cargar promociones desde la BD
    loadPromotions();

    // Cargar proveedores desde la BD
    loadProviders();

    // Inicializar filtro "Todos" como activo
    const todosBtn = document.querySelector('.filter-btn.active');
    if (todosBtn) {
        todosBtn.classList.add('bg-black-premium', 'text-white');
        todosBtn.classList.remove('bg-white', 'text-gray-600', 'border', 'border-gray-200');
    }

    // Cerrar modal al hacer clic fuera del contenido
    authModal.addEventListener('click', function(e) {
        if (e.target === authModal) {
            closeModal();
        }
    });

    // Cerrar modal con tecla ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && authModal.classList.contains('active')) {
            closeModal();
        }
    });
});

// ============================================
// BUSCADOR DE PROVEEDORES
// ============================================
let searchTimeout = null;

function searchProviders(query) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
        const grid = document.getElementById('empresas-grid');
        if (!grid) return;

        const q = query.toLowerCase().trim();
        const cards = grid.querySelectorAll(':scope > div');

        if (!q) {
            // Si no hay búsqueda, mostrar todos según filtro activo
            const activeFilter = document.querySelector('.filter-btn.active');
            if (activeFilter) {
                const category = activeFilter.textContent.trim().toLowerCase();
                filterByCategory(category === 'todos' ? 'todos' : 
                    category.includes('veterinaria') ? 'veterinaria' :
                    category.includes('servicios') ? 'servicios' :
                    category.includes('productos') ? 'productos' : 'todos');
            }
            return;
        }

        // Buscar en el texto visible de cada tarjeta
        cards.forEach(card => {
            const text = card.textContent.toLowerCase();
            if (text.includes(q)) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    }, 300);
}


