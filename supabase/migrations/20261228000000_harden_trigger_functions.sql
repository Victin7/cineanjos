REVOKE EXECUTE ON FUNCTION public.create_profile() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.record_social_activity() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_social_comment() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_item_list() FROM PUBLIC, anon, authenticated;
