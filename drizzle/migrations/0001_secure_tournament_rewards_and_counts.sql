CREATE OR REPLACE FUNCTION public.get_tournament_counts() RETURNS TABLE(tournament_id uuid, participant_count bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT r.tournament_id,count(*) FROM public.tournament_registrations r JOIN public.tournaments t ON t.id=r.tournament_id WHERE t.status <> 'cancelled' GROUP BY r.tournament_id $$;
REVOKE EXECUTE ON FUNCTION public.get_tournament_counts() FROM public;
GRANT EXECUTE ON FUNCTION public.get_tournament_counts() TO anon,authenticated;
CREATE TABLE public.registration_rewards (tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,PRIMARY KEY(tournament_id,user_id));
GRANT ALL ON public.registration_rewards TO service_role;
ALTER TABLE public.registration_rewards ENABLE ROW LEVEL SECURITY;
CREATE INDEX registration_rewards_user_idx ON public.registration_rewards(user_id);
CREATE OR REPLACE FUNCTION public.award_xp_on_registration() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
INSERT INTO public.registration_rewards(tournament_id,user_id) VALUES(NEW.tournament_id,NEW.user_id) ON CONFLICT DO NOTHING;
IF FOUND THEN UPDATE public.profiles SET xp=xp+50,points=points+10,level=(xp+50)/100+1 WHERE user_id=NEW.user_id; END IF;
RETURN NEW; END $$;
REVOKE INSERT ON public.profiles FROM authenticated;
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
INSERT INTO public.profiles(user_id,display_name) VALUES(NEW.id,COALESCE(nullif(trim(NEW.raw_user_meta_data->>'display_name'),''),split_part(NEW.email,'@',1)));
INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'user');
RETURN NEW; END $$;