USE comite_seguridad;
GO

-- Insert initial admin user (password: Admin123!)
INSERT INTO users (id, nombre_completo, cargo, email, password_hash, role, must_change_password) 
VALUES 
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Administrador Principal', 'Gerente de Seguridad', 'admin@empresa.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPjf4cGYXgBhG', 'ADMIN', 0),
('b2c3d4e5-f6g7-8901-bcde-f23456789012', 'Juan Pérez García', 'Coordinador de Seguridad', 'juan.perez@empresa.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPjf4cGYXgBhG', 'MIEMBRO', 1),
('c3d4e5f6-g7h8-9012-cdef-345678901234', 'María López Martínez', 'Supervisora de Producción', 'maria.lopez@empresa.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPjf4cGYXgBhG', 'MIEMBRO', 1),
('d4e5f6g7-h8i9-0123-defg-456789012345', 'Carlos Rodríguez Silva', 'Representante de Trabajadores', 'carlos.rodriguez@empresa.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPjf4cGYXgBhG', 'MIEMBRO', 1);
GO

-- Insert annual plan
INSERT INTO plans_annual (id, year, descripcion)
VALUES ('p1a2n3e4-a5n6-u7a8-l9a0-bcdef1234567', 2024, 'Plan Anual de Seguridad y Salud en el Trabajo 2024 - Empresa XYZ');
GO

-- Insert sample meetings
INSERT INTO meetings (id, fecha, tipo, descripcion, plan_anual_id, created_by)
VALUES 
('m1e2e3t4-i5n6-g789-abcd-ef1234567890', '2024-01-15 10:00:00', 'ordinaria', 'Reunión ordinaria del Comité de Seguridad - Enero 2024', 'p1a2n3e4-a5n6-u7a8-l9a0-bcdef1234567', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'),
('m2e3e4t5-i6n7-g890-bcde-f23456789012', '2024-02-20 14:30:00', 'extraordinaria', 'Reunión extraordinaria para revisión de incidentes', 'p1a2n3e4-a5n6-u7a8-l9a0-bcdef1234567', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890');
GO

-- Insert meeting participants
INSERT INTO meeting_participants (meeting_id, user_id, asistencia, role_in_meeting)
VALUES 
('m1e2e3t4-i5n6-g789-abcd-ef1234567890', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 1, 'Presidente'),
('m1e2e3t4-i5n6-g789-abcd-ef1234567890', 'b2c3d4e5-f6g7-8901-bcde-f23456789012', 1, 'Secretario'),
('m1e2e3t4-i5n6-g789-abcd-ef1234567890', 'c3d4e5f6-g7h8-9012-cdef-345678901234', 1, 'Vocal'),
('m1e2e3t4-i5n6-g789-abcd-ef1234567890', 'd4e5f6g7-h8i9-0123-defg-456789012345', 1, 'Vocal'),
('m2e3e4t5-i6n7-g890-bcde-f23456789012', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 1, 'Presidente'),
('m2e3e4t5-i6n7-g890-bcde-f23456789012', 'b2c3d4e5-f6g7-8901-bcde-f23456789012', 1, 'Secretario'),
('m2e3e4t5-i6n7-g890-bcde-f23456789012', 'c3d4e5f6-g7h8-9012-cdef-345678901234', 0, 'Vocal');
GO

-- Insert sample agreements
INSERT INTO agreements (id, meeting_id, descripcion, estado, responsable_id, fecha_limite)
VALUES 
('a1g2r3e4-e5m6-e7n8-t9o0-bcdef1234567', 'm1e2e3t4-i5n6-g789-abcd-ef1234567890', 'Actualizar el programa de inducción de seguridad para nuevos empleados', 'en_progreso', 'b2c3d4e5-f6g7-8901-bcde-f23456789012', '2024-03-15'),
('a2g3r4e5-e6m7-e8n9-t0o1-cdef23456789', 'm1e2e3t4-i5n6-g789-abcd-ef1234567890', 'Revisar y actualizar los procedimientos de trabajo seguro en área de producción', 'pendiente', 'c3d4e5f6-g7h8-9012-cdef-345678901234', '2024-04-30'),
('a3g4r5e6-e7m8-e9n0-t1o2-def345678901', 'm2e3e4t5-i6n7-g890-bcde-f23456789012', 'Implementar sistema de reporte de cuasi accidentes', 'cumplido', 'd4e5f6g7-h8i9-0123-defg-456789012345', '2024-02-28'),
('a4g5r6e7-e8m9-e0n1-t2o3-efg456789012', 'm2e3e4t5-i6n7-g890-bcde-f23456789012', 'Capacitación sobre uso correcto de EPP para todo el personal', 'pendiente', 'b2c3d4e5-f6g7-8901-bcde-f23456789012', '2024-03-31');
GO

-- Insert sample activities
INSERT INTO activities (id, agreement_id, descripcion, responsable_id, fecha_limite, estado)
VALUES 
('ac1t2i3v4-i5t6-y789-abcd-ef1234567890', 'a1g2r3e4-e5m6-e7n8-t9o0-bcdef1234567', 'Elaborar contenido actualizado para inducción', 'b2c3d4e5-f6g7-8901-bcde-f23456789012', '2024-02-15', 'cumplido'),
('ac2t3i4v5-i6t7-y890-bcde-f23456789012', 'a1g2r3e4-e5m6-e7n8-t9o0-bcdef1234567', 'Validar contenido con gerencia', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', '2024-02-28', 'en_progreso'),
('ac3t4i5v6-i7t8-y901-cdef-345678901234', 'a2g3r4e5-e6m7-e8n9-t0o1-cdef23456789', 'Realizar diagnóstico de procedimientos actuales', 'c3d4e5f6-g7h8-9012-cdef-345678901234', '2024-03-15', 'pendiente');
GO