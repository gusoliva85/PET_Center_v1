// ============================================
// perfil.js - Lógica de la página de perfil
// ============================================

// Variable global para almacenar el usuario actual
let currentUser = null;
let currentProfile = null;

// ============================================
// INICIALIZACIÓN - Verificar sesión
// ============================================
document.addEventListener('DOMContentLoaded', async function() {
    // Verificar si hay un usuario logueado
    const savedUser = localStorage.getItem('user');
    if (!savedUser) {
        // No hay sesión, redirigir al inicio
        window.location.href = '/';
        return;
    }

    try {
        currentUser = JSON.parse(savedUser);
        // Cargar perfil completo desde el backend
        await loadProfile();
    } catch (e) {
        localStorage.removeItem('user');
        window.location.href = '/';
    }
});

// ============================================
// CARGAR PERFIL DESDE EL BACKEND
// ============================================
async function loadProfile() {
    const result = await getUserProfile(currentUser.id);
    
    if (result.success) {
        currentProfile = result.data;
        renderProfile();
        // Cargar reservas después de renderizar
        if (currentProfile.user_type === 'usuario') {
            loadUserReservations();
        } else if (currentProfile.user_type === 'proveedor') {
            loadProviderReservations();
        }
    } else {
        showError('Error al cargar el perfil: ' + result.error);
    }
}

// ============================================
// RENDERIZAR PERFIL SEGÚN TIPO DE USUARIO
// ============================================
function renderProfile() {
    const container = document.getElementById('profileContent');
    const user = currentProfile;

    if (user.user_type === 'usuario') {
        container.innerHTML = renderUserProfile(user);
    } else if (user.user_type === 'proveedor') {
        container.innerHTML = renderProviderProfile(user);
    }
}

// ============================================
// PERFIL DE USUARIO NORMAL
// ============================================
function renderUserProfile(user) {
    return `
        <!-- Tarjeta de perfil -->
        <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-6">
            <div class="bg-gradient-to-r from-gold to-gold-dark p-6 text-white">
                <div class="flex items-center gap-4">
                    <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                        <i class="fa-solid fa-user text-3xl"></i>
                    </div>
                    <div>
                        <h2 class="font-serif text-2xl font-bold">${user.name}</h2>
                        <p class="text-white/80 text-sm">${user.email}</p>
                    </div>
                </div>
            </div>
            <div class="p-6">
                <h3 class="font-bold text-lg mb-4">Datos Personales</h3>
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Nombre</label>
                        <input type="text" id="editName" value="${user.name}" class="form-input">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Teléfono</label>
                        <input type="text" id="editPhone" value="${user.phone || ''}" placeholder="Ej: 11 1234-5678" class="form-input">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Email</label>
                        <input type="email" value="${user.email}" disabled class="form-input bg-gray-100 cursor-not-allowed">
                        <p class="text-xs text-gray-400 mt-1">El email no se puede modificar</p>
                    </div>
                    <button onclick="saveUserProfile()" class="btn-gold">
                        <i class="fa-solid fa-save mr-2"></i> Guardar Cambios
                    </button>
                    <button onclick="logout()" class="w-full mt-3 bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2">
                        <i class="fa-solid fa-right-from-bracket"></i> Cerrar Sesión
                    </button>
                </div>
            </div>
        </div>

        <!-- Sección de Mascotas -->
        <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-6">
            <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                <div>
                    <h3 class="font-bold text-lg">Mis Mascotas</h3>
                    <p class="text-gray-500 text-sm">${user.pets ? user.pets.length : 0} mascota(s) registrada(s)</p>
                </div>
                <button onclick="openPetModal()" class="bg-black-premium text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-gray-800 transition-all">
                    <i class="fa-solid fa-plus mr-1"></i> Agregar
                </button>
            </div>
            <div class="p-6" id="petsContainer">
                ${renderPets(user.pets || [])}
            </div>
        </div>

        <!-- Sección de Reservas -->
        <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <div class="p-6 border-b border-gray-100">
                <h3 class="font-bold text-lg">Mis Reservas</h3>
                <p class="text-gray-500 text-sm">Tus turnos reservados</p>
            </div>
            <div class="p-6" id="reservationsContainer">
                <div class="text-center py-8 text-gray-400">
                    <i class="fa-solid fa-spinner fa-spin text-2xl mb-3"></i>
                    <p>Cargando reservas...</p>
                </div>
            </div>
        </div>
    `;
}

