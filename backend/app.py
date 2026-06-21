# backend/app.py
import os
import random
import string
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from models import db, User, Pet, ProviderProfile, Promotion, Service, Reservation, AvailabilityConfig

from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timezone

app = Flask(__name__, static_folder=None)
CORS(app)  # Permitir solicitudes desde el frontend

# Configuración de la base de datos SQLite
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Ruta absoluta al directorio del frontend
FRONTEND_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'frontend')

db.init_app(app)

# Crear tablas al iniciar
with app.app_context():
    db.create_all()

# ============================================
# SIRVIENDO EL FRONTEND (archivos estáticos)
# ============================================
@app.route('/')
def serve_index():
    return send_from_directory(FRONTEND_DIR, 'index.html')

@app.route('/<path:path>')
def serve_frontend(path):
    file_path = os.path.join(FRONTEND_DIR, path)
    if os.path.exists(file_path):
        return send_from_directory(FRONTEND_DIR, path)
    return send_from_directory(FRONTEND_DIR, 'index.html')

# ============================================
# ENDPOINT: REGISTRO DE USUARIO
# ============================================
@app.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        # Validar campos requeridos
        required_fields = ['name', 'email', 'password', 'user_type']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'El campo {field} es obligatorio'}), 400
        
        # Validar tipo de usuario
        if data['user_type'] not in ['usuario', 'proveedor']:
            return jsonify({'error': 'Tipo de usuario inválido. Debe ser "usuario" o "proveedor"'}), 400
        
        # Verificar si el email ya existe
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user:
            return jsonify({'error': 'El correo electrónico ya está registrado'}), 409
        
        # Crear nuevo usuario
        hashed_password = generate_password_hash(data['password'])
        new_user = User(
            name=data['name'],
            email=data['email'],
            password=hashed_password,
            user_type=data['user_type'],
            is_active=True,
            created_at=datetime.now(timezone.utc)
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        # Si es proveedor, crear perfil de proveedor vacío
        if data['user_type'] == 'proveedor':
            provider_profile = ProviderProfile(
                user_id=new_user.id,
                service_type='servicios',  # valor por defecto
                company_image='',
                address='',
                neighborhood='',
                phone='',
                opening_hours=''
            )
            db.session.add(provider_profile)
            db.session.commit()
        
        return jsonify({
            'message': 'Usuario registrado exitosamente',
            'user': new_user.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: INICIO DE SESIÓN
# ============================================
@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Correo y contraseña son obligatorios'}), 400
        
        user = User.query.filter_by(email=data['email']).first()
        
        if not user or not check_password_hash(user.password, data['password']):
            return jsonify({'error': 'Credenciales inválidas'}), 401
        
        if not user.is_active:
            return jsonify({'error': 'Cuenta desactivada. Contacta al administrador'}), 403
        
        return jsonify({
            'message': 'Inicio de sesión exitoso',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: RECUPERAR CONTRASEÑA (HU-03)
# ============================================
@app.route('/recover-password', methods=['POST'])
def recover_password():
    try:
        data = request.get_json()
        
        if not data or not data.get('email'):
            return jsonify({'error': 'El correo electrónico es obligatorio'}), 400
        
        user = User.query.filter_by(email=data['email']).first()
        if not user:
            return jsonify({'error': 'No existe una cuenta con ese correo electrónico'}), 404
        
        # Generar nueva contraseña aleatoria
        new_password = ''.join(random.choices(string.ascii_letters + string.digits, k=10))
        user.password = generate_password_hash(new_password)
        db.session.commit()
        
        # En un entorno real, aquí se enviaría un email con la nueva contraseña
        # Por ahora, devolvemos la contraseña en la respuesta (solo para desarrollo)
        return jsonify({
            'message': 'Se ha enviado una nueva contraseña a tu correo electrónico',
            'new_password': new_password  # Solo para desarrollo, en producción se envía por email
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: OBTENER PERFIL COMPLETO DEL USUARIO
# ============================================
@app.route('/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'Usuario no encontrado'}), 404
        
        profile_data = user.to_dict()
        
        # Si es usuario normal, incluir mascotas
        if user.user_type == 'usuario':
            profile_data['pets'] = [pet.to_dict() for pet in user.pets]
        
        # Si es proveedor, incluir perfil de proveedor, promociones y servicios
        elif user.user_type == 'proveedor':
            provider = ProviderProfile.query.filter_by(user_id=user.id).first()
            if provider:
                profile_data['provider_profile'] = provider.to_dict()
                profile_data['provider_profile']['promotions'] = [p.to_dict() for p in provider.promotions]
                profile_data['provider_profile']['services'] = [s.to_dict() for s in provider.services]
            else:
                profile_data['provider_profile'] = None
        
        return jsonify(profile_data), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: ACTUALIZAR PERFIL DE USUARIO
# ============================================
@app.route('/profile/<int:user_id>', methods=['PUT'])
def update_profile(user_id):
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'Usuario no encontrado'}), 404
        
        data = request.get_json()
        
        # Actualizar campos permitidos
        if 'name' in data:
            user.name = data['name']
        if 'phone' in data:
            user.phone = data['phone']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Perfil actualizado correctamente',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: ACTUALIZAR PERFIL DE PROVEEDOR
# ============================================
@app.route('/provider-profile/<int:user_id>', methods=['PUT'])
def update_provider_profile(user_id):
    try:
        provider = ProviderProfile.query.filter_by(user_id=user_id).first()
        if not provider:
            return jsonify({'error': 'Perfil de proveedor no encontrado'}), 404
        
        data = request.get_json()
        
        if 'service_type' in data:
            provider.service_type = data['service_type']
        if 'company_image' in data:
            provider.company_image = data['company_image']
        if 'address' in data:
            provider.address = data['address']
        if 'neighborhood' in data:
            provider.neighborhood = data['neighborhood']
        if 'phone' in data:
            provider.phone = data['phone']
        if 'opening_hours' in data:
            provider.opening_hours = data['opening_hours']
        if 'description' in data:
            provider.description = data['description']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Perfil de proveedor actualizado correctamente',
            'provider_profile': provider.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: AGREGAR MASCOTA
# ============================================
@app.route('/pets', methods=['POST'])
def add_pet():
    try:
        data = request.get_json()
        
        required_fields = ['user_id', 'name', 'type']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'El campo {field} es obligatorio'}), 400
        
        new_pet = Pet(
            user_id=data['user_id'],
            name=data['name'],
            type=data['type'],
            breed=data.get('breed', ''),
            weight=data.get('weight', 0),
            age=data.get('age', 0)
        )
        
        db.session.add(new_pet)
        db.session.commit()
        
        return jsonify({
            'message': 'Mascota agregada correctamente',
            'pet': new_pet.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: ELIMINAR MASCOTA
# ============================================
@app.route('/pets/<int:pet_id>', methods=['DELETE'])
def delete_pet(pet_id):
    try:
        pet = Pet.query.get(pet_id)
        if not pet:
            return jsonify({'error': 'Mascota no encontrada'}), 404
        
        db.session.delete(pet)
        db.session.commit()
        
        return jsonify({'message': 'Mascota eliminada correctamente'}), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: AGREGAR PROMOCIÓN (proveedor)
# ============================================
@app.route('/promotions', methods=['POST'])
def add_promotion():
    try:
        data = request.get_json()
        
        required_fields = ['provider_id', 'name']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'El campo {field} es obligatorio'}), 400
        
        new_promotion = Promotion(
            provider_id=data['provider_id'],
            name=data['name'],
            description=data.get('description', ''),
            price=data.get('price', 0),
            image=data.get('image', ''),
            is_active=True
        )
        
        db.session.add(new_promotion)
        db.session.commit()
        
        return jsonify({
            'message': 'Promoción agregada correctamente',
            'promotion': new_promotion.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: ACTUALIZAR PROMOCIÓN
# ============================================
@app.route('/promotions/<int:promotion_id>', methods=['PUT'])
def update_promotion(promotion_id):
    try:
        promotion = Promotion.query.get(promotion_id)
        if not promotion:
            return jsonify({'error': 'Promoción no encontrada'}), 404
        
        data = request.get_json()
        
        if 'name' in data:
            promotion.name = data['name']
        if 'description' in data:
            promotion.description = data['description']
        if 'price' in data:
            promotion.price = data['price']
        if 'image' in data:
            promotion.image = data['image']
        if 'is_active' in data:
            promotion.is_active = data['is_active']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Promoción actualizada correctamente',
            'promotion': promotion.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: ELIMINAR PROMOCIÓN
# ============================================
@app.route('/promotions/<int:promotion_id>', methods=['DELETE'])
def delete_promotion(promotion_id):
    try:
        promotion = Promotion.query.get(promotion_id)
        if not promotion:
            return jsonify({'error': 'Promoción no encontrada'}), 404
        
        db.session.delete(promotion)
        db.session.commit()
        
        return jsonify({'message': 'Promoción eliminada correctamente'}), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: AGREGAR SERVICIO (proveedor)
# ============================================
@app.route('/services', methods=['POST'])
def add_service():
    try:
        data = request.get_json()
        
        required_fields = ['provider_id', 'name']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'El campo {field} es obligatorio'}), 400
        
        new_service = Service(
            provider_id=data['provider_id'],
            name=data['name'],
            category=data.get('category', ''),
            description=data.get('description', ''),
            price=data.get('price', 0)
        )
        
        db.session.add(new_service)
        db.session.commit()
        
        return jsonify({
            'message': 'Servicio agregado correctamente',
            'service': new_service.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: ACTUALIZAR SERVICIO
# ============================================
@app.route('/services/<int:service_id>', methods=['PUT'])
def update_service(service_id):
    try:
        service = Service.query.get(service_id)
        if not service:
            return jsonify({'error': 'Servicio no encontrado'}), 404
        
        data = request.get_json()
        
        if 'name' in data:
            service.name = data['name']
        if 'category' in data:
            service.category = data['category']
        if 'description' in data:
            service.description = data['description']
        if 'price' in data:
            service.price = data['price']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Servicio actualizado correctamente',
            'service': service.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: ELIMINAR SERVICIO
# ============================================
@app.route('/services/<int:service_id>', methods=['DELETE'])
def delete_service(service_id):
    try:
        service = Service.query.get(service_id)
        if not service:
            return jsonify({'error': 'Servicio no encontrado'}), 404
        
        db.session.delete(service)
        db.session.commit()
        
        return jsonify({'message': 'Servicio eliminado correctamente'}), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500

# ============================================
# ENDPOINT: OBTENER TODOS LOS PROVEEDORES
# ============================================
@app.route('/providers', methods=['GET'])
def get_providers():
    try:
        category = request.args.get('category', 'todos')
        providers = ProviderProfile.query.all()
        
        result = []
        for provider in providers:
            user = User.query.get(provider.user_id)
            if not user:
                continue
            
            # Filtrar por categoría
            if category != 'todos' and provider.service_type != category:
                continue
            
            provider_data = provider.to_dict()
            provider_data['user_name'] = user.name
            provider_data['user_email'] = user.email
            provider_data['promotions'] = [p.to_dict() for p in provider.promotions if p.is_active]
            provider_data['services'] = [s.to_dict() for s in provider.services]
            result.append(provider_data)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: OBTENER PERFIL PÚBLICO DE PROVEEDOR
# ============================================
@app.route('/provider/<int:provider_id>', methods=['GET'])
def get_public_provider_profile(provider_id):
    try:
        provider = ProviderProfile.query.get(provider_id)
        if not provider:
            return jsonify({'error': 'Proveedor no encontrado'}), 404
        
        user = User.query.get(provider.user_id)
        if not user:
            return jsonify({'error': 'Usuario no encontrado'}), 404
        
        provider_data = provider.to_dict()
        provider_data['user_name'] = user.name
        provider_data['user_email'] = user.email
        provider_data['user_phone'] = user.phone
        provider_data['promotions'] = [p.to_dict() for p in provider.promotions if p.is_active]
        provider_data['services'] = [s.to_dict() for s in provider.services]
        
        # Valoraciones simuladas (para demo)
        import random
        provider_data['rating'] = round(random.uniform(3.5, 5.0), 1)
        provider_data['review_count'] = random.randint(10, 150)
        provider_data['reviews'] = [
            {'user': 'María L.', 'rating': 5, 'comment': 'Excelente servicio, muy recomendable', 'date': '2026-05-15'},
            {'user': 'Juan P.', 'rating': 4, 'comment': 'Muy buena atención, volvería', 'date': '2026-05-10'},
            {'user': 'Carla R.', 'rating': 5, 'comment': 'Profesionales y dedicados', 'date': '2026-04-28'},
            {'user': 'Pedro G.', 'rating': 4, 'comment': 'Buen precio y calidad', 'date': '2026-04-20'},
            {'user': 'Laura M.', 'rating': 5, 'comment': 'Mi mascota quedó encantada', 'date': '2026-04-12'}
        ]
        
        # Coordenadas simuladas para el mapa (CABA, Argentina)
        provider_data['latitude'] = round(random.uniform(-34.65, -34.55), 6)
        provider_data['longitude'] = round(random.uniform(-58.50, -58.35), 6)
        
        return jsonify(provider_data), 200
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: OBTENER PROMOCIONES DESTACADAS
# ============================================

@app.route('/promotions/featured', methods=['GET'])
def get_featured_promotions():
    try:
        # Obtener todas las promociones activas con datos del proveedor
        promotions = Promotion.query.filter_by(is_active=True).all()
        
        result = []
        for promo in promotions:
            promo_data = promo.to_dict()
            provider = ProviderProfile.query.get(promo.provider_id)
            if provider:
                user = User.query.get(provider.user_id)
                promo_data['provider_name'] = user.name if user else 'Proveedor'
                promo_data['provider_service_type'] = provider.service_type
                promo_data['provider_neighborhood'] = provider.neighborhood
            result.append(promo_data)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: OBTENER SERVICIOS POR PROVEEDOR
# ============================================
@app.route('/services/provider/<int:provider_id>', methods=['GET'])
def get_services_by_provider(provider_id):
    try:
        services = Service.query.filter_by(provider_id=provider_id).all()
        return jsonify([s.to_dict() for s in services]), 200
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: CREAR RESERVA (cliente)
# ============================================
@app.route('/reservations', methods=['POST'])
def create_reservation():
    try:
        data = request.get_json()
        
        required_fields = ['user_id', 'provider_id']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'El campo {field} es obligatorio'}), 400
        
        new_reservation = Reservation(
            user_id=data['user_id'],
            provider_id=data['provider_id'],
            service_id=data.get('service_id'),
            service_name=data.get('service_name', ''),
            pet_id=data.get('pet_id'),
            pet_name=data.get('pet_name', ''),
            date=data.get('date'),
            time=data.get('time'),
            service_type=data.get('service_type', 'en_local'),
            status='pendiente',
            notes=data.get('notes', '')
        )
        
        db.session.add(new_reservation)
        db.session.commit()
        
        return jsonify({
            'message': 'Reserva creada correctamente',
            'reservation': new_reservation.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: OBTENER RESERVAS DE UN USUARIO (cliente)
# ============================================
@app.route('/reservations/user/<int:user_id>', methods=['GET'])
def get_user_reservations(user_id):
    try:
        reservations = Reservation.query.filter_by(user_id=user_id).order_by(Reservation.created_at.desc()).all()
        
        result = []
        for res in reservations:
            res_data = res.to_dict()
            # Agregar datos del proveedor
            provider = ProviderProfile.query.get(res.provider_id)
            if provider:
                user = User.query.get(provider.user_id)
                res_data['provider_name'] = user.name if user else 'Proveedor'
                res_data['provider_address'] = provider.address
                res_data['provider_neighborhood'] = provider.neighborhood
                res_data['provider_phone'] = provider.phone
            result.append(res_data)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: OBTENER RESERVAS DE UN PROVEEDOR
# ============================================
@app.route('/reservations/provider/<int:provider_id>', methods=['GET'])
def get_provider_reservations(provider_id):
    try:
        reservations = Reservation.query.filter_by(provider_id=provider_id).order_by(Reservation.created_at.desc()).all()
        
        result = []
        for res in reservations:
            res_data = res.to_dict()
            # Agregar datos del cliente
            user = User.query.get(res.user_id)
            res_data['user_name'] = user.name if user else 'Usuario'
            res_data['user_email'] = user.email if user else ''
            res_data['user_phone'] = user.phone if user else ''
            result.append(res_data)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: ACTUALIZAR ESTADO DE RESERVA (proveedor)
# ============================================
@app.route('/reservations/<int:reservation_id>/status', methods=['PUT'])
def update_reservation_status(reservation_id):
    try:
        reservation = Reservation.query.get(reservation_id)
        if not reservation:
            return jsonify({'error': 'Reserva no encontrada'}), 404
        
        data = request.get_json()
        new_status = data.get('status')
        
        if new_status not in ['pendiente', 'confirmada', 'rechazada', 'cancelada']:
            return jsonify({'error': 'Estado inválido. Valores: pendiente, confirmada, rechazada, cancelada'}), 400
        
        reservation.status = new_status
        db.session.commit()
        
        return jsonify({
            'message': f'Reserva {new_status} correctamente',
            'reservation': reservation.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: CANCELAR RESERVA (cliente)
# ============================================
@app.route('/reservations/<int:reservation_id>', methods=['DELETE'])
def cancel_reservation(reservation_id):
    try:
        reservation = Reservation.query.get(reservation_id)
        if not reservation:
            return jsonify({'error': 'Reserva no encontrada'}), 404
        
        # En lugar de eliminar, cambiar estado a cancelada
        reservation.status = 'cancelada'
        db.session.commit()
        
        return jsonify({
            'message': 'Reserva cancelada correctamente',
            'reservation': reservation.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: OBTENER CONFIGURACIÓN DE DISPONIBILIDAD
# ============================================
@app.route('/availability-config/<int:provider_id>', methods=['GET'])
def get_availability_config(provider_id):
    try:
        config = AvailabilityConfig.query.filter_by(provider_id=provider_id).first()
        if not config:
            # Crear configuración por defecto
            config = AvailabilityConfig(provider_id=provider_id)
            db.session.add(config)
            db.session.commit()
        
        return jsonify(config.to_dict()), 200
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: ACTUALIZAR CONFIGURACIÓN DE DISPONIBILIDAD
# ============================================
@app.route('/availability-config/<int:provider_id>', methods=['PUT'])
def update_availability_config(provider_id):
    try:
        config = AvailabilityConfig.query.filter_by(provider_id=provider_id).first()
        if not config:
            config = AvailabilityConfig(provider_id=provider_id)
            db.session.add(config)
        
        data = request.get_json()
        
        if 'work_days' in data:
            import json
            config.work_days = json.dumps(data['work_days'])
        if 'open_time' in data:
            config.open_time = data['open_time']
        if 'close_time' in data:
            config.close_time = data['close_time']
        if 'slot_duration' in data:
            config.slot_duration = data['slot_duration']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Configuración de disponibilidad actualizada correctamente',
            'config': config.to_dict()
        }), 200
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT: OBTENER HORARIOS DISPONIBLES
# ============================================
@app.route('/reservations/availability/<int:provider_id>', methods=['GET'])
def get_availability(provider_id):
    try:
        date = request.args.get('date', '')
        if not date:
            return jsonify({'error': 'El parámetro date es obligatorio'}), 400
        
        # Obtener configuración de disponibilidad del proveedor
        config = AvailabilityConfig.query.filter_by(provider_id=provider_id).first()
        
        # Obtener reservas existentes para esa fecha
        existing = Reservation.query.filter_by(
            provider_id=provider_id,
            date=date
        ).filter(
            Reservation.status.in_(['pendiente', 'confirmada'])
        ).all()
        
        reserved_times = [r.time for r in existing]
        
        # Generar horarios según la configuración del proveedor
        if config:
            import json
            work_days = json.loads(config.work_days) if config.work_days else []
            open_time = config.open_time or '09:00'
            close_time = config.close_time or '18:00'
            slot_duration = config.slot_duration or 30
            
            # Verificar si la fecha cae en un día laboral
            from datetime import datetime as dt
            try:
                date_obj = dt.strptime(date, '%Y-%m-%d')
                day_names = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']
                day_name = day_names[date_obj.weekday()]
                
                if day_name not in work_days:
                    return jsonify({
                        'date': date,
                        'available_slots': [],
                        'reserved_slots': [],
                        'message': 'El proveedor no atiende este día'
                    }), 200
            except:
                pass
            
            # Generar slots según horario del proveedor
            open_hour, open_min = map(int, open_time.split(':'))
            close_hour, close_min = map(int, close_time.split(':'))
            
            all_slots = []
            current_minutes = open_hour * 60 + open_min
            close_minutes = close_hour * 60 + close_min
            
            while current_minutes < close_minutes:
                h = current_minutes // 60
                m = current_minutes % 60
                time_str = f"{h:02d}:{m:02d}"
                all_slots.append(time_str)
                current_minutes += slot_duration
        else:
            # Fallback: horario por defecto 9:00 a 18:00 cada 30 min
            all_slots = []
            for hour in range(9, 18):
                for minute in ['00', '30']:
                    time_str = f"{hour:02d}:{minute}"
                    all_slots.append(time_str)
        
        available_slots = [t for t in all_slots if t not in reserved_times]
        
        return jsonify({
            'date': date,
            'available_slots': available_slots,
            'reserved_slots': reserved_times
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Error interno del servidor: {str(e)}'}), 500


# ============================================
# ENDPOINT DE PRUEBA
# ============================================

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'message': 'Servidor funcionando correctamente'}), 200


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)
