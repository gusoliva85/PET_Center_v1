# backend/models.py
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timezone

db = SQLAlchemy()

# ============================================
# MODELO: Usuario
# ============================================
class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(50), default='')
    user_type = db.Column(db.String(20), nullable=False)  # 'usuario' o 'proveedor'
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    
    # Relaciones
    pets = db.relationship('Pet', backref='owner', lazy=True, cascade='all, delete-orphan')
    provider_profile = db.relationship('ProviderProfile', backref='user', uselist=False, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'user_type': self.user_type,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


# ============================================
# MODELO: Mascota (solo para usuarios normales)
# ============================================
class Pet(db.Model):
    __tablename__ = 'pets'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    type = db.Column(db.String(50), nullable=False)  # perro, gato, etc.
    breed = db.Column(db.String(100), default='')
    weight = db.Column(db.Float, default=0)
    age = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'type': self.type,
            'breed': self.breed,
            'weight': self.weight,
            'age': self.age,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


# ============================================
# MODELO: Perfil de Proveedor
# ============================================
class ProviderProfile(db.Model):
    __tablename__ = 'provider_profiles'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    service_type = db.Column(db.String(50), nullable=False)  # 'veterinaria', 'servicios', 'productos'
    company_image = db.Column(db.String(500), default='')
    address = db.Column(db.String(200), default='')
    neighborhood = db.Column(db.String(100), default='')
    phone = db.Column(db.String(50), default='')
    opening_hours = db.Column(db.String(200), default='')
    description = db.Column(db.Text, default='')  # Descripción del negocio
    
    # Relaciones
    promotions = db.relationship('Promotion', backref='provider', lazy=True, cascade='all, delete-orphan')
    services = db.relationship('Service', backref='provider', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'service_type': self.service_type,
            'company_image': self.company_image,
            'address': self.address,
            'neighborhood': self.neighborhood,
            'phone': self.phone,
            'opening_hours': self.opening_hours,
            'description': self.description
        }


# ============================================
# MODELO: Promoción (solo para proveedores)
# ============================================
class Promotion(db.Model):
    __tablename__ = 'promotions'
    
    id = db.Column(db.Integer, primary_key=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('provider_profiles.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, default='')
    price = db.Column(db.Float, default=0)
    image = db.Column(db.String(500), default='')
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    
    def to_dict(self):
        return {
            'id': self.id,
            'provider_id': self.provider_id,
            'name': self.name,
            'description': self.description,
            'price': self.price,
            'image': self.image,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


# ============================================
# MODELO: Servicio (solo para proveedores)
# ============================================
class Service(db.Model):
    __tablename__ = 'services'
    
    id = db.Column(db.Integer, primary_key=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('provider_profiles.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(100), default='')
    description = db.Column(db.Text, default='')
    price = db.Column(db.Float, default=0)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    
    def to_dict(self):
        return {
            'id': self.id,
            'provider_id': self.provider_id,
            'name': self.name,
            'category': self.category,
            'description': self.description,
            'price': self.price,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


# ============================================
# MODELO: Configuración de Disponibilidad (horarios laborales del proveedor)
# ============================================
class AvailabilityConfig(db.Model):
    __tablename__ = 'availability_config'
    
    id = db.Column(db.Integer, primary_key=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('provider_profiles.id'), nullable=False, unique=True)
    
    # Días laborales (formato JSON: ["lunes","martes","miercoles","jueves","viernes"])
    work_days = db.Column(db.Text, default='["lunes","martes","miercoles","jueves","viernes"]')
    
    # Horario de apertura y cierre (formato HH:MM)
    open_time = db.Column(db.String(5), default='09:00')
    close_time = db.Column(db.String(5), default='18:00')
    
    # Duración de cada turno en minutos
    slot_duration = db.Column(db.Integer, default=30)
    
    # Relación
    provider = db.relationship('ProviderProfile', backref='availability_config', uselist=False)
    
    def to_dict(self):
        import json
        return {
            'id': self.id,
            'provider_id': self.provider_id,
            'work_days': json.loads(self.work_days) if self.work_days else [],
            'open_time': self.open_time,
            'close_time': self.close_time,
            'slot_duration': self.slot_duration
        }


# ============================================
# MODELO: Reserva
# ============================================
class Reservation(db.Model):
    __tablename__ = 'reservations'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    provider_id = db.Column(db.Integer, db.ForeignKey('provider_profiles.id'), nullable=False)
    service_id = db.Column(db.Integer, db.ForeignKey('services.id'), nullable=True)
    service_name = db.Column(db.String(200), default='')
    pet_id = db.Column(db.Integer, nullable=True)
    pet_name = db.Column(db.String(100), default='')
    date = db.Column(db.String(20), nullable=True)  # Formato: YYYY-MM-DD (opcional)
    time = db.Column(db.String(10), nullable=True)  # Formato: HH:MM (opcional)
    service_type = db.Column(db.String(20), default='')  # 'a_domicilio' o 'en_local'
    status = db.Column(db.String(20), default='pendiente')  # pendiente, confirmada, rechazada, cancelada
    notes = db.Column(db.Text, default='')
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    
    # Relaciones
    user = db.relationship('User', backref='reservations', lazy=True)
    provider = db.relationship('ProviderProfile', backref='reservations', lazy=True)
    service = db.relationship('Service', backref='reservations', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'provider_id': self.provider_id,
            'service_id': self.service_id,
            'service_name': self.service_name,
            'pet_id': self.pet_id,
            'pet_name': self.pet_name,
            'date': self.date,
            'time': self.time,
            'service_type': self.service_type,
            'status': self.status,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


