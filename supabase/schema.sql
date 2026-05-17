-- ══════════════════════════════════════════════════════════════════════════════
-- SCHÉMA — Application Réservation de Salles
-- À exécuter dans : Supabase Dashboard → SQL Editor → New query
-- ══════════════════════════════════════════════════════════════════════════════

-- ─── 1. Types énumérés ────────────────────────────────────────────────────────
CREATE TYPE org_status     AS ENUM ('pending', 'active', 'suspended');
CREATE TYPE org_type       AS ENUM ('mosque', 'association', 'school', 'center', 'other');
CREATE TYPE booking_status AS ENUM ('pending', 'inProgress', 'validated', 'refused');
CREATE TYPE member_role    AS ENUM ('admin', 'member');

-- ─── 2. Profils (extension de auth.users) ────────────────────────────────────
CREATE TABLE profiles (
  id            UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT,
  phone         TEXT,
  push_token    TEXT,
  language      TEXT        NOT NULL DEFAULT 'fr',
  is_superadmin BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger : crée automatiquement le profil à l'inscription
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── 3. Institutions ──────────────────────────────────────────────────────────
CREATE TABLE institutions (
  id                    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  type                  org_type    NOT NULL,
  name                  TEXT        NOT NULL,
  description           TEXT,
  address               TEXT        NOT NULL,
  address_lat           DECIMAL,
  address_lon           DECIMAL,
  phone                 TEXT,
  email                 TEXT,
  logo_url              TEXT,
  default_language      TEXT        NOT NULL DEFAULT 'fr',
  reminder_hours_before INTEGER[]   NOT NULL DEFAULT '{24,2}',
  status                org_status  NOT NULL DEFAULT 'pending',
  invite_code           TEXT        UNIQUE,
  created_by            UUID        REFERENCES profiles(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_address UNIQUE (address)
);

-- Génère un code aléatoire sans ambiguïté (pas 0/O, 1/I)
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
  chars  TEXT    := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT    := '';
  i      INTEGER;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::INT, 1);
  END LOOP;
  RETURN result;
END;
$$;

-- Trigger : attribue un code d'invitation unique à la création
CREATE OR REPLACE FUNCTION set_invite_code()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.invite_code IS NULL THEN
    LOOP
      NEW.invite_code := generate_invite_code();
      EXIT WHEN NOT EXISTS (SELECT 1 FROM institutions WHERE invite_code = NEW.invite_code);
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER before_institution_insert
  BEFORE INSERT ON institutions
  FOR EACH ROW EXECUTE FUNCTION set_invite_code();

-- ─── 4. Membres d'une institution ─────────────────────────────────────────────
CREATE TABLE org_members (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID        NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  user_id        UUID        NOT NULL REFERENCES profiles(id)     ON DELETE CASCADE,
  role           member_role NOT NULL DEFAULT 'member',
  joined_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, user_id)
);

-- ─── 5. Salles ────────────────────────────────────────────────────────────────
CREATE TABLE rooms (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID        NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  name           TEXT        NOT NULL,
  description    TEXT,
  capacity       INTEGER     NOT NULL DEFAULT 30,
  floor          INTEGER     NOT NULL DEFAULT 0,
  is_open        BOOLEAN     NOT NULL DEFAULT TRUE,
  equipment      TEXT[]      NOT NULL DEFAULT '{}',
  color          TEXT        NOT NULL DEFAULT '#1D9E75',
  map_x          INTEGER     DEFAULT 20,
  map_y          INTEGER     DEFAULT 20,
  map_w          INTEGER     DEFAULT 100,
  map_h          INTEGER     DEFAULT 70,
  photo_url      TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 6. Réservations ──────────────────────────────────────────────────────────
CREATE TABLE bookings (
  id             UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID           NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  room_id        UUID           NOT NULL REFERENCES rooms(id)        ON DELETE CASCADE,
  requested_by   UUID           REFERENCES profiles(id),
  validated_by   UUID           REFERENCES profiles(id),
  date           DATE           NOT NULL,
  start_time     TIME           NOT NULL,
  end_time       TIME           NOT NULL,
  purpose        TEXT           NOT NULL,
  association    TEXT           NOT NULL,
  contact_name   TEXT           NOT NULL,
  contact_phone  TEXT,
  contact_email  TEXT,
  notes          TEXT,
  status         booking_status NOT NULL DEFAULT 'pending',
  refuse_reason  TEXT,
  reminder_sent  BOOLEAN        NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  CONSTRAINT end_after_start CHECK (end_time > start_time)
);

-- Trigger : vérifie les conflits de créneaux avant insertion/mise à jour
CREATE OR REPLACE FUNCTION check_booking_conflict()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM bookings
    WHERE room_id   = NEW.room_id
      AND date      = NEW.date
      AND id       != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::UUID)
      AND status   != 'refused'
      AND start_time < NEW.end_time
      AND end_time   > NEW.start_time
  ) THEN
    RAISE EXCEPTION 'conflict';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER check_booking_conflict_trigger
  BEFORE INSERT OR UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION check_booking_conflict();

