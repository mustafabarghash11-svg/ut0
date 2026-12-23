-- ============= ENUMS =============
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TYPE public.tournament_status AS ENUM ('upcoming', 'open', 'in_progress', 'completed', 'cancelled');
CREATE TYPE public.shop_order_status AS ENUM ('pending', 'fulfilled', 'cancelled');

-- ============= UPDATED_AT TRIGGER FUNCTION =============
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============= PROFILES =============
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  discord_username TEXT,
  favorite_game TEXT,
  bio TEXT,
  points INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
GRANT SELECT ON public.profiles TO anon;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND points = 0 AND xp = 0 AND level = 1);


CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============= USER ROLES =============
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id OR (select public.has_role(auth.uid(), 'admin')) OR (select public.has_role(auth.uid(), 'moderator')));

CREATE POLICY "User roles are viewable by everyone"
  ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR (select public.has_role(auth.uid(), 'admin')) OR (select public.has_role(auth.uid(), 'moderator')));
CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============= AUTO-CREATE PROFILE ON SIGNUP =============
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, discord_username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'discord_username'
  );
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============= TOURNAMENTS =============
CREATE TABLE public.tournaments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  game TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  start_date TIMESTAMPTZ NOT NULL,
  max_participants INTEGER NOT NULL DEFAULT 16,
  prize TEXT,
  status tournament_status NOT NULL DEFAULT 'upcoming',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournaments TO authenticated;
GRANT ALL ON public.tournaments TO service_role;
GRANT SELECT ON public.tournaments TO anon;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tournaments viewable by everyone"
  ON public.tournaments FOR SELECT USING (true);
CREATE POLICY "Admins/mods can manage tournaments"
  ON public.tournaments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE TRIGGER update_tournaments_updated_at
  BEFORE UPDATE ON public.tournaments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============= TOURNAMENT REGISTRATIONS =============
CREATE TABLE public.tournament_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  in_game_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tournament_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournament_registrations TO authenticated;
GRANT ALL ON public.tournament_registrations TO service_role;
ALTER TABLE public.tournament_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Registrations viewable by everyone"
  ON public.tournament_registrations FOR SELECT USING (true);
CREATE POLICY "Users can register themselves"
  ON public.tournament_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can cancel own registration"
  ON public.tournament_registrations FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Admins/mods can manage registrations"
  ON public.tournament_registrations FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

-- ============= SHOP ITEMS =============
CREATE TABLE public.shop_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  price_points INTEGER NOT NULL CHECK (price_points >= 0),
  stock INTEGER NOT NULL DEFAULT -1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shop_items TO authenticated;
GRANT ALL ON public.shop_items TO service_role;
GRANT SELECT ON public.shop_items TO anon;
ALTER TABLE public.shop_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active items viewable by everyone"
  ON public.shop_items FOR SELECT USING (true);
CREATE POLICY "Admins/mods manage items"
  ON public.shop_items FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE TRIGGER update_shop_items_updated_at
  BEFORE UPDATE ON public.shop_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============= SHOP ORDERS =============
CREATE TABLE public.shop_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.shop_items(id) ON DELETE RESTRICT,
  points_spent INTEGER NOT NULL,
  status shop_order_status NOT NULL DEFAULT 'pending',
  user_notes TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shop_orders TO authenticated;
GRANT ALL ON public.shop_orders TO service_role;
ALTER TABLE public.shop_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own orders"
  ON public.shop_orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins/mods see all orders"
  ON public.shop_orders FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE POLICY "Admins/mods update orders"
  ON public.shop_orders FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE TRIGGER update_shop_orders_updated_at
  BEFORE UPDATE ON public.shop_orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============= REDEEM POINTS RPC =============
