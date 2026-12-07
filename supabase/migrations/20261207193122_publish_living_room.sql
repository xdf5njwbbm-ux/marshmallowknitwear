-- Living Room Furniture is ready: six photo lessons with knowledge checks, an identification quiz and the final exam
-- (content/certifications/living-room.mjs). Publishing it lets employees start the category.
update public.cert_categories
   set published = true,
       description = 'Sofas, loveseats, sleepers, futons, recliners, lift chairs, sectionals, accent chairs, ottomans, tables, TV consoles and living room storage.'
 where id = 'living_room';
