-- ============================================================================
-- BOTE DE CUMPLEAÑOS - CONFIGURACIÓN DE SUPABASE (VARIAS CLASES)
-- ============================================================================
-- Instrucciones:
-- 1. Copia todo este script y pégalo en el SQL Editor de tu proyecto en Supabase.
-- 2. Pulsa "Run". Es seguro ejecutarlo varias veces.
-- 3. Las clases no se crean aquí: al entrar en la app con un código nuevo,
--    la app pregunta si quieres crear esa clase.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TABLAS
-- ----------------------------------------------------------------------------

-- Clases: cada código secreto identifica a una clase distinta
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (char_length(code) BETWEEN 6 AND 60),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla privada de configuración (ya no guarda el PIN de la clase)
CREATE TABLE IF NOT EXISTS public.app_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Eliminar la antigua clave de administrador (ya no se usa)
DELETE FROM public.app_config WHERE key = 'admin_pin';

-- Tabla de cumpleaños
CREATE TABLE IF NOT EXISTS public.birthdays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_name TEXT NOT NULL CHECK (char_length(trim(child_name)) BETWEEN 1 AND 80),
  event_date DATE NOT NULL,
  organizer_name TEXT NOT NULL CHECK (char_length(trim(organizer_name)) BETWEEN 1 AND 80),
  bizum_phone TEXT NOT NULL CHECK (char_length(trim(bizum_phone)) BETWEEN 6 AND 25),
  amount_per_child NUMERIC(6, 2) NOT NULL DEFAULT 5.00 CHECK (amount_per_child >= 0 AND amount_per_child <= 500),
  notes TEXT DEFAULT '' CHECK (char_length(notes) <= 300),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_birthdays_event_date ON public.birthdays (event_date DESC);

-- Fiesta conjunta: varios cumpleañeros comparten el mismo event_id (y la misma fiesta)
ALTER TABLE public.birthdays ADD COLUMN IF NOT EXISTS event_id UUID;
UPDATE public.birthdays SET event_id = id WHERE event_id IS NULL;
ALTER TABLE public.birthdays ALTER COLUMN event_id SET DEFAULT gen_random_uuid();
ALTER TABLE public.birthdays ALTER COLUMN event_id SET NOT NULL;
ALTER TABLE public.birthdays ADD COLUMN IF NOT EXISTS created_by TEXT;
CREATE INDEX IF NOT EXISTS idx_birthdays_event_id ON public.birthdays (event_id);

-- Cada cumpleaños pertenece a una clase
ALTER TABLE public.birthdays ADD COLUMN IF NOT EXISTS class_id UUID REFERENCES public.classes(id) ON DELETE CASCADE;

-- Migración del PIN único de antes: pasa a ser una clase y sus cumples se le asignan
INSERT INTO public.classes (code)
SELECT trim(a.value)
FROM public.app_config a
WHERE a.key = 'class_pin' AND char_length(trim(a.value)) BETWEEN 6 AND 60
ON CONFLICT (code) DO NOTHING;

UPDATE public.birthdays b
SET class_id = c.id
FROM public.classes c
WHERE b.class_id IS NULL
  AND c.code = (SELECT trim(a.value) FROM public.app_config a WHERE a.key = 'class_pin');

DELETE FROM public.app_config WHERE key = 'class_pin';

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.birthdays WHERE class_id IS NULL) THEN
    RAISE EXCEPTION 'Hay cumpleaños sin clase asignada: revisa la migración antes de continuar';
  END IF;
END $$;

ALTER TABLE public.birthdays ALTER COLUMN class_id SET NOT NULL;
CREATE INDEX IF NOT EXISTS idx_birthdays_class_id ON public.birthdays (class_id);

-- Tabla de participantes por cumpleaños
CREATE TABLE IF NOT EXISTS public.participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  birthday_id UUID NOT NULL REFERENCES public.birthdays(id) ON DELETE CASCADE,
  child_name TEXT NOT NULL CHECK (char_length(trim(child_name)) BETWEEN 1 AND 80),
  normalized_name TEXT NOT NULL,
  attends_party BOOLEAN NOT NULL DEFAULT TRUE,
  joins_gift BOOLEAN NOT NULL DEFAULT TRUE,
  bizum_paid BOOLEAN NOT NULL DEFAULT FALSE,
  bizum_marked_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_participant_per_birthday UNIQUE (birthday_id, normalized_name)
);

