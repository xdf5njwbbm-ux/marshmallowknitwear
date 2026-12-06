-- Furniture Care Protection gets its own certification, separate from the furniture categories and listed
-- right after Bedroom. Its lessons and exam are in content/certifications/furniture-care.mjs.
do $$
begin
  if not exists (select 1 from public.cert_categories where id = 'furniture_care') then
    update public.cert_categories set sort_order = sort_order + 1
     where id in ('living_room', 'dining_room', 'mattresses', 'home_office');
    insert into public.cert_categories (id, name, description, sort_order, published) values
      ('furniture_care', 'Furniture Care Protection',
       'What the Furniture Care Protection plan lists for upholstered, wood and outdoor furniture, its limits, and how to talk about coverage without overpromising.',
       2, true);
  end if;
end $$;
