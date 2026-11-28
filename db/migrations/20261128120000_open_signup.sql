-- Enable open signup so multiple user accounts can be created and log in
update public.app_settings set signup_mode = 'open' where id = true;
