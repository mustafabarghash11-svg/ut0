REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.award_xp_on_registration() FROM public,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_profile_rewards() FROM public,anon,authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_registration() FROM public,anon,authenticated;