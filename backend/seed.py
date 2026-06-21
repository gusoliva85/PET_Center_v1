# backend/seed.py
"""
Script para poblar la base de datos con 20 proveedores de prueba
con sus respectivos servicios, productos y promociones.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app, db
from models import User, ProviderProfile, Promotion, Service
from werkzeug.security import generate_password_hash
from datetime import datetime, timezone

def seed_database():
    with app.app_context():
        # Limpiar datos existentes
        print("Limpiando datos existentes...")
        Service.query.delete()
        Promotion.query.delete()
        ProviderProfile.query.delete()
        User.query.filter_by(user_type='proveedor').delete()
        db.session.commit()

        print("Creando 20 proveedores...")

        # ============================================
        # PROVEEDORES DE VETERINARIA (7)
        # ============================================
        vet_providers = [
            {
                "name": "Clinica Patitas",
                "email": "patitas@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1623366302587-b38b1ddaefd9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Libertador 1234",
                "neighborhood": "Belgrano",
                "phone": "11 4567-8901",
                "opening_hours": "Lun-Vie 9:00-20:00, Sab 9:00-14:00",
                "services": [
                    {"name": "Consulta General", "category": "Atencion General", "description": "Revision completa del estado de salud de tu mascota", "price": 2500},
                    {"name": "Vacunacion", "category": "Prevencion", "description": "Aplicacion de vacunas obligatorias y opcionales", "price": 1800},
                    {"name": "Cirugia Menor", "category": "Cirugia", "description": "Intervenciones quirurgicas de baja complejidad", "price": 8000},
                    {"name": "Laboratorio Clinico", "category": "Estudios", "description": "Analisis de sangre, orina y heces", "price": 3500},
                ],
                "promotions": [
                    {"name": "Chequeo General + Vacunacion", "description": "Pack completo de revision y vacunas con 20% OFF", "price": 3400, "image": "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                    {"name": "2x1 en Consultas", "description": "Trae a tu mascota y la segunda consulta es gratis", "price": 2500, "image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Vet Centro Medico",
                "email": "vetcentro@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Corrientes 5678",
                "neighborhood": "Palermo",
                "phone": "11 5678-9012",
                "opening_hours": "Lun-Sab 8:00-22:00",
                "services": [
                    {"name": "Ecografia", "category": "Diagnostico por Imagenes", "description": "Ecografias abdominales y cardiacas", "price": 4500},
                    {"name": "Radiologia", "category": "Diagnostico por Imagenes", "description": "Radiografias digitales de alta resolucion", "price": 3000},
                    {"name": "Cardiologia", "category": "Especialidades", "description": "Evaluacion cardiologica completa", "price": 5000},
                    {"name": "Internacion", "category": "Hospitalizacion", "description": "Internacion con monitoreo 24hs", "price": 12000},
                ],
                "promotions": [
                    {"name": "Pack Diagnostico", "description": "Ecografia + Radiografia a precio especial", "price": 6000, "image": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Hospital Veterinario del Sur",
                "email": "hospvetsur@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Rivadavia 9876",
                "neighborhood": "Flores",
                "phone": "11 6789-0123",
                "opening_hours": "24hs todos los dias",
                "services": [
                    {"name": "Emergencias 24hs", "category": "Urgencias", "description": "Atencion de urgencias veterinarias las 24 horas", "price": 4000},
                    {"name": "Cirugia General", "category": "Cirugia", "description": "Cirugias de tejidos blandos y ortopedia", "price": 15000},
                    {"name": "Terapia Intensiva", "category": "Hospitalizacion", "description": "Unidad de cuidados intensivos veterinarios", "price": 18000},
                    {"name": "Traumatologia", "category": "Especialidades", "description": "Atencion de fracturas y lesiones oseas", "price": 10000},
                ],
                "promotions": [
                    {"name": "Descuento en Castraciones", "description": "20% OFF en castraciones de perros y gatos", "price": 8000, "image": "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Veterinaria Los Amigos",
                "email": "losamigos@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1623366302587-b38b1ddaefd9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Santa Fe 3456",
                "neighborhood": "Recoleta",
                "phone": "11 7890-1234",
                "opening_hours": "Lun-Vie 10:00-19:00, Sab 10:00-13:00",
                "services": [
                    {"name": "Consulta a Domicilio", "category": "Atencion General", "description": "El veterinario va a tu casa", "price": 3500},
                    {"name": "Desparasitacion", "category": "Prevencion", "description": "Desparasitacion interna y externa", "price": 1200},
                    {"name": "Analisis Clinicos", "category": "Estudios", "description": "Perfil bioquimico y hematologico completo", "price": 4000},
                    {"name": "Odontologia", "category": "Especialidades", "description": "Limpieza dental y extracciones", "price": 6000},
                ],
                "promotions": [
                    {"name": "Plan Sanitario Anual", "description": "Consultas ilimitadas + vacunas + desparasitacion por 12 meses", "price": 15000, "image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Centro Veterinario Norte",
                "email": "centrovetnorte@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Cabildo 2345",
                "neighborhood": "Nunez",
                "phone": "11 8901-2345",
                "opening_hours": "Lun-Vie 9:00-21:00, Sab 9:00-17:00",
                "services": [
                    {"name": "Dermatologia", "category": "Especialidades", "description": "Diagnostico y tratamiento de enfermedades de la piel", "price": 4000},
                    {"name": "Alergologia", "category": "Especialidades", "description": "Tests alergicos y tratamientos personalizados", "price": 5500},
                    {"name": "Nutricion", "category": "Asesoramiento", "description": "Planes de alimentacion personalizados", "price": 2000},
                    {"name": "Fisioterapia", "category": "Rehabilitacion", "description": "Rehabilitacion fisica y kinesiologia", "price": 3500},
                ],
                "promotions": [
                    {"name": "Consulta Dermatologica + Tratamiento", "description": "Evaluacion + medicacion inicial incluida", "price": 5000, "image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Veterinaria San Roque",
                "email": "sanroque@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. San Martin 4567",
                "neighborhood": "Devoto",
                "phone": "11 9012-3456",
                "opening_hours": "Lun-Sab 8:00-20:00",
                "services": [
                    {"name": "Oftalmologia", "category": "Especialidades", "description": "Examen ocular completo y cirugia de cataratas", "price": 6000},
                    {"name": "Neurologia", "category": "Especialidades", "description": "Evaluacion neurologica avanzada", "price": 7000},
                    {"name": "Endoscopia", "category": "Estudios", "description": "Endoscopias digestivas y respiratorias", "price": 8500},
                    {"name": "Electrocardiograma", "category": "Estudios", "description": "ECG con interpretacion especializada", "price": 2500},
                ],
                "promotions": [
                    {"name": "Pack Oftalmologico", "description": "Examen completo + tratamiento inicial con 15% OFF", "price": 5500, "image": "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Veterinaria del Parque",
                "email": "vetparque@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Scalabrini Ortiz 1234",
                "neighborhood": "Palermo",
                "phone": "11 0123-4567",
                "opening_hours": "Lun-Vie 9:00-18:00",
                "services": [
                    {"name": "Consulta General", "category": "Atencion General", "description": "Atencion primaria de la salud de tu mascota", "price": 2000},
                    {"name": "Peluqueria Sanitaria", "category": "Higiene", "description": "Corte sanitario y limpieza de oidos", "price": 2500},
                    {"name": "Extraccion de Sangre", "category": "Estudios", "description": "Toma de muestras para analisis", "price": 800},
                    {"name": "Certificado de Salud", "category": "Documentacion", "description": "Certificado para viajes y paseos", "price": 1500},
                ],
                "promotions": [
                    {"name": "Primera Consulta Gratis", "description": "Para nuevos pacientes, la primera consulta es sin cargo", "price": 0, "image": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
        ]

        # ============================================
        # PROVEEDORES DE SERVICIOS (7)
        # ============================================
        serv_providers = [
            {
                "name": "Pet Style Studio",
                "email": "petstyle@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Del Libertador 5678",
                "neighborhood": "Palermo",
                "phone": "11 2345-6789",
                "opening_hours": "Lun-Sab 9:00-19:00",
                "services": [
                    {"name": "Bano Premium", "category": "Peluqueria", "description": "Bano con productos hipoalergenicos y secado profesional", "price": 3000},
                    {"name": "Corte de Raza", "category": "Peluqueria", "description": "Corte segun estandar de la raza", "price": 5000},
                    {"name": "Spa Canino", "category": "Spa", "description": "Hidratacion, masajes y aromaterapia", "price": 4500},
                    {"name": "Corte de Unas", "category": "Higiene", "description": "Corte y limado de unas", "price": 800},
                ],
                "promotions": [
                    {"name": "Bano + Corte", "description": "Pack completo de bano y corte con 20% OFF", "price": 6400, "image": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                    {"name": "Spa Day", "description": "Jornada completa de spa para tu mascota", "price": 7000, "image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Dog Walker Pro",
                "email": "dogwalker@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Santa Fe 2345",
                "neighborhood": "Recoleta",
                "phone": "11 3456-7890",
                "opening_hours": "Lun-Dom 7:00-22:00",
                "services": [
                    {"name": "Paseo Individual", "category": "Paseos", "description": "Paseo personalizado de 1 hora", "price": 1500},
                    {"name": "Paseo Grupal", "category": "Paseos", "description": "Paseo en grupo supervisado de 1 hora", "price": 1000},
                    {"name": "Cuidado en Casa", "category": "Cuidado", "description": "Cuidador en tu domicilio por hora", "price": 2000},
                    {"name": "Transporte a Veterinaria", "category": "Transporte", "description": "Traslado ida y vuelta al veterinario", "price": 2500},
                ],
                "promotions": [
                    {"name": "Pack 10 Paseos", "description": "10 paseos individuales al precio de 8", "price": 12000, "image": "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Canine Fitness Club",
                "email": "caninefitness@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Cabildo 6789",
                "neighborhood": "Belgrano",
                "phone": "11 4567-8901",
                "opening_hours": "Lun-Sab 8:00-20:00",
                "services": [
                    {"name": "Entrenamiento Basico", "category": "Adiestramiento", "description": "Comandos basicos de obediencia", "price": 3500},
                    {"name": "Agility", "category": "Deportes", "description": "Circuito de obstaculos y destreza", "price": 4000},
                    {"name": "Natacion", "category": "Deportes", "description": "Pileta climatizada para mascotas", "price": 3000},
                    {"name": "Rehabilitacion Fisica", "category": "Salud", "description": "Ejercicios de recuperacion muscular", "price": 5000},
                ],
                "promotions": [
                    {"name": "Mes de Entrenamiento", "description": "4 sesiones de entrenamiento + 2 de natacion", "price": 15000, "image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Pet Radiologia Movil",
                "email": "petradio@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Rivadavia 3456",
                "neighborhood": "Caballito",
                "phone": "11 5678-9012",
                "opening_hours": "Lun-Vie 8:00-18:00, Sab 8:00-12:00",
                "services": [
                    {"name": "Radiografia Digital", "category": "Diagnostico", "description": "Radiografias digitales a domicilio", "price": 4000},
                    {"name": "Ecografia Movil", "category": "Diagnostico", "description": "Ecografia a domicilio con equipo portatil", "price": 5500},
                    {"name": "Electrocardiograma Movil", "category": "Diagnostico", "description": "ECG a domicilio", "price": 3000},
                    {"name": "Analisis Clinicos Express", "category": "Laboratorio", "description": "Analisis de sangre con resultados en 30 min", "price": 3500},
                ],
                "promotions": [
                    {"name": "Combo Diagnostico a Domicilio", "description": "Radiografia + Ecografia + ECG a domicilio", "price": 10000, "image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Hotel Canino Royal",
                "email": "hotelroyal@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1623366302587-b38b1ddaefd9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Ruta 8 Km 23",
                "neighborhood": "Pilar",
                "phone": "11 6789-0123",
                "opening_hours": "Lun-Dom 8:00-20:00",
                "services": [
                    {"name": "Estadia Standard", "category": "Hospedaje", "description": "Hospedaje en suite individual con jardin", "price": 5000},
                    {"name": "Estadia VIP", "category": "Hospedaje", "description": "Suite premium con cama ortopedica y TV", "price": 8000},
                    {"name": "Guarderia Diaria", "category": "Cuidado", "description": "Cuidado diurno con actividades recreativas", "price": 2500},
                    {"name": "Transporte Ida y Vuelta", "category": "Transporte", "description": "Servicio de traslado puerta a puerta", "price": 3000},
                ],
                "promotions": [
                    {"name": "Fin de Semana Royal", "description": "2 noches de estadia VIP + transporte incluido", "price": 15000, "image": "https://images.unsplash.com/photo-1623366302587-b38b1ddaefd9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Peluqueria Golden Paws",
                "email": "goldenpaws@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Corrientes 7890",
                "neighborhood": "Almagro",
                "phone": "11 7890-1234",
                "opening_hours": "Lun-Sab 9:00-18:00",
                "services": [
                    {"name": "Bano Medicado", "category": "Peluqueria", "description": "Bano con shampoo medicado para problemas de piel", "price": 3500},
                    {"name": "Corte Estandar", "category": "Peluqueria", "description": "Corte de mantenimiento para todas las razas", "price": 3500},
                    {"name": "Limpieza Dental", "category": "Higiene", "description": "Limpieza de dientes con ultrasonido", "price": 2500},
                    {"name": "Cepillado Profesional", "category": "Peluqueria", "description": "Cepillado a fondo para razas de pelo largo", "price": 2000},
                ],
                "promotions": [
                    {"name": "Bano + Corte + Limpieza Dental", "description": "Pack completo de higiene con 25% OFF", "price": 7000, "image": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Pet Taxi Express",
                "email": "pettaxi@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. San Juan 1234",
                "neighborhood": "Constitucion",
                "phone": "11 8901-2345",
                "opening_hours": "Lun-Dom 6:00-23:00",
                "services": [
                    {"name": "Traslado a Veterinaria", "category": "Transporte", "description": "Traslado seguro a consultas veterinarias", "price": 2000},
                    {"name": "Traslado a Peluqueria", "category": "Transporte", "description": "Llevamos y traemos a tu mascota", "price": 2000},
                    {"name": "Traslado al Aeropuerto", "category": "Transporte", "description": "Traslado para viajes con tu mascota", "price": 5000},
                    {"name": "Emergencia 24hs", "category": "Transporte", "description": "Traslado urgente a cualquier hora", "price": 3500},
                ],
                "promotions": [
                    {"name": "Pack 5 Viajes", "description": "5 traslados urbanos al precio de 4", "price": 8000, "image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
        ]

        # ============================================
        # PROVEEDORES DE PRODUCTOS (6)
        # ============================================
        prod_providers = [
            {
                "name": "Mundo Animal",
                "email": "mundoanimal@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Cabildo 4567",
                "neighborhood": "Belgrano",
                "phone": "11 9012-3456",
                "opening_hours": "Lun-Sab 9:00-21:00, Dom 10:00-14:00",
                "services": [
                    {"name": "Royal Canin Perro Adulto", "category": "Alimento Premium", "description": "Alimento balanceado para perros adultos de raza mediana", "price": 8500},
                    {"name": "Pro Plan Gato Esterilizado", "category": "Alimento Premium", "description": "Alimento para gatos esterilizados", "price": 7200},
                    {"name": "Juguete Kong Classic", "category": "Juguetes", "description": "Juguete interactivo de goma resistente", "price": 3500},
                    {"name": "Cama Ortopedica Memory Foam", "category": "Camas", "description": "Cama con espuma viscoelastica para mascotas", "price": 12000},
                ],
                "promotions": [
                    {"name": "2x1 en Juguetes Kong", "description": "Lleva 2 juguetes Kong al precio de 1", "price": 3500, "image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                    {"name": "Combo Alimento + Cama", "description": "Bolsa de alimento + cama ortopedica con 15% OFF", "price": 17000, "image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Sergio Soria",
                "email": "ssoria@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Rivadavia 5678",
                "neighborhood": "Flores",
                "phone": "11 0123-4567",
                "opening_hours": "Lun-Vie 10:00-20:00, Sab 10:00-18:00",
                "services": [
                    {"name": "Alimento Eukanuba Perro", "category": "Alimento Premium", "description": "Alimento super premium para perros activos", "price": 9500},
                    {"name": "Whiskas Gato Adulto", "category": "Alimento", "description": "Alimento balanceado para gatos adultos", "price": 4500},
                    {"name": "Arnes Ajustable", "category": "Accesorios", "description": "Arnes ergonomico con cierre de seguridad", "price": 2800},
                    {"name": "Ropa Invernal", "category": "Indumentaria", "description": "Abrigo polar para perros talles XS a XL", "price": 3500},
                ],
                "promotions": [
                    {"name": "Descuento en Alimento Premium", "description": "15% OFF en alimentos Eukanuba y Pro Plan", "price": 8000, "image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "PetShop Deluxe",
                "email": "petshopdeluxe@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Santa Fe 6789",
                "neighborhood": "Recoleta",
                "phone": "11 1234-5678",
                "opening_hours": "Lun-Sab 10:00-21:00",
                "services": [
                    {"name": "Collares de Cuero Premium", "category": "Accesorios", "description": "Collares artesanales de cuero genuino", "price": 4500},
                    {"name": "Correas Retractiles", "category": "Accesorios", "description": "Correas automaticas de 5 metros", "price": 3200},
                    {"name": "Comederos Automaticos", "category": "Tecnologia", "description": "Comedero programable con app", "price": 15000},
                    {"name": "Fuente de Agua para Gatos", "category": "Tecnologia", "description": "Fuente con filtro de carbon activado", "price": 8500},
                ],
                "promotions": [
                    {"name": "Collares y Correas Premium", "description": "2x1 en collares y correas de la linea premium", "price": 4500, "image": "https://images.unsplash.com/photo-1576201836106-db1758fd1397?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Distribuidora de Alimentos PET",
                "email": "distripet@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. General Paz 7890",
                "neighborhood": "Liniers",
                "phone": "11 2345-6789",
                "opening_hours": "Lun-Vie 8:00-18:00, Sab 8:00-13:00",
                "services": [
                    {"name": "Royal Canin Perro Cachorro", "category": "Alimento Premium", "description": "Alimento para cachorros de raza mediana", "price": 7800},
                    {"name": "Hill's Prescription Diet", "category": "Alimento Veterinario", "description": "Alimento recetado para condiciones especificas", "price": 11000},
                    {"name": "Pedigree Adulto", "category": "Alimento", "description": "Alimento balanceado para perros adultos", "price": 3500},
                    {"name": "Cat Chow Gato Adulto", "category": "Alimento", "description": "Alimento completo para gatos adultos", "price": 3200},
                ],
                "promotions": [
                    {"name": "Compra Mayorista", "description": "10% OFF en compras mayores a $20,000", "price": 0, "image": "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "La Casa del Peluche",
                "email": "casapeluche@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Corrientes 8901",
                "neighborhood": "Almagro",
                "phone": "11 3456-7890",
                "opening_hours": "Lun-Sab 10:00-20:00",
                "services": [
                    {"name": "Peluche Suavecito Mediano", "category": "Peluches", "description": "Peluche suave hipoalergenico para mascotas", "price": 2500},
                    {"name": "Manta Polar", "category": "Camas", "description": "Manta suave y calida para el invierno", "price": 3200},
                    {"name": "Juguete Squeaky", "category": "Juguetes", "description": "Juguete con sonido para estimular el juego", "price": 1500},
                    {"name": "Ropa Deportiva", "category": "Indumentaria", "description": "Buzo deportivo para mascotas talles S a XL", "price": 4000},
                ],
                "promotions": [
                    {"name": "2x1 en Peluches", "description": "Lleva 2 peluches al precio de 1", "price": 2500, "image": "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
            {
                "name": "Golosinas y Snacks PET",
                "email": "golosinaspet@test.com",
                "password": "123456",
                "company_image": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
                "address": "Av. Rivadavia 12345",
                "neighborhood": "Flores",
                "phone": "11 4567-8901",
                "opening_hours": "Lun-Vie 9:00-19:00, Sab 9:00-15:00",
                "services": [
                    {"name": "Snacks Dentales", "category": "Golosinas", "description": "Snacks que ayudan a limpiar los dientes", "price": 1800},
                    {"name": "Galletas Sabor Pollo", "category": "Golosinas", "description": "Galletas horneadas sabor pollo", "price": 1200},
                    {"name": "Huesos Premium", "category": "Snacks", "description": "Huesos naturales deshidratados", "price": 2500},
                    {"name": "Premios para Entrenamiento", "category": "Golosinas", "description": "Premios blandos ideales para adiestramiento", "price": 900},
                ],
                "promotions": [
                    {"name": "Pack Variado de Snacks", "description": "6 variedades de snacks al precio de 4", "price": 5000, "image": "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"},
                ]
            },
        ]

        all_providers = vet_providers + serv_providers + prod_providers

        print(f"Total de proveedores a crear: {len(all_providers)}")

        for prov_data in all_providers:
            # Crear usuario
            hashed_password = generate_password_hash(prov_data["password"])
            user = User(
                name=prov_data["name"],
                email=prov_data["email"],
                password=hashed_password,
                user_type="proveedor",
                is_active=True,
                created_at=datetime.now(timezone.utc)
            )
            db.session.add(user)
            db.session.flush()  # Para obtener el ID

            # Crear perfil de proveedor
            provider = ProviderProfile(
                user_id=user.id,
                service_type="veterinaria" if prov_data in vet_providers else ("servicios" if prov_data in serv_providers else "productos"),
                company_image=prov_data["company_image"],
                address=prov_data["address"],
                neighborhood=prov_data["neighborhood"],
                phone=prov_data["phone"],
                opening_hours=prov_data["opening_hours"]
            )
            db.session.add(provider)
            db.session.flush()

            # Crear servicios
            for serv_data in prov_data["services"]:
                service = Service(
                    provider_id=provider.id,
                    name=serv_data["name"],
                    category=serv_data["category"],
                    description=serv_data["description"],
                    price=serv_data["price"]
                )
                db.session.add(service)

            # Crear promociones
            for prom_data in prov_data["promotions"]:
                promotion = Promotion(
                    provider_id=provider.id,
                    name=prom_data["name"],
                    description=prom_data["description"],
                    price=prom_data["price"],
                    image=prom_data["image"],
                    is_active=True
                )
                db.session.add(promotion)

            print(f"  Creado: {prov_data['name']}")

        db.session.commit()
        print("Base de datos poblada exitosamente con 20 proveedores!")

if __name__ == "__main__":
    seed_database()
