-- =====================================================================
-- Menyuga yangi taomlar: Chinese, Italian, Fast Food, Breakfast
-- Dashboard → SQL Editor → New query → shu faylni qo'ying → Run
-- Qayta ishga tushirsa ham xavfsiz: faqat bazada YO'Q taomlar qo'shiladi.
-- =====================================================================
insert into public.menu_items (menu, name, description, emoji, price, type, available)
select v.menu, v.name, v.description, v.emoji, v.price, v.type, true
from (values
  ('Chinese', 'Peking Duck', 'Crispy roast duck with pancakes and hoisin sauce', '🦆', 22::numeric, 'nonveg'),
  ('Chinese', 'Mapo Tofu', 'Silky tofu in spicy Sichuan pepper sauce', '🌶️', 10::numeric, 'nonveg'),
  ('Chinese', 'General Tso''s Chicken', 'Crispy chicken in sweet and spicy glaze', '🍗', 12::numeric, 'nonveg'),
  ('Chinese', 'Orange Chicken', 'Fried chicken tossed in orange sauce', '🍊', 12::numeric, 'nonveg'),
  ('Chinese', 'Hot and Sour Soup', 'Tofu, mushrooms and egg in tangy broth', '🍲', 6::numeric, 'egg'),
  ('Chinese', 'Wonton Soup', 'Pork and shrimp wontons in clear broth', '🥟', 7::numeric, 'nonveg'),
  ('Chinese', 'Char Siu', 'Cantonese honey-glazed BBQ pork', '🍖', 13::numeric, 'nonveg'),
  ('Chinese', 'Xiaolongbao', 'Soup dumplings with pork filling, 6 pcs', '🥟', 9::numeric, 'nonveg'),
  ('Chinese', 'Har Gow', 'Steamed shrimp dumplings, 4 pcs', '🦐', 8::numeric, 'nonveg'),
  ('Chinese', 'Beef with Broccoli', 'Tender beef stir-fried with broccoli', '🥦', 13::numeric, 'nonveg'),
  ('Chinese', 'Lo Mein', 'Soft egg noodles with vegetables and chicken', '🍜', 10::numeric, 'nonveg'),
  ('Chinese', 'Egg Tart', 'Flaky pastry with sweet egg custard', '🥧', 3::numeric, 'egg'),
  ('Italian', 'Spaghetti Carbonara', 'Egg, pecorino, guanciale and black pepper', '🍝', 13::numeric, 'nonveg'),
  ('Italian', 'Penne Arrabbiata', 'Penne in spicy tomato and garlic sauce', '🌶️', 11::numeric, 'veg'),
  ('Italian', 'Ravioli', 'Cheese-filled pasta in butter and sage', '🥟', 13::numeric, 'veg'),
  ('Italian', 'Gnocchi', 'Potato dumplings with tomato and basil', '🥔', 12::numeric, 'veg'),
  ('Italian', 'Bruschetta', 'Grilled bread with tomato, garlic and basil', '🥖', 6::numeric, 'veg'),
  ('Italian', 'Chicken Parmigiana', 'Breaded chicken with tomato and mozzarella', '🍗', 15::numeric, 'nonveg'),
  ('Italian', 'Osso Buco', 'Braised veal shanks with gremolata', '🍖', 21::numeric, 'nonveg'),
  ('Italian', 'Pesto Pasta', 'Pasta with basil pesto and parmesan', '🌿', 12::numeric, 'veg'),
  ('Italian', 'Arancini', 'Crispy fried risotto balls, 4 pcs', '🧆', 7::numeric, 'veg'),
  ('Italian', 'Focaccia', 'Olive oil flatbread with rosemary', '🫓', 5::numeric, 'veg'),
  ('Italian', 'Panna Cotta', 'Vanilla cream dessert with berry sauce', '🍮', 6::numeric, 'veg'),
  ('Italian', 'Cannoli', 'Crispy shells filled with sweet ricotta', '🥐', 5::numeric, 'veg'),
  ('Fast Food', 'Fish Burger', 'Crispy fish fillet with tartar sauce', '🍔', 9::numeric, 'nonveg'),
  ('Fast Food', 'Veggie Burger', 'Plant-based patty with fresh vegetables', '🍔', 9::numeric, 'veg'),
  ('Fast Food', 'Bacon Burger', 'Beef patty, crispy bacon and cheddar', '🍔', 13::numeric, 'nonveg'),
  ('Fast Food', 'Popcorn Chicken', 'Bite-sized crispy chicken pieces', '🍗', 6::numeric, 'nonveg'),
  ('Fast Food', 'Cheese Fries', 'Fries topped with melted cheese', '🍟', 6::numeric, 'veg'),
  ('Fast Food', 'Burrito', 'Flour tortilla with beef, rice and beans', '🌯', 9::numeric, 'nonveg'),
  ('Fast Food', 'Tacos', 'Three soft tacos with chicken and salsa', '🌮', 8::numeric, 'nonveg'),
  ('Fast Food', 'Fried Chicken Bucket', '8 pieces of crispy fried chicken', '🍗', 18::numeric, 'nonveg'),
  ('Fast Food', 'Philly Cheesesteak', 'Sliced steak and melted cheese in a roll', '🥖', 12::numeric, 'nonveg'),
  ('Fast Food', 'Mozzarella Sticks', 'Breaded mozzarella with marinara dip', '🧀', 6::numeric, 'veg'),
  ('Fast Food', 'Corn Dog', 'Sausage in crispy corn batter', '🌭', 5::numeric, 'nonveg'),
  ('Breakfast', 'French Toast', 'Brioche toast with cinnamon and maple syrup', '🍞', 7::numeric, 'egg'),
  ('Breakfast', 'Eggs Benedict', 'Poached eggs, ham and hollandaise on muffin', '🍳', 10::numeric, 'egg'),
  ('Breakfast', 'Granola Bowl', 'Granola with yogurt, honey and fruit', '🥣', 6::numeric, 'veg'),
  ('Breakfast', 'Oatmeal', 'Warm oat porridge with banana and nuts', '🥣', 5::numeric, 'veg'),
  ('Breakfast', 'Shakshuka', 'Eggs poached in spiced tomato sauce', '🍳', 9::numeric, 'egg'),
  ('Breakfast', 'Breakfast Burrito', 'Eggs, sausage, potato and cheese wrap', '🌯', 9::numeric, 'egg'),
  ('Breakfast', 'Full English Breakfast', 'Eggs, bacon, sausage, beans, toast, mushrooms', '🍳', 14::numeric, 'nonveg'),
  ('Breakfast', 'Bagel with Cream Cheese', 'Toasted bagel with cream cheese', '🥯', 5::numeric, 'veg'),
  ('Breakfast', 'Syrniki', 'Cottage cheese pancakes with sour cream', '🥞', 6::numeric, 'egg'),
  ('Breakfast', 'Scrambled Eggs', 'Creamy scrambled eggs with toast', '🍳', 6::numeric, 'egg'),
  ('Breakfast', 'Yogurt Parfait', 'Layers of yogurt, berries and granola', '🍓', 6::numeric, 'veg'),
  ('Breakfast', 'Buckwheat Porridge', 'Buckwheat kasha with butter and milk', '🥣', 4::numeric, 'veg')
) as v(menu, name, description, emoji, price, type)
where not exists (
  select 1 from public.menu_items m where m.menu = v.menu and lower(m.name) = lower(v.name)
);