CREATE OR REPLACE FUNCTION public.redeem_shop_item(_item_id UUID, _user_notes TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_price INTEGER;
  v_stock INTEGER;
  v_active BOOLEAN;
  v_balance INTEGER;
  v_order_id UUID;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Must be logged in'; END IF;

  SELECT price_points, stock, is_active INTO v_price, v_stock, v_active
    FROM public.shop_items WHERE id = _item_id FOR UPDATE;

  IF NOT FOUND OR NOT v_active THEN RAISE EXCEPTION 'Item not available'; END IF;
  IF v_stock = 0 THEN RAISE EXCEPTION 'Out of stock'; END IF;

  SELECT points INTO v_balance FROM public.profiles WHERE user_id = v_user_id FOR UPDATE;
  IF v_balance IS NULL THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF v_balance < v_price THEN RAISE EXCEPTION 'Not enough points'; END IF;

  UPDATE public.profiles SET points = points - v_price WHERE user_id = v_user_id;

  IF v_stock > 0 THEN UPDATE public.shop_items SET stock = stock - 1 WHERE id = _item_id; END IF;

  INSERT INTO public.shop_orders (user_id, item_id, points_spent, user_notes)
    VALUES (v_user_id, _item_id, v_price, _user_notes)
    RETURNING id INTO v_order_id;

  RETURN v_order_id;
END;
$$;

-- ============= AWARD XP ON REGISTRATION =============
CREATE OR REPLACE FUNCTION public.award_xp_on_registration()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_new_xp INTEGER;
  v_new_level INTEGER;
BEGIN
  UPDATE public.profiles SET xp = xp + 50, points = points + 10
    WHERE user_id = NEW.user_id RETURNING xp INTO v_new_xp;
  v_new_level := GREATEST(1, (v_new_xp / 100) + 1);
  UPDATE public.profiles SET level = v_new_level WHERE user_id = NEW.user_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER award_xp_after_registration
  AFTER INSERT ON public.tournament_registrations
  FOR EACH ROW EXECUTE FUNCTION public.award_xp_on_registration();

-- ============= VISITOR COUNTER =============
CREATE TABLE public.visitor_counter (
  id INT PRIMARY KEY DEFAULT 1,
  count BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT single_row CHECK (id = 1)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.visitor_counter TO authenticated;
GRANT ALL ON public.visitor_counter TO service_role;
GRANT SELECT ON public.visitor_counter TO anon;
INSERT INTO public.visitor_counter (id, count) VALUES (1, 0);
ALTER TABLE public.visitor_counter ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read counter" ON public.visitor_counter FOR SELECT USING (true);


CREATE OR REPLACE FUNCTION public.increment_visitor_count()
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE new_count BIGINT;
BEGIN
  UPDATE public.visitor_counter SET count = count + 1, updated_at = now()
    WHERE id = 1 RETURNING count INTO new_count;
  RETURN new_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_visitor_count() TO anon, authenticated;

-- ============= SITE DATA (shared content from /devk panel) =============
CREATE TABLE public.site_data (
  id TEXT PRIMARY KEY DEFAULT 'main',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_data TO authenticated;
GRANT ALL ON public.site_data TO service_role;
GRANT SELECT ON public.site_data TO anon;
INSERT INTO public.site_data (id, data) VALUES ('main', '{}'::jsonb);
ALTER TABLE public.site_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "site_data readable by everyone"
  ON public.site_data FOR SELECT USING (true);
CREATE POLICY "site_data admin/mod insert"
  ON public.site_data FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));
CREATE POLICY "site_data admin/mod update"
  ON public.site_data FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'moderator'));

CREATE TRIGGER update_site_data_updated_at
  BEFORE UPDATE ON public.site_data
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Realtime for site_data
ALTER TABLE public.site_data REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.site_data;

-- 1) Status enum for registration approval
DO $$ BEGIN
  CREATE TYPE public.registration_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2) Add new fields to tournament_registrations
ALTER TABLE public.tournament_registrations
  ADD COLUMN IF NOT EXISTS real_name text,
  ADD COLUMN IF NOT EXISTS age integer,
  ADD COLUMN IF NOT EXISTS discord_username text,
  ADD COLUMN IF NOT EXISTS status public.registration_status NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS admin_notes text,
  ADD COLUMN IF NOT EXISTS team_id uuid;

-- 3) Restrict users to only see their own registrations (was viewable by everyone)
DROP POLICY IF EXISTS "Registrations viewable by everyone" ON public.tournament_registrations;

CREATE POLICY "Users see own registrations"
  ON public.tournament_registrations FOR SELECT
  USING (auth.uid() = user_id);

-- (Admins/mods ALL policy already exists and covers their visibility.)

-- 4) Teams table
CREATE TABLE IF NOT EXISTS public.tournament_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  name text NOT NULL,
  captain_user_id uuid,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournament_teams TO authenticated;
GRANT ALL ON public.tournament_teams TO service_role;
GRANT SELECT ON public.tournament_teams TO anon;

ALTER TABLE public.tournament_teams ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Teams viewable by everyone" ON public.tournament_teams;
CREATE POLICY "Teams viewable by everyone"
  ON public.tournament_teams FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins/mods manage teams" ON public.tournament_teams;
CREATE POLICY "Admins/mods manage teams"
  ON public.tournament_teams FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'moderator'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'moderator'::app_role));

-- 5) Trigger to update teams' updated_at
DROP TRIGGER IF EXISTS update_tournament_teams_updated_at ON public.tournament_teams;
CREATE TRIGGER update_tournament_teams_updated_at
  BEFORE UPDATE ON public.tournament_teams
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 6) FK from registrations to teams (after team table exists)
DO $$ BEGIN
  ALTER TABLE public.tournament_registrations
    ADD CONSTRAINT tournament_registrations_team_id_fkey
    FOREIGN KEY (team_id) REFERENCES public.tournament_teams(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1) match status enum