-- ─── 7. Trigger updated_at ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER touch_institutions_updated_at BEFORE UPDATE ON institutions FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER touch_rooms_updated_at        BEFORE UPDATE ON rooms        FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER touch_bookings_updated_at     BEFORE UPDATE ON bookings     FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER touch_profiles_updated_at     BEFORE UPDATE ON profiles     FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

-- ══════════════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ══════════════════════════════════════════════════════════════════════════════

ALTER TABLE profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_members  ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms        ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings     ENABLE ROW LEVEL SECURITY;

-- ── Fonctions helpers RLS ────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION is_superadmin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT COALESCE((SELECT is_superadmin FROM profiles WHERE id = auth.uid()), FALSE);
$$;

CREATE OR REPLACE FUNCTION is_org_admin(p_institution_id UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM org_members
    WHERE institution_id = p_institution_id
      AND user_id = auth.uid()
      AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION is_org_member(p_institution_id UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM org_members
    WHERE institution_id = p_institution_id
      AND user_id = auth.uid()
  );
$$;

-- ── Policies : profiles ───────────────────────────────────────────────────────
CREATE POLICY "profiles: voir le sien"       ON profiles FOR SELECT USING (id = auth.uid() OR is_superadmin());
CREATE POLICY "profiles: modifier le sien"   ON profiles FOR UPDATE USING (id = auth.uid());

-- ── Policies : institutions ───────────────────────────────────────────────────
-- Tout utilisateur authentifié voit les institutions actives
-- L'admin voit son institution même en pending
-- Le superadmin voit tout
CREATE POLICY "institutions: select" ON institutions FOR SELECT USING (
  status = 'active'
  OR is_superadmin()
  OR is_org_admin(id)
  OR created_by = auth.uid()
);

CREATE POLICY "institutions: insert auth" ON institutions
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "institutions: update admin" ON institutions
  FOR UPDATE USING (is_org_admin(id) OR is_superadmin());

CREATE POLICY "institutions: delete superadmin" ON institutions
  FOR DELETE USING (is_superadmin());

-- ── Policies : org_members ────────────────────────────────────────────────────
CREATE POLICY "org_members: select" ON org_members FOR SELECT USING (
  user_id = auth.uid() OR is_org_admin(institution_id) OR is_superadmin()
);

-- L'utilisateur ne peut s'ajouter que lui-même
CREATE POLICY "org_members: insert" ON org_members
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

CREATE POLICY "org_members: delete" ON org_members
  FOR DELETE USING (user_id = auth.uid() OR is_org_admin(institution_id) OR is_superadmin());

-- ── Policies : rooms ─────────────────────────────────────────────────────────
-- Membre : voit uniquement les salles ouvertes de l'institution active
-- Admin  : voit toutes ses salles
CREATE POLICY "rooms: select" ON rooms FOR SELECT USING (
  (is_org_member(institution_id)
    AND is_open = TRUE
    AND EXISTS (SELECT 1 FROM institutions WHERE id = institution_id AND status = 'active'))
  OR is_org_admin(institution_id)
  OR is_superadmin()
);

CREATE POLICY "rooms: insert admin" ON rooms FOR INSERT WITH CHECK (is_org_admin(institution_id));
CREATE POLICY "rooms: update admin" ON rooms FOR UPDATE USING  (is_org_admin(institution_id));
CREATE POLICY "rooms: delete admin" ON rooms FOR DELETE USING  (is_org_admin(institution_id));

-- ── Policies : bookings ───────────────────────────────────────────────────────
-- Utilisateur : voit uniquement ses propres réservations
-- Admin : voit toutes les réservations de son institution
CREATE POLICY "bookings: select" ON bookings FOR SELECT USING (
  requested_by = auth.uid() OR is_org_admin(institution_id) OR is_superadmin()
);

-- Seul un membre peut créer une réservation (institution active)
CREATE POLICY "bookings: insert member" ON bookings FOR INSERT WITH CHECK (
  is_org_member(institution_id)
  AND EXISTS (SELECT 1 FROM institutions WHERE id = institution_id AND status = 'active')
  AND requested_by = auth.uid()
);

-- Seul l'admin peut changer le statut
CREATE POLICY "bookings: update admin" ON bookings
  FOR UPDATE USING (is_org_admin(institution_id) OR is_superadmin());

-- ══════════════════════════════════════════════════════════════════════════════
-- FONCTIONS RPC (appelées depuis l'app)
-- ══════════════════════════════════════════════════════════════════════════════

-- Rejoindre une institution via son code d'invitation
CREATE OR REPLACE FUNCTION join_by_invite_code(p_code TEXT)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_inst institutions%ROWTYPE;
BEGIN
  SELECT * INTO v_inst
  FROM institutions
  WHERE invite_code = UPPER(TRIM(p_code)) AND status = 'active';

  IF NOT FOUND THEN
    RETURN json_build_object('error', 'invalid_code');
  END IF;

  IF EXISTS (SELECT 1 FROM org_members WHERE institution_id = v_inst.id AND user_id = auth.uid()) THEN
    RETURN json_build_object('error', 'already_member', 'institution_id', v_inst.id);
  END IF;

  INSERT INTO org_members (institution_id, user_id, role)
  VALUES (v_inst.id, auth.uid(), 'member');

  RETURN json_build_object('ok', TRUE, 'institution_id', v_inst.id, 'institution_name', v_inst.name);
END;
$$;

-- Régénérer le code d'invitation (admin seulement)
CREATE OR REPLACE FUNCTION regenerate_invite_code(p_institution_id UUID)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_code TEXT;
BEGIN
  IF NOT is_org_admin(p_institution_id) THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  LOOP
    v_code := generate_invite_code();
    EXIT WHEN NOT EXISTS (SELECT 1 FROM institutions WHERE invite_code = v_code);
  END LOOP;

  UPDATE institutions SET invite_code = v_code, updated_at = NOW()
  WHERE id = p_institution_id;

  RETURN v_code;
END;
$$;

-- Changer le statut d'une réservation (admin seulement)
CREATE OR REPLACE FUNCTION set_booking_status(
  p_booking_id    UUID,
  p_status        booking_status,
  p_refuse_reason TEXT DEFAULT NULL
)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE bookings
  SET status        = p_status,
      refuse_reason = p_refuse_reason,
      validated_by  = auth.uid(),
      updated_at    = NOW()
  WHERE id = p_booking_id
    AND is_org_admin(institution_id);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;
END;
$$;

-- Superadmin : approuver une institution
CREATE OR REPLACE FUNCTION approve_institution(p_institution_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NOT is_superadmin() THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  UPDATE institutions
  SET status = 'active', updated_at = NOW()
  WHERE id = p_institution_id;

  -- Le créateur devient automatiquement admin
  INSERT INTO org_members (institution_id, user_id, role)
  SELECT p_institution_id, created_by, 'admin'
  FROM institutions WHERE id = p_institution_id AND created_by IS NOT NULL
  ON CONFLICT (institution_id, user_id) DO UPDATE SET role = 'admin';
END;
$$;

-- Superadmin : rejeter une institution
CREATE OR REPLACE FUNCTION reject_institution(p_institution_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NOT is_superadmin() THEN
    RAISE EXCEPTION 'unauthorized';
  END IF;

  UPDATE institutions
  SET status = 'suspended', updated_at = NOW()
  WHERE id = p_institution_id;
END;
$$;

-- ══════════════════════════════════════════════════════════════════════════════
-- INDEXES (performance)
-- ══════════════════════════════════════════════════════════════════════════════
CREATE INDEX idx_rooms_institution        ON rooms(institution_id);
CREATE INDEX idx_bookings_institution     ON bookings(institution_id);
CREATE INDEX idx_bookings_room_date       ON bookings(room_id, date);
CREATE INDEX idx_bookings_requested_by   ON bookings(requested_by);
CREATE INDEX idx_org_members_user        ON org_members(user_id);
CREATE INDEX idx_org_members_institution ON org_members(institution_id);
CREATE INDEX idx_institutions_status     ON institutions(status);
