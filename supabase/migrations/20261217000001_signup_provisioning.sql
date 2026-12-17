-- Registration provisioning: run AFTER 20261217_multitenant_foundation.sql (existing migration).
-- The signup metadata is user-controlled, so it is used only for display name.
-- Organization ownership is always assigned to NEW.id, never client-supplied user ids.
CREATE OR REPLACE FUNCTION public.provision_supportpilot_signup()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  business_name text;
  new_org uuid;
BEGIN
  IF NEW.raw_user_meta_data->>'supportpilot_signup' IS DISTINCT FROM 'true' THEN
    RETURN NEW;
  END IF;
  business_name := trim(coalesce(NEW.raw_user_meta_data->>'business_name',''));
  IF length(business_name) < 2 OR length(business_name) > 120 THEN
    RAISE EXCEPTION 'Business name must be between 2 and 120 characters';
  END IF;
  INSERT INTO public.organizations(name,slug)
  VALUES(business_name,'org-' || replace(gen_random_uuid()::text,'-',''))
  RETURNING id INTO new_org;
  INSERT INTO public.organization_members(organization_id,user_id,role)
  VALUES(new_org,NEW.id,'owner');
  INSERT INTO public.chatbots(organization_id,name,is_active)
  VALUES(new_org,business_name || ' Assistant',false);
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.provision_supportpilot_signup() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS on_supportpilot_signup ON auth.users;
CREATE TRIGGER on_supportpilot_signup
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.provision_supportpilot_signup();