DO $$ BEGIN
  CREATE TYPE public.match_status AS ENUM ('scheduled', 'live', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2) matches table
CREATE TABLE IF NOT EXISTS public.tournament_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  round text,
  match_order integer DEFAULT 0,
  scheduled_at timestamptz,

  side_a_team_id uuid REFERENCES public.tournament_teams(id) ON DELETE SET NULL,
  side_b_team_id uuid REFERENCES public.tournament_teams(id) ON DELETE SET NULL,
  side_a_user_id uuid,
  side_b_user_id uuid,

  score_a integer,
  score_b integer,

  status public.match_status NOT NULL DEFAULT 'scheduled',
  winner_side text,
  notes text,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournament_matches TO authenticated;
GRANT ALL ON public.tournament_matches TO service_role;
GRANT SELECT ON public.tournament_matches TO anon;

CREATE INDEX IF NOT EXISTS idx_matches_tournament ON public.tournament_matches(tournament_id);
CREATE INDEX IF NOT EXISTS idx_matches_team_a ON public.tournament_matches(side_a_team_id);
CREATE INDEX IF NOT EXISTS idx_matches_team_b ON public.tournament_matches(side_b_team_id);
CREATE INDEX IF NOT EXISTS idx_matches_user_a ON public.tournament_matches(side_a_user_id);
CREATE INDEX IF NOT EXISTS idx_matches_user_b ON public.tournament_matches(side_b_user_id);

ALTER TABLE public.tournament_matches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Matches viewable by everyone" ON public.tournament_matches;
CREATE POLICY "Matches viewable by everyone"
  ON public.tournament_matches FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins/mods manage matches" ON public.tournament_matches;
CREATE POLICY "Admins/mods manage matches"
  ON public.tournament_matches FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'moderator'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'moderator'::app_role));

DROP TRIGGER IF EXISTS update_tournament_matches_updated_at ON public.tournament_matches;
CREATE TRIGGER update_tournament_matches_updated_at
  BEFORE UPDATE ON public.tournament_matches
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3) match_participants
CREATE TABLE IF NOT EXISTS public.match_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.tournament_matches(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  team_id uuid REFERENCES public.tournament_teams(id) ON DELETE SET NULL,
  side text NOT NULL CHECK (side IN ('a','b')),
  is_mvp boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (match_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.match_participants TO authenticated;
GRANT ALL ON public.match_participants TO service_role;
GRANT SELECT ON public.match_participants TO anon;

CREATE INDEX IF NOT EXISTS idx_mp_user ON public.match_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_mp_match ON public.match_participants(match_id);

ALTER TABLE public.match_participants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Match participants viewable by everyone" ON public.match_participants;
CREATE POLICY "Match participants viewable by everyone"
  ON public.match_participants FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins/mods manage match participants" ON public.match_participants;
CREATE POLICY "Admins/mods manage match participants"
  ON public.match_participants FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'moderator'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'moderator'::app_role));

-- 4) View: per-user tournament stats (security_invoker so RLS of base tables applies)
CREATE OR REPLACE VIEW public.user_tournament_stats
WITH (security_invoker = on) AS
WITH played AS (
  SELECT
    mp.user_id,
    m.id AS match_id,
    m.tournament_id,
    m.status,
    m.winner_side,
    m.match_order,
    mp.side,
    mp.is_mvp,
    CASE
      WHEN m.status = 'completed' AND m.winner_side IS NOT NULL AND m.winner_side = mp.side THEN 1
      ELSE 0
    END AS won
  FROM public.match_participants mp
  JOIN public.tournament_matches m ON m.id = mp.match_id
),
tournaments_played AS (
  SELECT user_id, COUNT(DISTINCT tournament_id) AS tournaments_count
  FROM played GROUP BY user_id
),
tournaments_won AS (
  SELECT p.user_id, COUNT(DISTINCT p.tournament_id) AS tournaments_won
  FROM played p
  WHERE p.won = 1
    AND p.match_order = (
      SELECT MAX(m2.match_order)
      FROM public.tournament_matches m2
      WHERE m2.tournament_id = p.tournament_id AND m2.status = 'completed'
    )
  GROUP BY p.user_id
),
match_stats AS (
  SELECT
    user_id,
    COUNT(*) FILTER (WHERE status = 'completed') AS matches_played,
    SUM(won) AS matches_won,
    SUM(CASE WHEN is_mvp THEN 1 ELSE 0 END) AS mvp_count
  FROM played GROUP BY user_id
)
SELECT
  COALESCE(tp.user_id, ms.user_id, tw.user_id) AS user_id,
  COALESCE(tp.tournaments_count, 0) AS tournaments_count,
  COALESCE(tw.tournaments_won, 0) AS tournaments_won,
  COALESCE(ms.matches_played, 0) AS matches_played,
  COALESCE(ms.matches_won, 0) AS matches_won,
  COALESCE(ms.mvp_count, 0) AS mvp_count,
  CASE
    WHEN COALESCE(ms.matches_played, 0) = 0 THEN 0
    ELSE ROUND(COALESCE(ms.matches_won, 0)::numeric * 100 / ms.matches_played, 1)
  END AS win_rate
