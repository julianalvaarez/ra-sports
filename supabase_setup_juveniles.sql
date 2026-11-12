-- ========================================================
-- CONFIGURACIÓN DE CLUBES JUVENILES EN TRAYECTORIA
-- R.A. SPORTS
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase:
-- https://supabase.com/dashboard/project/jahlhzfvntekwroabxag/sql
-- ========================================================

-- 1. Agregar columna es_juvenil a la tabla trayectoria
ALTER TABLE trayectoria ADD COLUMN IF NOT EXISTS es_juvenil BOOLEAN DEFAULT false;

-- 2. Permitir que anio_desde y anio_hasta sean opcionales (nullable) para clubes juveniles
ALTER TABLE trayectoria ALTER COLUMN anio_desde DROP NOT NULL;

-- 3. Actualizar la vista vista_jugador_completo para incluir es_juvenil y ordenar juveniles al principio
CREATE OR REPLACE VIEW vista_jugador_completo AS
SELECT 
    j.id,
    j.nombre,
    j.fecha_nacimiento,
    pp.nombre AS posicion_principal,
    ps.nombre AS posicion_secundaria,
    j.altura_cm,
    pa.nombre AS pasaporte,
    j.pie,
    j.categoria,
    j.link_transfermarkt,
    j.link_video_resumen,
    COALESCE(
        (
            SELECT json_agg(
                json_build_object(
                    'club', c.nombre,
                    'club_escudo', c.escudo_url,
                    'club_pais', p.nombre,
                    'anio_desde', t.anio_desde,
                    'anio_hasta', t.anio_hasta,
                    'es_actual', t.es_actual,
                    'es_juvenil', COALESCE(t.es_juvenil, false)
                ) ORDER BY COALESCE(t.es_juvenil, false) DESC, t.anio_desde ASC
            )
            FROM trayectoria t
            JOIN clubes c ON t.club_id = c.id
            LEFT JOIN paises p ON c.pais_id = p.id
            WHERE t.jugador_id = j.id
        ),
        '[]'::json
    ) AS trayectoria,
    COALESCE(
        (
            SELECT json_agg(
                json_build_object(
                    'trofeo', tr.nombre,
                    'anio', jt.anio,
                    'club', c.nombre
                ) ORDER BY jt.anio DESC
            )
            FROM jugador_trofeos jt
            JOIN trofeos tr ON jt.trofeo_id = tr.id
            LEFT JOIN clubes c ON jt.club_id = c.id
            WHERE jt.jugador_id = j.id
        ),
        '[]'::json
    ) AS trofeos,
    COALESCE(
        (
            SELECT json_agg(ij.url ORDER BY ij.orden ASC)
            FROM imagenes_jugador ij
            WHERE ij.jugador_id = j.id
        ),
        '[]'::json
    ) AS imagenes
FROM jugadores j
LEFT JOIN posiciones pp ON j.posicion_principal_id = pp.id
LEFT JOIN posiciones ps ON j.posicion_secundaria_id = ps.id
LEFT JOIN paises pa ON j.pasaporte_pais_id = pa.id;
