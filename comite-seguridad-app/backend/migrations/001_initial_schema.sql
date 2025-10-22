-- Create database
CREATE DATABASE comite_seguridad;
GO

USE comite_seguridad;
GO

-- Users table
CREATE TABLE users (
    id NVARCHAR(36) PRIMARY KEY,
    nombre_completo NVARCHAR(255) NOT NULL,
    cargo NVARCHAR(255) NOT NULL,
    email NVARCHAR(255) UNIQUE NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    role NVARCHAR(20) CHECK (role IN ('ADMIN', 'MIEMBRO')) NOT NULL,
    must_change_password BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);
GO

-- Annual plans table
CREATE TABLE plans_annual (
    id NVARCHAR(36) PRIMARY KEY,
    year INT NOT NULL,
    descripcion NVARCHAR(MAX),
    created_at DATETIME2 DEFAULT GETDATE()
);
GO

-- Meetings table
CREATE TABLE meetings (
    id NVARCHAR(36) PRIMARY KEY,
    fecha DATETIME2 NOT NULL,
    tipo NVARCHAR(50) CHECK (tipo IN ('ordinaria', 'extraordinaria', 'trimestral', 'anual')) NOT NULL,
    descripcion NVARCHAR(MAX),
    plan_anual_id NVARCHAR(36),
    created_by NVARCHAR(36) NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (plan_anual_id) REFERENCES plans_annual(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);
GO

-- Meeting participants table
CREATE TABLE meeting_participants (
    meeting_id NVARCHAR(36) NOT NULL,
    user_id NVARCHAR(36) NOT NULL,
    asistencia BIT DEFAULT 0,
    role_in_meeting NVARCHAR(255),
    created_at DATETIME2 DEFAULT GETDATE(),
    PRIMARY KEY (meeting_id, user_id),
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
GO

-- Agreements table
CREATE TABLE agreements (
    id NVARCHAR(36) PRIMARY KEY,
    meeting_id NVARCHAR(36) NOT NULL,
    descripcion NVARCHAR(MAX) NOT NULL,
    estado NVARCHAR(20) CHECK (estado IN ('pendiente', 'en_progreso', 'cumplido', 'cancelado')) NOT NULL,
    responsable_id NVARCHAR(36) NOT NULL,
    fecha_limite DATETIME2 NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
    FOREIGN KEY (responsable_id) REFERENCES users(id)
);
GO

-- Activities table
CREATE TABLE activities (
    id NVARCHAR(36) PRIMARY KEY,
    agreement_id NVARCHAR(36),
    meeting_id NVARCHAR(36),
    descripcion NVARCHAR(MAX) NOT NULL,
    responsable_id NVARCHAR(36) NOT NULL,
    fecha_limite DATETIME2 NOT NULL,
    estado NVARCHAR(20) CHECK (estado IN ('pendiente', 'en_progreso', 'cumplido', 'cancelado')) NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (agreement_id) REFERENCES agreements(id) ON DELETE CASCADE,
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
    FOREIGN KEY (responsable_id) REFERENCES users(id)
);
GO

-- Audit logs table
CREATE TABLE audit_logs (
    id NVARCHAR(36) PRIMARY KEY,
    user_id NVARCHAR(36) NOT NULL,
    action NVARCHAR(100) NOT NULL,
    target_table NVARCHAR(100) NOT NULL,
    target_id NVARCHAR(36) NOT NULL,
    details NVARCHAR(MAX),
    created_at DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (user_id) REFERENCES users(id)
);
GO

-- Indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_meetings_fecha ON meetings(fecha);
CREATE INDEX idx_agreements_estado ON agreements(estado);
CREATE INDEX idx_agreements_fecha_limite ON agreements(fecha_limite);
CREATE INDEX idx_activities_estado ON activities(estado);
CREATE INDEX idx_activities_fecha_limite ON activities(fecha_limite);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
GO