FROM tournaments_played tp
FULL OUTER JOIN match_stats ms ON ms.user_id = tp.user_id
FULL OUTER JOIN tournaments_won tw ON tw.user_id = COALESCE(tp.user_id, ms.user_id);

GRANT SELECT ON public.user_tournament_stats TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.redeem_shop_item(uuid,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.redeem_shop_item(uuid,text) TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.visitor_counter FROM authenticated;
REVOKE INSERT ON public.shop_orders FROM authenticated;
CREATE OR REPLACE FUNCTION public.protect_profile_rewards() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user IN ('authenticated','anon') AND NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')) THEN
    IF (NEW.points,NEW.xp,NEW.level,NEW.user_id,NEW.id) IS DISTINCT FROM (OLD.points,OLD.xp,OLD.level,OLD.user_id,OLD.id) THEN
      RAISE EXCEPTION 'لا يمكن تعديل النقاط أو المستوى مباشرة';
    END IF;
    IF NEW.discord_username IS DISTINCT FROM OLD.discord_username THEN
      RAISE EXCEPTION 'تعديل حساب ديسكورد متاح للإدارة فقط';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_profile_rewards BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.protect_profile_rewards();
CREATE OR REPLACE FUNCTION public.validate_registration() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE t public.tournaments;
BEGIN
 SELECT * INTO t FROM public.tournaments WHERE id=NEW.tournament_id FOR UPDATE;
 IF current_user IN ('authenticated','anon') AND NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')) THEN
  IF NEW.status <> 'pending' OR NEW.team_id IS NOT NULL OR NEW.admin_notes IS NOT NULL THEN RAISE EXCEPTION 'التسجيل يجب أن ينتظر موافقة الإدارة'; END IF;
  IF t.status NOT IN ('open','upcoming') THEN RAISE EXCEPTION 'التسجيل مغلق'; END IF;
  IF (SELECT count(*) FROM public.tournament_registrations WHERE tournament_id=t.id) >= t.max_participants THEN RAISE EXCEPTION 'اكتمل العدد'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_registration BEFORE INSERT ON public.tournament_registrations FOR EACH ROW EXECUTE FUNCTION public.validate_registration();
CREATE INDEX registrations_user_idx ON public.tournament_registrations(user_id,created_at DESC);
CREATE INDEX registrations_team_idx ON public.tournament_registrations(team_id);
CREATE INDEX teams_tournament_idx ON public.tournament_teams(tournament_id);
CREATE INDEX participants_team_idx ON public.match_participants(team_id);
CREATE INDEX orders_user_idx ON public.shop_orders(user_id,created_at DESC);
CREATE INDEX orders_item_idx ON public.shop_orders(item_id);
CREATE INDEX tournaments_start_idx ON public.tournaments(start_date);
CREATE INDEX profiles_discord_idx ON public.profiles(discord_username);
CREATE OR REPLACE FUNCTION public.adjust_member_rewards(_user_id uuid, _amount integer, _kind text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.profiles;
BEGIN
 IF auth.role() <> 'service_role' AND NOT (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'moderator')) THEN RAISE EXCEPTION 'Unauthorized'; END IF;
 IF _amount NOT BETWEEN -100000 AND 100000 OR _kind NOT IN ('points','xp') THEN RAISE EXCEPTION 'Invalid adjustment'; END IF;
 UPDATE public.profiles SET points=CASE WHEN _kind='points' THEN greatest(0,points+_amount) ELSE points END,
 xp=CASE WHEN _kind='xp' THEN greatest(0,xp+_amount) ELSE xp END,
 level=CASE WHEN _kind='xp' THEN greatest(0,xp+_amount)/100+1 ELSE level END WHERE user_id=_user_id RETURNING * INTO p;
 IF NOT FOUND THEN RAISE EXCEPTION 'User not found'; END IF;
 RETURN jsonb_build_object('success',true,'user_id',p.user_id,'points',p.points,'xp',p.xp,'level',p.level);
END $$;
REVOKE EXECUTE ON FUNCTION public.adjust_member_rewards(uuid,integer,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.adjust_member_rewards(uuid,integer,text) TO authenticated,service_role;
