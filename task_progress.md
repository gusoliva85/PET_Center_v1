# Plan - Disponibilidad en tiempo real en modal de reserva

- [ ] Agregar modelo AvailabilityConfig (días/horarios laborales del proveedor)
- [ ] Agregar endpoint GET /availability-config/<provider_id>
- [ ] Agregar endpoint PUT /availability-config/<provider_id> (para que proveedor configure)
- [ ] Modificar endpoint /reservations/availability para usar horarios reales del proveedor
- [ ] Modificar modal de reserva en proveedor.html: agregar calendario + horarios disponibles
- [ ] Actualizar proveedor.js: lógica de selección de fecha y horario
- [ ] Actualizar handleReservation para incluir date y time seleccionados
- [ ] Verificar funcionamiento completo