-- Para bases de datos que ya existían: añade la columna si falta
ALTER TABLE public.participants ADD COLUMN IF NOT EXISTS bizum_marked_by TEXT;
ALTER TABLE public.participants ADD COLUMN IF NOT EXISTS added_by TEXT;

CREATE INDEX IF NOT EXISTS idx_participants_birthday_id ON public.participants (birthday_id);

-- ----------------------------------------------------------------------------
-- 2. SEGURIDAD ESTRICTA: ROW LEVEL SECURITY (RLS) Y PERMISOS
-- ----------------------------------------------------------------------------
-- Bloqueamos TODO acceso directo desde el cliente (rol anon y authenticated).
-- Al activar RLS sin políticas permisivas y revocar permisos de tabla, ninguna
-- consulta directa SELECT/INSERT/UPDATE/DELETE puede leer ni modificar datos.

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.birthdays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.classes FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.app_config FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.birthdays FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.participants FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. FUNCIONES AUXILIARES INTERNAS (NO EXPUESTAS A ANON)
-- ----------------------------------------------------------------------------

-- Normaliza nombres: sin puntos, espacios extra, mayúsculas ni tildes
CREATE OR REPLACE FUNCTION public._normalize_name(p_text TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT translate(
    lower(trim(regexp_replace(regexp_replace(COALESCE(p_text, ''), '[.]', ' ', 'g'), '\s+', ' ', 'g'))),
    'áàäâãéèëêíìïîóòöôõúùüûñç',
    'aaaaaeeeeiiiiooooouuuunc'
  );
$$;

REVOKE ALL ON FUNCTION public._normalize_name(TEXT) FROM PUBLIC, anon, authenticated;

-- Recalcular la clave normalizada de participantes existentes (ahora ignora puntos)
UPDATE public.participants
SET normalized_name = public._normalize_name(child_name)
WHERE normalized_name IS DISTINCT FROM public._normalize_name(child_name);

-- Devuelve el id de la clase del código dado. Si el código no existe, lanza PIN incorrecto.
CREATE OR REPLACE FUNCTION public._class_id_for_pin(p_pin TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  SELECT c.id INTO v_id
  FROM public.classes c
  WHERE c.code = trim(COALESCE(p_pin, ''));

  IF v_id IS NULL THEN
    RAISE EXCEPTION 'PIN incorrecto' USING ERRCODE = 'P0001';
  END IF;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public._class_id_for_pin(TEXT) FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 4. FUNCIONES RPC PÚBLICAS (SECURITY DEFINER)
-- Todas reciben el código de la clase en p_pin y solo actúan sobre los datos de esa clase.
-- ----------------------------------------------------------------------------

-- 4.1 Comprobar el código de la clase (pantalla de bloqueo).
-- Si el código no existe, lanza CLASE_NO_EXISTE para que la app pregunte si quiere crearla.
CREATE OR REPLACE FUNCTION public.verify_class_pin(p_pin TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.classes c WHERE c.code = trim(COALESCE(p_pin, ''))) THEN
    RAISE EXCEPTION 'CLASE_NO_EXISTE' USING ERRCODE = 'P0002';
  END IF;
  RETURN TRUE;
END;
$$;

-- 4.2 Crear una clase nueva con su código secreto (solo si no existe)
CREATE OR REPLACE FUNCTION public.create_class(p_pin TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT := trim(COALESCE(p_pin, ''));
BEGIN
  IF char_length(v_code) < 6 OR char_length(v_code) > 60 THEN
    RAISE EXCEPTION 'El código debe tener entre 6 y 60 caracteres' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.classes (code)
  VALUES (v_code)
  ON CONFLICT (code) DO NOTHING;

  RETURN TRUE;
END;
$$;

-- 4.3 Listar cumpleaños de la clase (activos y pasados)
CREATE OR REPLACE FUNCTION public.get_birthdays(p_pin TEXT)
RETURNS TABLE (
  id UUID,
  child_name TEXT,
  event_date DATE,
  organizer_name TEXT,
  bizum_phone TEXT,
  amount_per_child NUMERIC(6, 2),
  notes TEXT,
  is_active BOOLEAN,
  created_at TIMESTAMPTZ,
  event_id UUID,
  created_by TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  RETURN QUERY
  SELECT
    b.id,
    b.child_name,
    b.event_date,
    b.organizer_name,
    b.bizum_phone,
    b.amount_per_child,
    COALESCE(b.notes, ''),
    (b.event_date >= CURRENT_DATE) AS is_active,
    b.created_at,
    b.event_id,
    b.created_by
  FROM public.birthdays b
  WHERE b.class_id = v_class
  ORDER BY
    (b.event_date >= CURRENT_DATE) DESC,
    CASE WHEN b.event_date >= CURRENT_DATE THEN b.event_date END ASC,
    CASE WHEN b.event_date < CURRENT_DATE THEN b.event_date END DESC;
END;
$$;

-- 4.4 Listar participantes de un cumpleaños (incluye quién marcó el Bizum)
CREATE OR REPLACE FUNCTION public.get_participants(p_pin TEXT, p_birthday_id UUID)
RETURNS TABLE (
  id UUID,
  birthday_id UUID,
  child_name TEXT,
  attends_party BOOLEAN,
  joins_gift BOOLEAN,
  bizum_paid BOOLEAN,
  bizum_marked_by TEXT,
  added_by TEXT,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  RETURN QUERY
  SELECT
    p.id,
    p.birthday_id,
    p.child_name,
    p.attends_party,
    p.joins_gift,
    p.bizum_paid,
    p.bizum_marked_by,
    p.added_by,
    p.updated_at
  FROM public.participants p
  JOIN public.birthdays b ON b.id = p.birthday_id
  WHERE p.birthday_id = p_birthday_id
    AND b.class_id = v_class
  ORDER BY p.normalized_name ASC;
END;
$$;

-- 4.5 Apuntar o actualizar a un peque (deduplicando sin mayúsculas, tildes ni puntos)
-- p_marked_by: nombre de quien marca el Bizum como pagado (se guarda solo al pasar a pagado)
CREATE OR REPLACE FUNCTION public.upsert_participant(
  p_pin TEXT,
  p_birthday_id UUID,
  p_child_name TEXT,
  p_attends_party BOOLEAN,
  p_joins_gift BOOLEAN,
  p_bizum_paid BOOLEAN,
  p_marked_by TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  birthday_id UUID,
  child_name TEXT,
  attends_party BOOLEAN,
  joins_gift BOOLEAN,
  bizum_paid BOOLEAN,
  bizum_marked_by TEXT,
  updated_at TIMESTAMPTZ,
  was_updated BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
  v_clean_name TEXT;
  v_norm_name TEXT;
  v_bizum BOOLEAN;
  v_marker TEXT;
  v_existed BOOLEAN;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  v_clean_name := regexp_replace(trim(COALESCE(p_child_name, '')), '\s+', ' ', 'g');
  IF char_length(v_clean_name) < 2 OR char_length(v_clean_name) > 80 THEN
    RAISE EXCEPTION 'Introduce un nombre válido (entre 2 y 80 caracteres)' USING ERRCODE = 'P0001';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.birthdays b WHERE b.id = p_birthday_id AND b.class_id = v_class) THEN
    RAISE EXCEPTION 'Cumpleaños no encontrado' USING ERRCODE = 'P0001';
  END IF;

  v_norm_name := public._normalize_name(v_clean_name);
  v_bizum := CASE WHEN COALESCE(p_joins_gift, FALSE) THEN COALESCE(p_bizum_paid, FALSE) ELSE FALSE END;
  v_marker := CASE WHEN v_bizum THEN NULLIF(trim(COALESCE(p_marked_by, '')), '') ELSE NULL END;

  SELECT EXISTS (
    SELECT 1 FROM public.participants p
    WHERE p.birthday_id = p_birthday_id AND p.normalized_name = v_norm_name
  ) INTO v_existed;

  RETURN QUERY
  INSERT INTO public.participants AS p (
    birthday_id,
    child_name,
    normalized_name,
    attends_party,
    joins_gift,
    bizum_paid,
    bizum_marked_by,
    updated_at
  )
  VALUES (
    p_birthday_id,
    v_clean_name,
    v_norm_name,
    COALESCE(p_attends_party, FALSE),
    COALESCE(p_joins_gift, FALSE),
    v_bizum,
    v_marker,
    NOW()
  )
  ON CONFLICT ON CONSTRAINT uq_participant_per_birthday
  DO UPDATE SET
    child_name = EXCLUDED.child_name,
    attends_party = EXCLUDED.attends_party,
    joins_gift = EXCLUDED.joins_gift,
    bizum_paid = EXCLUDED.bizum_paid,
    -- Si ya estaba pagado, se conserva quien lo marcó; si pasa a pagado ahora, se guarda quien lo hace
    bizum_marked_by = CASE
      WHEN NOT EXCLUDED.bizum_paid THEN NULL
      WHEN p.bizum_paid THEN p.bizum_marked_by
      ELSE v_marker
    END,
    updated_at = NOW()
  RETURNING
    p.id,
    p.birthday_id,
    p.child_name,
    p.attends_party,
    p.joins_gift,
    p.bizum_paid,
    p.bizum_marked_by,
    p.updated_at,
    v_existed AS was_updated;
END;
$$;

-- 4.6 Botón rápido: marcar o desmarcar Bizum pagado de un participante
-- p_marked_by: nombre de quien lo marca (al desmarcar se borra)
CREATE OR REPLACE FUNCTION public.toggle_bizum(
  p_pin TEXT,
  p_participant_id UUID,
  p_marked_by TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  bizum_paid BOOLEAN,
  bizum_marked_by TEXT,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  RETURN QUERY
  UPDATE public.participants p
  SET
    bizum_paid = CASE WHEN p.joins_gift THEN NOT p.bizum_paid ELSE FALSE END,
    bizum_marked_by = CASE
      WHEN p.joins_gift AND NOT p.bizum_paid THEN NULLIF(trim(COALESCE(p_marked_by, '')), '')
      ELSE NULL
    END,
    updated_at = NOW()
  WHERE p.id = p_participant_id
    AND p.joins_gift = TRUE
    AND EXISTS (SELECT 1 FROM public.birthdays b WHERE b.id = p.birthday_id AND b.class_id = v_class)
  RETURNING p.id, p.bizum_paid, p.bizum_marked_by, p.updated_at;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No se pudo actualizar el estado del Bizum' USING ERRCODE = 'P0001';
  END IF;
END;
$$;

-- 4.7 Crear un nuevo cumpleaños en la clase (cualquier familia con el código de la clase)
CREATE OR REPLACE FUNCTION public.create_birthday(
  p_pin TEXT,
  p_child_name TEXT,
  p_event_date DATE,
  p_organizer_name TEXT,
  p_bizum_phone TEXT,
  p_amount_per_child NUMERIC,
  p_notes TEXT DEFAULT '',
  p_join_birthday_id UUID DEFAULT NULL,
  p_created_by TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  child_name TEXT,
  event_date DATE,
  organizer_name TEXT,
  bizum_phone TEXT,
  amount_per_child NUMERIC(6, 2),
  notes TEXT,
  is_active BOOLEAN,
  created_at TIMESTAMPTZ,
  event_id UUID,
  created_by TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
  v_child TEXT;
  v_org TEXT;
  v_phone TEXT;
  v_notes TEXT;
  v_creator TEXT;
  v_event UUID;
  v_date DATE;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  v_child := regexp_replace(trim(COALESCE(p_child_name, '')), '\s+', ' ', 'g');
  v_org := regexp_replace(trim(COALESCE(p_organizer_name, '')), '\s+', ' ', 'g');
  v_phone := regexp_replace(trim(COALESCE(p_bizum_phone, '')), '\s+', ' ', 'g');
  v_notes := trim(COALESCE(p_notes, ''));
  v_creator := NULLIF(trim(COALESCE(p_created_by, '')), '');

  IF char_length(v_child) < 2 OR char_length(v_child) > 80 THEN
    RAISE EXCEPTION 'Nombre del cumpleañero no válido' USING ERRCODE = 'P0001';
  END IF;

  IF p_join_birthday_id IS NULL THEN
    -- Fiesta propia: nueva fiesta con su propia fecha
    IF p_event_date IS NULL THEN
      RAISE EXCEPTION 'La fecha del cumpleaños es obligatoria' USING ERRCODE = 'P0001';
    END IF;
    v_event := gen_random_uuid();
    v_date := p_event_date;
  ELSE
    -- Fiesta conjunta: se une a la misma fiesta (y fecha) de otro cumpleaños de la misma clase
    SELECT b0.event_id, b0.event_date, COALESCE(v_creator, b0.created_by)
    INTO v_event, v_date, v_creator
    FROM public.birthdays b0
    WHERE b0.id = p_join_birthday_id
      AND b0.class_id = v_class;

    IF v_event IS NULL THEN
      RAISE EXCEPTION 'Fiesta conjunta no encontrada' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  IF char_length(v_org) < 2 OR char_length(v_org) > 80 THEN
    RAISE EXCEPTION 'Nombre del encargado no válido' USING ERRCODE = 'P0001';
  END IF;

  IF char_length(v_phone) < 6 OR char_length(v_phone) > 25 THEN
    RAISE EXCEPTION 'Teléfono de Bizum no válido' USING ERRCODE = 'P0001';
  END IF;

  IF p_amount_per_child IS NULL OR p_amount_per_child < 0 OR p_amount_per_child > 500 THEN
    RAISE EXCEPTION 'Importe por niño no válido' USING ERRCODE = 'P0001';
  END IF;

  RETURN QUERY
  INSERT INTO public.birthdays AS b (
    child_name,
    event_date,
    organizer_name,
    bizum_phone,
    amount_per_child,
    notes,
    event_id,
    created_by,
    class_id
  )
  VALUES (
    v_child,
    v_date,
    v_org,
    v_phone,
    ROUND(p_amount_per_child::NUMERIC, 2),
    LEFT(v_notes, 300),
    v_event,
    v_creator,
    v_class
  )
  RETURNING
    b.id,
    b.child_name,
    b.event_date,
    b.organizer_name,
    b.bizum_phone,
    b.amount_per_child,
    COALESCE(b.notes, ''),
    (b.event_date >= CURRENT_DATE) AS is_active,
    b.created_at,
    b.event_id,
    b.created_by;
END;
$$;

-- 4.8 Resumen de un peque: todos sus cumpleaños de la clase (busca por nombre normalizado)
CREATE OR REPLACE FUNCTION public.get_child_summary(p_pin TEXT, p_child_name TEXT)
RETURNS TABLE (
  participant_id UUID,
  birthday_id UUID,
  birthday_child_name TEXT,
  event_date DATE,
  organizer_name TEXT,
  bizum_phone TEXT,
  amount_per_child NUMERIC(6, 2),
  is_active BOOLEAN,
  attends_party BOOLEAN,
  joins_gift BOOLEAN,
  bizum_paid BOOLEAN,
  bizum_marked_by TEXT,
  child_name TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
  v_norm TEXT;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  v_norm := public._normalize_name(p_child_name);
  IF char_length(v_norm) < 2 THEN
    RAISE EXCEPTION 'Nombre de peque no válido' USING ERRCODE = 'P0001';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    b.id,
    b.child_name,
    b.event_date,
    b.organizer_name,
    b.bizum_phone,
    b.amount_per_child,
    (b.event_date >= CURRENT_DATE),
    p.attends_party,
    p.joins_gift,
    p.bizum_paid,
    p.bizum_marked_by,
    p.child_name
  FROM public.participants p
  JOIN public.birthdays b ON b.id = p.birthday_id
  WHERE p.normalized_name = v_norm
    AND b.class_id = v_class
  ORDER BY
    (p.joins_gift AND NOT p.bizum_paid) DESC,
    b.event_date ASC;
END;
$$;

-- 4.9 Participantes de TODA la fiesta (incluye fiestas conjuntas): una fila por peque y bote
CREATE OR REPLACE FUNCTION public.get_event_participants(p_pin TEXT, p_birthday_id UUID)
RETURNS TABLE (
  id UUID,
  birthday_id UUID,
  child_name TEXT,
  attends_party BOOLEAN,
  joins_gift BOOLEAN,
  bizum_paid BOOLEAN,
  bizum_marked_by TEXT,
  added_by TEXT,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  RETURN QUERY
  SELECT
    p.id,
    p.birthday_id,
    p.child_name,
    p.attends_party,
    p.joins_gift,
    p.bizum_paid,
    p.bizum_marked_by,
    p.added_by,
    p.updated_at
  FROM public.participants p
  JOIN public.birthdays b ON b.id = p.birthday_id
  WHERE b.event_id = (
    SELECT b0.event_id FROM public.birthdays b0
    WHERE b0.id = p_birthday_id AND b0.class_id = v_class
  )
  AND b.class_id = v_class
  ORDER BY p.normalized_name ASC, b.event_date ASC;
END;
$$;

-- 4.10 Apuntar a un peque a una fiesta (conjunta o no).
-- La asistencia a la fiesta es UNA sola para todos los botes de la fiesta.
-- p_gifts: { "<id_bote>": { "joins": true, "paid": false }, ... } (Regalo y Bizum por bote)
CREATE OR REPLACE FUNCTION public.upsert_event_participant(
  p_pin TEXT,
  p_birthday_id UUID,
  p_child_name TEXT,
  p_attends_party BOOLEAN,
  p_gifts JSONB DEFAULT '{}'::jsonb,
  p_marked_by TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  birthday_id UUID,
  child_name TEXT,
  attends_party BOOLEAN,
  joins_gift BOOLEAN,
  bizum_paid BOOLEAN,
  bizum_marked_by TEXT,
  updated_at TIMESTAMPTZ,
  was_updated BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
  v_clean TEXT;
  v_norm TEXT;
  v_event UUID;
  v_existed BOOLEAN;
  v_attends BOOLEAN;
  v_joins BOOLEAN;
  v_paid BOOLEAN;
  v_marker TEXT;
  r RECORD;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  v_clean := regexp_replace(trim(COALESCE(p_child_name, '')), '\s+', ' ', 'g');
  IF char_length(v_clean) < 2 OR char_length(v_clean) > 80 THEN
    RAISE EXCEPTION 'Introduce un nombre válido (entre 2 y 80 caracteres)' USING ERRCODE = 'P0001';
  END IF;

  SELECT b0.event_id INTO v_event
  FROM public.birthdays b0
  WHERE b0.id = p_birthday_id AND b0.class_id = v_class;

  IF v_event IS NULL THEN
    RAISE EXCEPTION 'Cumpleaños no encontrado' USING ERRCODE = 'P0001';
  END IF;

  v_norm := public._normalize_name(v_clean);
  v_attends := COALESCE(p_attends_party, FALSE);

  SELECT EXISTS (
    SELECT 1
    FROM public.participants p0
    JOIN public.birthdays b1 ON b1.id = p0.birthday_id
    WHERE b1.event_id = v_event AND p0.normalized_name = v_norm
  ) INTO v_existed;

  FOR r IN
    SELECT b2.id AS bid FROM public.birthdays b2 WHERE b2.event_id = v_event AND b2.class_id = v_class
  LOOP
    v_joins := COALESCE((((p_gifts -> r.bid::text) ->> 'joins'))::boolean, FALSE);
    v_paid := v_joins AND COALESCE((((p_gifts -> r.bid::text) ->> 'paid'))::boolean, FALSE);
    v_marker := CASE WHEN v_paid THEN NULLIF(trim(COALESCE(p_marked_by, '')), '') ELSE NULL END;

    INSERT INTO public.participants AS p (
      birthday_id,
      child_name,
      normalized_name,
      attends_party,
      joins_gift,
      bizum_paid,
      bizum_marked_by,
      added_by,
      updated_at
    )
    VALUES (
      r.bid,
      v_clean,
      v_norm,
      v_attends,
      v_joins,
      v_paid,
      v_marker,
      NULLIF(trim(COALESCE(p_marked_by, '')), ''),
      NOW()
    )
    ON CONFLICT ON CONSTRAINT uq_participant_per_birthday
    DO UPDATE SET
      child_name = EXCLUDED.child_name,
      attends_party = EXCLUDED.attends_party,
      joins_gift = EXCLUDED.joins_gift,
      bizum_paid = EXCLUDED.bizum_paid,
      bizum_marked_by = CASE
        WHEN NOT EXCLUDED.bizum_paid THEN NULL
        WHEN p.bizum_paid THEN p.bizum_marked_by
        ELSE v_marker
      END,
      updated_at = NOW();
  END LOOP;

  RETURN QUERY
  SELECT
    p.id,
    p.birthday_id,
    p.child_name,
    p.attends_party,
    p.joins_gift,
    p.bizum_paid,
    p.bizum_marked_by,
    p.updated_at,
    v_existed
  FROM public.participants p
  WHERE p.birthday_id = p_birthday_id
    AND p.normalized_name = v_norm;
END;
$$;

-- 4.11 Editar un cumpleaños.
-- Nombre, encargado, teléfono e importe son de cada bote.
-- La fecha y las notas son de toda la fiesta: se aplican a todos los botes del mismo evento.
CREATE OR REPLACE FUNCTION public.update_birthday(
  p_pin TEXT,
  p_birthday_id UUID,
  p_child_name TEXT,
  p_event_date DATE,
  p_organizer_name TEXT,
  p_bizum_phone TEXT,
  p_amount_per_child NUMERIC,
  p_notes TEXT DEFAULT '',
  p_actor TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  child_name TEXT,
  event_date DATE,
  organizer_name TEXT,
  bizum_phone TEXT,
  amount_per_child NUMERIC(6, 2),
  notes TEXT,
  is_active BOOLEAN,
  created_at TIMESTAMPTZ,
  event_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
  v_child TEXT;
  v_org TEXT;
  v_phone TEXT;
  v_notes TEXT;
  v_event UUID;
  v_creator TEXT;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  v_child := regexp_replace(trim(COALESCE(p_child_name, '')), '\s+', ' ', 'g');
  v_org := regexp_replace(trim(COALESCE(p_organizer_name, '')), '\s+', ' ', 'g');
  v_phone := regexp_replace(trim(COALESCE(p_bizum_phone, '')), '\s+', ' ', 'g');
  v_notes := trim(COALESCE(p_notes, ''));

  IF char_length(v_child) < 2 OR char_length(v_child) > 80 THEN
    RAISE EXCEPTION 'Nombre del cumpleañero no válido' USING ERRCODE = 'P0001';
  END IF;

  IF char_length(v_org) < 2 OR char_length(v_org) > 80 THEN
    RAISE EXCEPTION 'Nombre del encargado no válido' USING ERRCODE = 'P0001';
  END IF;

  IF char_length(v_phone) < 6 OR char_length(v_phone) > 25 THEN
    RAISE EXCEPTION 'Teléfono de Bizum no válido' USING ERRCODE = 'P0001';
  END IF;

  IF p_amount_per_child IS NULL OR p_amount_per_child < 0 OR p_amount_per_child > 500 THEN
    RAISE EXCEPTION 'Importe por niño no válido' USING ERRCODE = 'P0001';
  END IF;

  IF p_event_date IS NULL THEN
    RAISE EXCEPTION 'La fecha del cumpleaños es obligatoria' USING ERRCODE = 'P0001';
  END IF;

  SELECT b0.event_id INTO v_event
  FROM public.birthdays b0
  WHERE b0.id = p_birthday_id AND b0.class_id = v_class;

  IF v_event IS NULL THEN
    RAISE EXCEPTION 'Cumpleaños no encontrado' USING ERRCODE = 'P0001';
  END IF;

  -- Solo quien creó la fiesta (su primer cumpleañero) puede editarla
  SELECT b1.created_by INTO v_creator FROM public.birthdays b1
  WHERE b1.event_id = v_event AND b1.class_id = v_class
  ORDER BY b1.created_at ASC, b1.id ASC
  LIMIT 1;

  IF v_creator IS NULL
     OR public._normalize_name(v_creator) <> public._normalize_name(COALESCE(p_actor, '')) THEN
    RAISE EXCEPTION 'Solo puede editar la fiesta quien la creó' USING ERRCODE = 'P0001';
  END IF;

  -- Fecha y notas: para toda la fiesta
  UPDATE public.birthdays b
  SET event_date = p_event_date,
      notes = LEFT(v_notes, 300)
  WHERE b.event_id = v_event AND b.class_id = v_class;

  -- Datos propios de este cumpleañero
  UPDATE public.birthdays b
  SET child_name = v_child,
      organizer_name = v_org,
      bizum_phone = v_phone,
      amount_per_child = ROUND(p_amount_per_child::NUMERIC, 2)
  WHERE b.id = p_birthday_id AND b.class_id = v_class;

  RETURN QUERY
  SELECT
    b.id,
    b.child_name,
    b.event_date,
    b.organizer_name,
    b.bizum_phone,
    b.amount_per_child,
    COALESCE(b.notes, ''),
    (b.event_date >= CURRENT_DATE) AS is_active,
    b.created_at,
    b.event_id
  FROM public.birthdays b
  WHERE b.id = p_birthday_id;
END;
$$;

-- 4.12 Borrar un cumpleaños.
-- Por defecto borra solo ese bote (cumpleañero). Con p_whole_event = TRUE borra toda la fiesta conjunta.
-- Los participantes de esos botes se borran en cascada.
CREATE OR REPLACE FUNCTION public.delete_birthday(
  p_pin TEXT,
  p_birthday_id UUID,
  p_whole_event BOOLEAN DEFAULT FALSE,
  p_actor TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
  v_event UUID;
  v_creator TEXT;
  v_count INTEGER;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  SELECT b0.event_id, b0.created_by INTO v_event, v_creator
  FROM public.birthdays b0
  WHERE b0.id = p_birthday_id AND b0.class_id = v_class;

  IF v_event IS NULL THEN
    RAISE EXCEPTION 'Cumpleaños no encontrado' USING ERRCODE = 'P0001';
  END IF;

  IF COALESCE(p_whole_event, FALSE) THEN
    -- Borrar la fiesta entera: solo quien la creó (su primer cumpleañero)
    SELECT b1.created_by INTO v_creator FROM public.birthdays b1
    WHERE b1.event_id = v_event AND b1.class_id = v_class
    ORDER BY b1.created_at ASC, b1.id ASC
    LIMIT 1;

    IF v_creator IS NULL
       OR public._normalize_name(v_creator) <> public._normalize_name(COALESCE(p_actor, '')) THEN
      RAISE EXCEPTION 'Solo puede borrar la fiesta entera quien la creó' USING ERRCODE = 'P0001';
    END IF;

    DELETE FROM public.birthdays b WHERE b.event_id = v_event AND b.class_id = v_class;
  ELSE
    -- Quitar solo un cumpleañero: quien lo añadió
    IF v_creator IS NULL
       OR public._normalize_name(v_creator) <> public._normalize_name(COALESCE(p_actor, '')) THEN
      RAISE EXCEPTION 'Solo puede quitarlo quien lo añadió' USING ERRCODE = 'P0001';
    END IF;

    DELETE FROM public.birthdays b WHERE b.id = p_birthday_id AND b.class_id = v_class;
  END IF;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- 4.13 Quitar a un peque de la lista (solo quien lo añadió).
-- En una fiesta conjunta se quita de todos los botes de la fiesta (la asistencia es única).
CREATE OR REPLACE FUNCTION public.delete_participant(
  p_pin TEXT,
  p_participant_id UUID,
  p_actor TEXT DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class UUID;
  v_event UUID;
  v_norm TEXT;
  v_added_by TEXT;
  v_count INTEGER;
BEGIN
  v_class := public._class_id_for_pin(p_pin);

  SELECT b1.event_id, p1.normalized_name, p1.added_by INTO v_event, v_norm, v_added_by
  FROM public.participants p1
  JOIN public.birthdays b1 ON b1.id = p1.birthday_id
  WHERE p1.id = p_participant_id AND b1.class_id = v_class;

  IF v_norm IS NULL THEN
    RAISE EXCEPTION 'Participante no encontrado' USING ERRCODE = 'P0001';
  END IF;

  IF v_added_by IS NULL
     OR public._normalize_name(v_added_by) <> public._normalize_name(COALESCE(p_actor, '')) THEN
    RAISE EXCEPTION 'Solo puede quitarlo quien lo añadió' USING ERRCODE = 'P0001';
  END IF;

  DELETE FROM public.participants p2
  USING public.birthdays b2
  WHERE p2.birthday_id = b2.id
    AND b2.event_id = v_event
    AND b2.class_id = v_class
    AND p2.normalized_name = v_norm;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- ----------------------------------------------------------------------------
-- 5. PERMISOS DE EJECUCIÓN DE LAS FUNCIONES RPC
-- ----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.verify_class_pin(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_class(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_birthdays(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_participants(TEXT, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.upsert_participant(TEXT, UUID, TEXT, BOOLEAN, BOOLEAN, BOOLEAN, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.toggle_bizum(TEXT, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_birthday(TEXT, TEXT, DATE, TEXT, TEXT, NUMERIC, TEXT, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_child_summary(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_event_participants(TEXT, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.upsert_event_participant(TEXT, UUID, TEXT, BOOLEAN, JSONB, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.update_birthday(TEXT, UUID, TEXT, DATE, TEXT, TEXT, NUMERIC, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.delete_birthday(TEXT, UUID, BOOLEAN, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.delete_participant(TEXT, UUID, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.verify_class_pin(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_class(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_birthdays(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_participants(TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_participant(TEXT, UUID, TEXT, BOOLEAN, BOOLEAN, BOOLEAN, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.toggle_bizum(TEXT, UUID, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_birthday(TEXT, TEXT, DATE, TEXT, TEXT, NUMERIC, TEXT, UUID, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_child_summary(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_event_participants(TEXT, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_event_participant(TEXT, UUID, TEXT, BOOLEAN, JSONB, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_birthday(TEXT, UUID, TEXT, DATE, TEXT, TEXT, NUMERIC, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_birthday(TEXT, UUID, BOOLEAN, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_participant(TEXT, UUID, TEXT) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6. LIMPIEZA DE FUNCIONES ANTIGUAS
-- ----------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public._assert_class_pin(TEXT);
DROP FUNCTION IF EXISTS public._assert_admin_pin(TEXT);
