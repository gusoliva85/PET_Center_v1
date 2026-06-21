// ============================================
// api.js - Comunicación con el backend
// ============================================

// Como el frontend se sirve desde el mismo servidor Flask,
// usamos rutas relativas (mismo origen)
const API_URL = '';

// ============================================
// REGISTRO DE USUARIO
// ============================================
async function registerUser(userData) {
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al registrar');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// INICIO DE SESIÓN
// ============================================
async function loginUser(credentials) {
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Credenciales inválidas');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// RECUPERAR CONTRASEÑA
// ============================================
async function recoverPassword(email) {
    try {
        const response = await fetch(`${API_URL}/recover-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al recuperar contraseña');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// OBTENER PERFIL COMPLETO DEL USUARIO
// ============================================
async function getUserProfile(userId) {
    try {
        const response = await fetch(`${API_URL}/profile/${userId}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al obtener perfil');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// ACTUALIZAR PERFIL DE USUARIO
// ============================================
async function updateUserProfile(userId, profileData) {
    try {
        const response = await fetch(`${API_URL}/profile/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profileData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al actualizar perfil');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// ACTUALIZAR PERFIL DE PROVEEDOR
// ============================================
async function updateProviderProfile(userId, profileData) {
    try {
        const response = await fetch(`${API_URL}/provider-profile/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profileData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al actualizar perfil de proveedor');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// AGREGAR MASCOTA
// ============================================
async function addPet(petData) {
    try {
        const response = await fetch(`${API_URL}/pets`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(petData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al agregar mascota');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// ELIMINAR MASCOTA
// ============================================
async function deletePet(petId) {
    try {
        const response = await fetch(`${API_URL}/pets/${petId}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al eliminar mascota');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// AGREGAR PROMOCIÓN (proveedor)
// ============================================
async function addPromotion(promotionData) {
    try {
        const response = await fetch(`${API_URL}/promotions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(promotionData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al agregar promoción');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// ACTUALIZAR PROMOCIÓN
// ============================================
async function updatePromotion(promotionId, promotionData) {
    try {
        const response = await fetch(`${API_URL}/promotions/${promotionId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(promotionData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al actualizar promoción');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// ELIMINAR PROMOCIÓN
// ============================================
async function deletePromotion(promotionId) {
    try {
        const response = await fetch(`${API_URL}/promotions/${promotionId}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al eliminar promoción');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// AGREGAR SERVICIO (proveedor)
// ============================================
async function addService(serviceData) {
    try {
        const response = await fetch(`${API_URL}/services`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(serviceData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al agregar servicio');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// ACTUALIZAR SERVICIO
// ============================================
async function updateService(serviceId, serviceData) {
    try {
        const response = await fetch(`${API_URL}/services/${serviceId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(serviceData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al actualizar servicio');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// ELIMINAR SERVICIO
// ============================================
async function deleteService(serviceId) {
    try {
        const response = await fetch(`${API_URL}/services/${serviceId}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al eliminar servicio');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// OBTENER TODOS LOS PROVEEDORES
// ============================================
async function getProviders(category = 'todos') {
    try {
        const response = await fetch(`${API_URL}/providers?category=${category}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al obtener proveedores');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// OBTENER PROMOCIONES DESTACADAS
// ============================================
async function getFeaturedPromotions() {
    try {
        const response = await fetch(`${API_URL}/promotions/featured`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al obtener promociones');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// CARRUSEL DE OFERTAS - Automático + Botones
// ============================================

let currentPromoIndex = 0;
let promosInterval = null;
const promosCarousel = document.getElementById('promos-carousel');

function startPromosAutoplay() {
    if (promosInterval) clearInterval(promosInterval);
    promosInterval = setInterval(() => {
        scrollPromos(1);
    }, 5000);
}

function stopPromosAutoplay() {
    if (promosInterval) {
        clearInterval(promosInterval);
        promosInterval = null;
    }
}

// ============================================
// CREAR RESERVA
// ============================================
async function createReservation(reservationData) {
    try {
        const response = await fetch(`${API_URL}/reservations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(reservationData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al crear reserva');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// OBTENER RESERVAS DE UN USUARIO (cliente)
// ============================================
async function getUserReservations(userId) {
    try {
        const response = await fetch(`${API_URL}/reservations/user/${userId}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al obtener reservas');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// OBTENER RESERVAS DE UN PROVEEDOR
// ============================================
async function getProviderReservations(providerId) {
    try {
        const response = await fetch(`${API_URL}/reservations/provider/${providerId}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al obtener reservas');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// ACTUALIZAR ESTADO DE RESERVA (proveedor)
// ============================================
async function updateReservationStatus(reservationId, status) {
    try {
        const response = await fetch(`${API_URL}/reservations/${reservationId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al actualizar reserva');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// CANCELAR RESERVA (cliente)
// ============================================
async function cancelReservation(reservationId) {
    try {
        const response = await fetch(`${API_URL}/reservations/${reservationId}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al cancelar reserva');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// OBTENER HORARIOS DISPONIBLES
// ============================================
async function getAvailability(providerId, date) {
    try {
        const response = await fetch(`${API_URL}/reservations/availability/${providerId}?date=${date}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al obtener disponibilidad');
        return { success: true, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ============================================
// CARRUSEL DE OFERTAS - Automático + Botones
// ============================================

function scrollPromos(direction) {

    if (!promosCarousel) return;
    const slides = promosCarousel.children;
    if (slides.length === 0) return;
    const slideWidth = slides[0].offsetWidth;
    const currentScroll = promosCarousel.scrollLeft;
    currentPromoIndex = Math.round(currentScroll / slideWidth);
    let newIndex = currentPromoIndex + direction;
    if (newIndex < 0) {
        newIndex = slides.length - 1;
    } else if (newIndex >= slides.length) {
        newIndex = 0;
    }
    promosCarousel.scrollTo({
        left: newIndex * slideWidth,
        behavior: 'smooth'
    });
    currentPromoIndex = newIndex;
    stopPromosAutoplay();
    startPromosAutoplay();
}