// ============================================
// CARGAR RESERVAS DEL USUARIO (cliente)
// ============================================
async function loadUserReservations() {
    const container = document.getElementById('reservationsContainer');
    if (!container) return;

    const result = await getUserReservations(currentUser.id);
    if (!result.success) {
        container.innerHTML = '<p class="text-gray-400 text-sm text-center py-4">Error al cargar reservas</p>';
        return;
    }

    const reservations = result.data;
    if (reservations.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-400">
                <i class="fa-solid fa-calendar text-4xl mb-3"></i>
                <p>No tenés reservas todavía.</p>
                <p class="text-sm">Buscá un proveedor y reservá un turno.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = reservations.map(res => {
        const statusColors = {
            'pendiente': 'bg-yellow-100 text-yellow-700',
            'confirmada': 'bg-green-100 text-green-700',
            'rechazada': 'bg-red-100 text-red-700',
            'cancelada': 'bg-gray-100 text-gray-500'
        };
        const statusColor = statusColors[res.status] || 'bg-gray-100 text-gray-500';
        const statusLabels = {
            'pendiente': 'Pendiente',
            'confirmada': 'Confirmada',
            'rechazada': 'Rechazada',
            'cancelada': 'Cancelada'
        };

        return `
            <div class="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-3">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center">
                        <i class="fa-solid fa-calendar-check text-gold"></i>
                    </div>
                    <div>
                        <p class="font-bold">${res.provider_name || 'Proveedor'}</p>
                        <p class="text-xs text-gray-500">
                            ${res.service_name ? res.service_name + ' · ' : ''}${res.date} a las ${res.time}
                            ${res.service_type === 'a_domicilio' ? ' · <i class="fa-solid fa-truck"></i> A domicilio' : ' · <i class="fa-solid fa-store"></i> En local'}
                        </p>
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor}">${statusLabels[res.status] || res.status}</span>
                    </div>
                </div>
                ${res.status === 'pendiente' || res.status === 'confirmada' ? `
                    <button onclick="cancelUserReservation(${res.id})" class="text-red-400 hover:text-red-600 transition-colors" title="Cancelar reserva">
                        <i class="fa-solid fa-xmark text-xl"></i>
                    </button>
                ` : ''}
            </div>
        `;
    }).join('');
}

// ============================================
// CANCELAR RESERVA (cliente)
// ============================================
async function cancelUserReservation(reservationId) {
    const confirmed = await showConfirmModal({
        title: 'Cancelar Reserva',
        message: '¿Estás seguro de cancelar esta reserva? Esta acción no se puede deshacer.',
        confirmText: 'Sí, cancelar',
        confirmClass: 'bg-red-500 hover:bg-red-600'
    });
    if (!confirmed) return;
    
    const result = await cancelReservation(reservationId);
    if (result.success) {
        showSuccess('Reserva cancelada correctamente');
        await loadUserReservations();
    } else {
        showError(result.error);
    }
}

// ============================================
// CARGAR RESERVAS DEL PROVEEDOR
// ============================================
async function loadProviderReservations() {
    const providerId = currentProfile.provider_profile?.id;
    if (!providerId) return;

    const container = document.getElementById('reservationsContainer');
    if (!container) return;

    const result = await getProviderReservations(providerId);
    if (!result.success) {
        container.innerHTML = '<p class="text-gray-400 text-sm text-center py-4">Error al cargar reservas</p>';
        return;
    }

    const reservations = result.data;
    if (reservations.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-400">
                <i class="fa-solid fa-calendar text-4xl mb-3"></i>
                <p>No tenés reservas todavía.</p>
                <p class="text-sm">Cuando un cliente reserve un turno, lo verás aquí.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = reservations.map(res => {
        const statusColors = {
            'pendiente': 'bg-yellow-100 text-yellow-700',
            'confirmada': 'bg-green-100 text-green-700',
            'rechazada': 'bg-red-100 text-red-700',
            'cancelada': 'bg-gray-100 text-gray-500'
        };
        const statusColor = statusColors[res.status] || 'bg-gray-100 text-gray-500';
        const statusLabels = {
            'pendiente': 'Pendiente',
            'confirmada': 'Confirmada',
            'rechazada': 'Rechazada',
            'cancelada': 'Cancelada'
        };

        return `
            <div class="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-3">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center">
                        <i class="fa-solid fa-calendar-check text-gold"></i>
                    </div>
                    <div>
                        <p class="font-bold">${res.user_name || 'Cliente'}</p>
                        <p class="text-xs text-gray-500">
                            ${res.service_name ? res.service_name + ' · ' : ''}${res.date} a las ${res.time}
                            ${res.service_type === 'a_domicilio' ? ' · <i class="fa-solid fa-truck"></i> A domicilio' : ' · <i class="fa-solid fa-store"></i> En local'}
                            ${res.user_phone ? ' · <i class="fa-solid fa-phone"></i> ' + res.user_phone : ''}
                        </p>
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor}">${statusLabels[res.status] || res.status}</span>
                    </div>
                </div>
                ${res.status === 'pendiente' ? `
                    <div class="flex gap-2">
                        <button onclick="confirmReservation(${res.id})" class="text-green-500 hover:text-green-700 transition-colors" title="Confirmar">
                            <i class="fa-solid fa-check text-lg"></i>
                        </button>
                        <button onclick="rejectReservation(${res.id})" class="text-red-400 hover:text-red-600 transition-colors" title="Rechazar">
                            <i class="fa-solid fa-xmark text-lg"></i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// ============================================
// CONFIRMAR / RECHAZAR RESERVA (proveedor)
// ============================================
async function confirmReservation(reservationId) {
    const result = await updateReservationStatus(reservationId, 'confirmada');
    if (result.success) {
        showSuccess('Reserva confirmada');
        await loadProviderReservations();
    } else {
        showError(result.error);
    }
}

async function rejectReservation(reservationId) {
    const confirmed = await showConfirmModal({
        title: 'Rechazar Reserva',
        message: '¿Estás seguro de rechazar esta reserva? El cliente será notificado.',
        confirmText: 'Sí, rechazar',
        confirmClass: 'bg-red-500 hover:bg-red-600'
    });
    if (!confirmed) return;
    const result = await updateReservationStatus(reservationId, 'rechazada');
    if (result.success) {
        showSuccess('Reserva rechazada');
        await loadProviderReservations();
    } else {
        showError(result.error);
    }
}

// ============================================
// RENDERIZAR LISTA DE MASCOTAS
// ============================================
function renderPets(pets) {
    if (pets.length === 0) {
        return `
            <div class="text-center py-8 text-gray-400">
                <i class="fa-solid fa-paw text-4xl mb-3"></i>
                <p>No tenés mascotas registradas todavía.</p>
                <p class="text-sm">Hacé clic en "Agregar" para añadir una.</p>
            </div>
        `;
    }

    return pets.map(pet => `
        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-3">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center">
                    <i class="fa-solid fa-paw text-gold"></i>
                </div>
                <div>
                    <p class="font-bold">${pet.name}</p>
                    <p class="text-xs text-gray-500">
                        ${pet.type}${pet.breed ? ' · ' + pet.breed : ''}${pet.age ? ' · ' + pet.age + ' año(s)' : ''}${pet.weight ? ' · ' + pet.weight + ' kg' : ''}
                    </p>
                </div>
            </div>
            <button onclick="removePet(${pet.id})" class="text-red-400 hover:text-red-600 transition-colors">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>
    `).join('');
}

// ============================================
// PERFIL DE PROVEEDOR
// ============================================
function renderProviderProfile(user) {
    const provider = user.provider_profile || {};
    const promotions = provider.promotions || [];
    const services = provider.services || [];

    return `
        <!-- Tarjeta de perfil del proveedor -->
        <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-6">
            <div class="bg-gradient-to-r from-gold to-gold-dark p-6 text-white">
                <div class="flex items-center gap-4">
                    <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center overflow-hidden">
                        ${provider.company_image 
                            ? `<img src="${provider.company_image}" class="w-full h-full object-cover">`
                            : `<i class="fa-solid fa-building text-3xl"></i>`
                        }
                    </div>
                    <div>
                        <h2 class="font-serif text-2xl font-bold">${user.name}</h2>
                        <p class="text-white/80 text-sm">${user.email}</p>
                    </div>
                </div>
            </div>
            <div class="p-6">
                <h3 class="font-bold text-lg mb-4">Datos del Negocio</h3>
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Nombre del negocio</label>
                        <input type="text" id="editName" value="${user.name}" class="form-input">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Tipo de Servicio</label>
                        <select id="editServiceType" class="form-input">
                            <option value="veterinaria" ${provider.service_type === 'veterinaria' ? 'selected' : ''}>Veterinaria</option>
                            <option value="servicios" ${provider.service_type === 'servicios' ? 'selected' : ''}>Servicios</option>
                            <option value="productos" ${provider.service_type === 'productos' ? 'selected' : ''}>Productos</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">URL de la imagen de la empresa</label>
                        <input type="text" id="editCompanyImage" value="${provider.company_image || ''}" placeholder="https://ejemplo.com/logo.jpg" class="form-input">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Teléfono</label>
                        <input type="text" id="editPhone" value="${provider.phone || user.phone || ''}" placeholder="Ej: 11 1234-5678" class="form-input">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Dirección</label>
                        <input type="text" id="editAddress" value="${provider.address || ''}" placeholder="Ej: Av. Corrientes 1234" class="form-input">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Barrio</label>
                        <input type="text" id="editNeighborhood" value="${provider.neighborhood || ''}" placeholder="Ej: Palermo" class="form-input">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Horarios de Atención</label>
                        <input type="text" id="editHours" value="${provider.opening_hours || ''}" placeholder="Ej: Lun-Vie 9:00-18:00" class="form-input">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Descripción del Negocio</label>
                        <textarea id="editDescription" rows="4" placeholder="Contale a los usuarios qué hace tu negocio, qué ofrecés, etc." class="form-input">${provider.description || ''}</textarea>
                        <p class="text-xs text-gray-400 mt-1">Esta descripción se mostrará como introducción cuando los usuarios vean tu perfil.</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-600 mb-1">Email</label>
                        <input type="email" value="${user.email}" disabled class="form-input bg-gray-100 cursor-not-allowed">
                    </div>
                    <button onclick="saveProviderProfile()" class="btn-gold">
                        <i class="fa-solid fa-save mr-2"></i> Guardar Cambios
                    </button>
                    <button onclick="logout()" class="w-full mt-3 bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-full text-sm font-bold transition-all flex items-center justify-center gap-2">
                        <i class="fa-solid fa-right-from-bracket"></i> Cerrar Sesión
                    </button>
                </div>
            </div>
        </div>

        <!-- Sección de Promociones -->
        <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-6">
            <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                <div>
                    <h3 class="font-bold text-lg">Promociones</h3>
                    <p class="text-gray-500 text-sm">${promotions.length} promoción(es) activa(s)</p>
                </div>
                <button onclick="openPromoModal()" class="bg-black-premium text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-gray-800 transition-all">
                    <i class="fa-solid fa-plus mr-1"></i> Agregar
                </button>
            </div>
            <div class="p-6" id="promotionsContainer">
                ${renderPromotions(promotions)}
            </div>
        </div>

        <!-- Sección de Servicios -->
        <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-6">
            <div class="p-6 border-b border-gray-100 flex justify-between items-center">
                <div>
                    <h3 class="font-bold text-lg">Servicios</h3>
                    <p class="text-gray-500 text-sm">${services.length} servicio(s) registrado(s)</p>
                </div>
                <button onclick="openServiceModal()" class="bg-black-premium text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-gray-800 transition-all">
                    <i class="fa-solid fa-plus mr-1"></i> Agregar
                </button>
            </div>
            <div class="p-6" id="servicesContainer">
                ${renderServices(services)}
            </div>
        </div>

        <!-- Sección de Reservas -->
        <div class="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <div class="p-6 border-b border-gray-100">
                <h3 class="font-bold text-lg">Reservas Recibidas</h3>
                <p class="text-gray-500 text-sm">Turnos solicitados por clientes</p>
            </div>
            <div class="p-6" id="reservationsContainer">
                <div class="text-center py-8 text-gray-400">
                    <i class="fa-solid fa-spinner fa-spin text-2xl mb-3"></i>
                    <p>Cargando reservas...</p>
                </div>
            </div>
        </div>
    `;
}

// ============================================
// RENDERIZAR LISTA DE PROMOCIONES
// ============================================
function renderPromotions(promotions) {
    if (promotions.length === 0) {
        return `
            <div class="text-center py-8 text-gray-400">
                <i class="fa-solid fa-tag text-4xl mb-3"></i>
                <p>No tenés promociones activas.</p>
                <p class="text-sm">Hacé clic en "Agregar" para crear una.</p>
            </div>
        `;
    }

    return promotions.map(promo => `
        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-3">
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-gold/20 rounded-lg flex items-center justify-center overflow-hidden">
                    ${promo.image 
                        ? `<img src="${promo.image}" class="w-full h-full object-cover">`
                        : `<i class="fa-solid fa-tag text-gold"></i>`
                    }
                </div>
                <div>
                    <p class="font-bold">${promo.name}</p>
                    <p class="text-xs text-gray-500">${promo.description || ''}${promo.price ? ' · $' + promo.price : ''}</p>
                </div>
            </div>
            <div class="flex gap-2">
                <button onclick="editPromotion(${promo.id})" class="text-blue-400 hover:text-blue-600 transition-colors">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="removePromotion(${promo.id})" class="text-red-400 hover:text-red-600 transition-colors">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// ============================================
// RENDERIZAR LISTA DE SERVICIOS
// ============================================
function renderServices(services) {
    if (services.length === 0) {
        return `
            <div class="text-center py-8 text-gray-400">
                <i class="fa-solid fa-concierge-bell text-4xl mb-3"></i>
                <p>No tenés servicios registrados.</p>
                <p class="text-sm">Hacé clic en "Agregar" para añadir uno.</p>
            </div>
        `;
    }

    return services.map(service => `
        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-3">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <i class="fa-solid fa-concierge-bell text-blue-500"></i>
                </div>
                <div>
                    <p class="font-bold">${service.name}</p>
                    <p class="text-xs text-gray-500">
                        ${service.category || ''}${service.price ? ' · $' + service.price : ''}
                        ${service.description ? ' · ' + service.description : ''}
                    </p>
                </div>
            </div>
            <div class="flex gap-2">
                <button onclick="editService(${service.id})" class="text-blue-400 hover:text-blue-600 transition-colors">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="removeService(${service.id})" class="text-red-400 hover:text-red-600 transition-colors">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// ============================================
// GUARDAR PERFIL DE USUARIO NORMAL
// ============================================
async function saveUserProfile() {
    const name = document.getElementById('editName').value.trim();
    const phone = document.getElementById('editPhone').value.trim();

    if (!name) {
        showError('El nombre es obligatorio');
        return;
    }

    const result = await updateUserProfile(currentUser.id, { name, phone });
    
    if (result.success) {
        // Actualizar localStorage
        currentUser.name = name;
        localStorage.setItem('user', JSON.stringify(currentUser));
        showSuccess('Perfil actualizado correctamente');
    } else {
        showError(result.error);
    }
}

// ============================================
// GUARDAR PERFIL DE PROVEEDOR
// ============================================
async function saveProviderProfile() {
    const name = document.getElementById('editName').value.trim();
    const serviceType = document.getElementById('editServiceType').value;
    const companyImage = document.getElementById('editCompanyImage').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    const address = document.getElementById('editAddress').value.trim();
    const neighborhood = document.getElementById('editNeighborhood').value.trim();
    const openingHours = document.getElementById('editHours').value.trim();
    const description = document.getElementById('editDescription').value.trim();

    if (!name) {
        showError('El nombre es obligatorio');
        return;
    }

    // Actualizar datos del usuario
    const userResult = await updateUserProfile(currentUser.id, { name, phone });
    if (!userResult.success) {
        showError(userResult.error);
        return;
    }

    // Actualizar perfil de proveedor
    const providerResult = await updateProviderProfile(currentUser.id, {
        service_type: serviceType,
        company_image: companyImage,
        address: address,
        neighborhood: neighborhood,
        phone: phone,
        opening_hours: openingHours,
        description: description
    });

    if (providerResult.success) {
        currentUser.name = name;
        localStorage.setItem('user', JSON.stringify(currentUser));
        showSuccess('Perfil actualizado correctamente');
    } else {
        showError(providerResult.error);
    }
}

// ============================================
// MODAL DE MASCOTA - Abrir
// ============================================
function openPetModal() {
    document.getElementById('petModal').classList.add('active');
    document.body.style.overflow = 'hidden';
    document.getElementById('petForm').reset();
    document.getElementById('petError').classList.add('hidden');
}

function closePetModal() {
    document.getElementById('petModal').classList.remove('active');
    document.body.style.overflow = '';
}

// ============================================
// AGREGAR MASCOTA
// ============================================
document.getElementById('petForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('petName').value.trim();
    const type = document.getElementById('petType').value;
    const breed = document.getElementById('petBreed').value.trim();
    const weight = parseFloat(document.getElementById('petWeight').value) || 0;
    const age = parseInt(document.getElementById('petAge').value) || 0;
    const errorEl = document.getElementById('petError');

    if (!name || !type) {
        errorEl.textContent = 'Nombre y tipo son obligatorios';
        errorEl.classList.remove('hidden');
        return;
    }

    const result = await addPet({
        user_id: currentUser.id,
        name, type, breed, weight, age
    });

    if (result.success) {
        closePetModal();
        showSuccess('Mascota agregada correctamente');
        await loadProfile(); // Recargar perfil
    } else {
        errorEl.textContent = result.error;
        errorEl.classList.remove('hidden');
    }
});

// ============================================
// ELIMINAR MASCOTA
// ============================================
async function removePet(petId) {
    const confirmed = await showConfirmModal({
        title: 'Eliminar Mascota',
        message: '¿Estás seguro de eliminar esta mascota? Esta acción no se puede deshacer.',
        confirmText: 'Sí, eliminar',
        confirmClass: 'bg-red-500 hover:bg-red-600'
    });
    if (!confirmed) return;
    
    const result = await deletePet(petId);
    if (result.success) {
        showSuccess('Mascota eliminada');
        await loadProfile();
    } else {
        showError(result.error);
    }
}

// ============================================
// MODAL DE PROMOCIÓN - Abrir (Agregar o Editar)
// ============================================
function openPromoModal(editData = null) {
    const modal = document.getElementById('promoModal');
    const title = document.getElementById('promoModalTitle');
    const submitBtn = document.getElementById('promoSubmitBtn');
    const editId = document.getElementById('promoEditId');
    
    // Resetear formulario
    document.getElementById('promoForm').reset();
    document.getElementById('promoError').classList.add('hidden');
    editId.value = '';
    
    if (editData) {
        // Modo edición
        title.textContent = 'Editar Promoción';
        submitBtn.innerHTML = '<i class="fa-solid fa-save mr-2"></i> Guardar Cambios';
        editId.value = editData.id;
        document.getElementById('promoName').value = editData.name;
        document.getElementById('promoDescription').value = editData.description || '';
        document.getElementById('promoPrice').value = editData.price || '';
        document.getElementById('promoImage').value = editData.image || '';
    } else {
        // Modo agregar
        title.textContent = 'Agregar Promoción';
        submitBtn.innerHTML = '<i class="fa-solid fa-plus mr-2"></i> Agregar Promoción';
    }
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closePromoModal() {
    document.getElementById('promoModal').classList.remove('active');
    document.body.style.overflow = '';
}

// ============================================
// EDITAR PROMOCIÓN
// ============================================
function editPromotion(promotionId) {
    const promotions = currentProfile.provider_profile?.promotions || [];
    const promo = promotions.find(p => p.id === promotionId);
    if (promo) {
        openPromoModal(promo);
    }
}

// ============================================
// AGREGAR O ACTUALIZAR PROMOCIÓN
// ============================================
document.getElementById('promoForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('promoName').value.trim();
    const description = document.getElementById('promoDescription').value.trim();
    const price = parseFloat(document.getElementById('promoPrice').value) || 0;
    const image = document.getElementById('promoImage').value.trim();
    const editId = document.getElementById('promoEditId').value;
    const errorEl = document.getElementById('promoError');

    if (!name) {
        errorEl.textContent = 'El nombre de la promoción es obligatorio';
        errorEl.classList.remove('hidden');
        return;
    }

    const providerId = currentProfile.provider_profile?.id;
    if (!providerId) {
        errorEl.textContent = 'Error: perfil de proveedor no encontrado';
        errorEl.classList.remove('hidden');
        return;
    }

    let result;
    if (editId) {
        // Actualizar promoción existente
        result = await updatePromotion(editId, {
            name, description, price, image
        });
    } else {
        // Crear nueva promoción
        result = await addPromotion({
            provider_id: providerId,
            name, description, price, image
        });
    }

    if (result.success) {
        closePromoModal();
        showSuccess(editId ? 'Promoción actualizada correctamente' : 'Promoción agregada correctamente');
        await loadProfile();
    } else {
        errorEl.textContent = result.error;
        errorEl.classList.remove('hidden');
    }
});

// ============================================
// ELIMINAR PROMOCIÓN
// ============================================
async function removePromotion(promotionId) {
    const confirmed = await showConfirmModal({
        title: 'Eliminar Promoción',
        message: '¿Estás seguro de eliminar esta promoción? Esta acción no se puede deshacer.',
        confirmText: 'Sí, eliminar',
        confirmClass: 'bg-red-500 hover:bg-red-600'
    });
    if (!confirmed) return;
    
    const result = await deletePromotion(promotionId);
    if (result.success) {
        showSuccess('Promoción eliminada');
        await loadProfile();
    } else {
        showError(result.error);
    }
}

// ============================================
// MODAL DE SERVICIO - Abrir (Agregar o Editar)
// ============================================
function openServiceModal(editData = null) {
    const modal = document.getElementById('serviceModal');
    const title = document.getElementById('serviceModalTitle');
    const submitBtn = document.getElementById('serviceSubmitBtn');
    const editId = document.getElementById('serviceEditId');
    
    // Resetear formulario
    document.getElementById('serviceForm').reset();
    document.getElementById('serviceError').classList.add('hidden');
    editId.value = '';
    
    if (editData) {
        // Modo edición
        title.textContent = 'Editar Servicio';
        submitBtn.innerHTML = '<i class="fa-solid fa-save mr-2"></i> Guardar Cambios';
        editId.value = editData.id;
        document.getElementById('serviceName').value = editData.name;
        document.getElementById('serviceCategory').value = editData.category || '';
        document.getElementById('serviceDescription').value = editData.description || '';
        document.getElementById('servicePrice').value = editData.price || '';
    } else {
        // Modo agregar
        title.textContent = 'Agregar Servicio';
        submitBtn.innerHTML = '<i class="fa-solid fa-plus mr-2"></i> Agregar Servicio';
    }
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeServiceModal() {
    document.getElementById('serviceModal').classList.remove('active');
    document.body.style.overflow = '';
}

// ============================================
// EDITAR SERVICIO
// ============================================
function editService(serviceId) {
    const services = currentProfile.provider_profile?.services || [];
    const service = services.find(s => s.id === serviceId);
    if (service) {
        openServiceModal(service);
    }
}

// ============================================
// AGREGAR O ACTUALIZAR SERVICIO
// ============================================
document.getElementById('serviceForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('serviceName').value.trim();
    const category = document.getElementById('serviceCategory').value.trim();
    const description = document.getElementById('serviceDescription').value.trim();
    const price = parseFloat(document.getElementById('servicePrice').value) || 0;
    const editId = document.getElementById('serviceEditId').value;
    const errorEl = document.getElementById('serviceError');

    if (!name) {
        errorEl.textContent = 'El nombre del servicio es obligatorio';
        errorEl.classList.remove('hidden');
        return;
    }

    const providerId = currentProfile.provider_profile?.id;
    if (!providerId) {
        errorEl.textContent = 'Error: perfil de proveedor no encontrado';
        errorEl.classList.remove('hidden');
        return;
    }

    let result;
    if (editId) {
        // Actualizar servicio existente
        result = await updateService(editId, {
            name, category, description, price
        });
    } else {
        // Crear nuevo servicio
        result = await addService({
            provider_id: providerId,
            name, category, description, price
        });
    }

    if (result.success) {
        closeServiceModal();
        showSuccess(editId ? 'Servicio actualizado correctamente' : 'Servicio agregado correctamente');
        await loadProfile();
    } else {
        errorEl.textContent = result.error;
        errorEl.classList.remove('hidden');
    }
});

// ============================================
// ELIMINAR SERVICIO
// ============================================
async function removeService(serviceId) {
    const confirmed = await showConfirmModal({
        title: 'Eliminar Servicio',
        message: '¿Estás seguro de eliminar este servicio? Esta acción no se puede deshacer.',
        confirmText: 'Sí, eliminar',
        confirmClass: 'bg-red-500 hover:bg-red-600'
    });
    if (!confirmed) return;
    
    const result = await deleteService(serviceId);
    if (result.success) {
        showSuccess('Servicio eliminado');
        await loadProfile();
    } else {
        showError(result.error);
    }
}

// ============================================
// CERRAR SESIÓN
// ============================================
function logout() {
    localStorage.removeItem('user');
    window.location.href = '/';
}

// ============================================
// NOTIFICACIONES
// ============================================
function showSuccess(message) {
    const oldToast = document.querySelector('.toast-notification');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.style.background = '#16a34a';
    toast.innerHTML = `<i class="fa-solid fa-check-circle text-lg"></i> ${message}`;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('opacity-100'), 100);
    setTimeout(() => {
        toast.classList.remove('opacity-100');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function showError(message) {
    const oldToast = document.querySelector('.toast-notification');
    if (oldToast) oldToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.style.background = '#dc2626';
    toast.innerHTML = `<i class="fa-solid fa-exclamation-circle text-lg"></i> ${message}`;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('opacity-100'), 100);
    setTimeout(() => {
        toast.classList.remove('opacity-100');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ============================================
// MODAL DE CONFIRMACIÓN GENÉRICO
// ============================================

/**
 * Muestra un modal de confirmación personalizado.
 * @param {Object} options - Opciones del modal.
 * @param {string} options.title - Título del modal.
 * @param {string} options.message - Mensaje de confirmación.
 * @param {string} [options.confirmText='Confirmar'] - Texto del botón de confirmación.
 * @param {string} [options.cancelText='Cancelar'] - Texto del botón de cancelar.
 * @param {string} [options.confirmClass='bg-red-500 hover:bg-red-600'] - Clases CSS para el botón de confirmación.
 * @returns {Promise<boolean>} - Resuelve true si el usuario confirma, false si cancela.
 */
function showConfirmModal(options = {}) {
    return new Promise((resolve) => {
        const modal = document.getElementById('confirmModal');
        const titleEl = document.getElementById('confirmModalTitle');
        const messageEl = document.getElementById('confirmModalMessage');
        const confirmBtn = document.getElementById('confirmModalConfirmBtn');

        // Configurar contenido
        titleEl.textContent = options.title || '¿Estás seguro?';
        messageEl.textContent = options.message || 'Esta acción no se puede deshacer.';
        confirmBtn.innerHTML = `<i class="fa-solid fa-check mr-1"></i> ${options.confirmText || 'Confirmar'}`;
        
        // Configurar clase del botón de confirmación
        confirmBtn.className = `flex-1 text-white font-bold px-4 py-3 rounded-full transition-all text-sm ${options.confirmClass || 'bg-red-500 hover:bg-red-600'}`;

        // Función para manejar la confirmación
        function onConfirm() {
            cleanup();
            resolve(true);
        }

        // Función para manejar la cancelación
        function onCancel() {
            cleanup();
            resolve(false);
        }

        // Función para limpiar event listeners
        function cleanup() {
            confirmBtn.removeEventListener('click', onConfirm);
            modal.removeEventListener('click', onOverlayClick);
            document.removeEventListener('keydown', onKeydown);
            closeConfirmModal();
        }

        // Cerrar al hacer clic fuera del modal
        function onOverlayClick(e) {
            if (e.target === modal) {
                onCancel();
            }
        }

        // Cerrar con tecla Escape
        function onKeydown(e) {
            if (e.key === 'Escape') {
                onCancel();
            }
        }

        // Asignar event listeners
        confirmBtn.addEventListener('click', onConfirm);
        modal.addEventListener('click', onOverlayClick);
        document.addEventListener('keydown', onKeydown);

        // Mostrar el modal
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
}

/**
 * Cierra el modal de confirmación.
 */
function closeConfirmModal() {
    const modal = document.getElementById('confirmModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}


