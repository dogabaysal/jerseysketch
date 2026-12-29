-- Idempotent: runs at every API start. Seeds never overwrite edits made in the database.
CREATE TABLE IF NOT EXISTS sports (
  code text PRIMARY KEY,
  name jsonb NOT NULL,
  jersey_price numeric(10,2) NOT NULL,
  shorts_price numeric(10,2) NOT NULL,
  socks_price  numeric(10,2),            -- NULL = socks are not sold
  name_price numeric(10,2) NOT NULL DEFAULT 3.00,  -- per jersey with a custom name; numbers are free
  min_jerseys int NOT NULL DEFAULT 6,
  sort int NOT NULL,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS patterns (
  sport text NOT NULL REFERENCES sports(code),
  part text NOT NULL CHECK (part IN ('jersey','shorts')),
  code text NOT NULL,
  name jsonb NOT NULL,
  sort int NOT NULL,
  active boolean NOT NULL DEFAULT true,
  PRIMARY KEY (sport, part, code)
);
CREATE TABLE IF NOT EXISTS collars (
  sport text NOT NULL REFERENCES sports(code),
  code text NOT NULL,
  name jsonb NOT NULL,
  sort int NOT NULL,
  active boolean NOT NULL DEFAULT true,
  PRIMARY KEY (sport, code)
);
CREATE TABLE IF NOT EXISTS colors (
  hex char(7) PRIMARY KEY,
  name text NOT NULL,
  sort int NOT NULL,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS designs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sport text NOT NULL REFERENCES sports(code),
  config jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS orders (
  id bigint GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY,
  design_id uuid NOT NULL REFERENCES designs(id),
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  team_name text,
  note text,
  unit_price numeric(10,2) NOT NULL,
  name_fee numeric(10,2) NOT NULL,     -- total charged for custom names
  total numeric(10,2) NOT NULL,
  currency char(3) NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS order_players (
  order_id bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  line int NOT NULL,
  name text NOT NULL,
  number text NOT NULL,
  size text NOT NULL,
  PRIMARY KEY (order_id, line)
);

-- seed (prices in USD; socks have no price yet)
INSERT INTO sports (code,name,jersey_price,shorts_price,socks_price,sort) VALUES
  ('soccer','{"tr": "Futbol", "en": "Soccer", "de": "Fußball"}',19.99,9.99,NULL,0),
  ('volleyball','{"tr": "Voleybol", "en": "Volleyball", "de": "Volleyball"}',19.99,9.99,NULL,1),
  ('basketball','{"tr": "Basketbol", "en": "Basketball", "de": "Basketball"}',19.99,9.99,NULL,2)
ON CONFLICT DO NOTHING;
INSERT INTO patterns (sport,part,code,name,sort) VALUES
  ('soccer','jersey','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('soccer','shorts','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('soccer','shorts','stripe','{"tr": "Yan Şerit", "en": "Side stripe", "de": "Seitenstreifen"}',1),
  ('soccer','shorts','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',2),
  ('soccer','shorts','hem','{"tr": "Paça Bandı", "en": "Hem band", "de": "Beinbund"}',3),
  ('soccer','shorts','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',4),
  ('volleyball','jersey','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('volleyball','shorts','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('volleyball','shorts','stripe','{"tr": "Yan Şerit", "en": "Side stripe", "de": "Seitenstreifen"}',1),
  ('volleyball','shorts','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',2),
  ('volleyball','shorts','hem','{"tr": "Paça Bandı", "en": "Hem band", "de": "Beinbund"}',3),
  ('volleyball','shorts','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',4),
  ('basketball','jersey','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('basketball','shorts','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('basketball','shorts','stripe','{"tr": "Yan Şerit", "en": "Side stripe", "de": "Seitenstreifen"}',1),
  ('basketball','shorts','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',2),
  ('basketball','shorts','hem','{"tr": "Paça Bandı", "en": "Hem band", "de": "Beinbund"}',3),
  ('basketball','shorts','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',4)
ON CONFLICT DO NOTHING;
-- Jersey patterns are the artwork from the previous designer (web/img/patterns). No. 21 was an empty file there.
DELETE FROM patterns WHERE part = 'jersey' AND code <> 'solid' AND code !~ '^d[0-9]+$';
INSERT INTO patterns (sport,part,code,name,sort)
SELECT s.code, 'jersey', 'd' || n, jsonb_build_object('tr', 'Desen ' || n, 'en', 'Design ' || n, 'de', 'Design ' || n), n
FROM sports s, generate_series(1,50) n
WHERE s.code IN ('soccer','volleyball','basketball') AND n <> 21
ON CONFLICT DO NOTHING;
INSERT INTO collars (sport,code,name,sort) VALUES
  ('soccer','v','{"tr": "V Yaka", "en": "V-neck", "de": "V-Ausschnitt"}',0),
  ('soccer','crew','{"tr": "Bisiklet Yaka", "en": "Crew neck", "de": "Rundhals"}',1),
  ('soccer','polo','{"tr": "Polo Yaka", "en": "Polo collar", "de": "Polokragen"}',2),
  ('volleyball','crew','{"tr": "Bisiklet Yaka", "en": "Crew neck", "de": "Rundhals"}',0),
  ('volleyball','v','{"tr": "V Yaka", "en": "V-neck", "de": "V-Ausschnitt"}',1)
ON CONFLICT DO NOTHING;
-- The palette is exactly these 19 colours; anything else from an earlier seed is removed.
DELETE FROM colors WHERE hex NOT IN ('#feffff','#010101','#2f2f2f','#bebebe','#7fff00','#215b33','#65cc00','#ffff00','#ffd700','#ffae32','#d20016','#880d29','#820c8e','#fb36c7','#faa9b4','#30d5c7','#59b8e6','#0051ba','#03003d');
INSERT INTO colors (hex,name,sort) VALUES
  ('#feffff','Beyaz',0),
  ('#010101','Siyah',1),
  ('#2f2f2f','Koyu Gri',2),
  ('#bebebe','Açık Gri',3),
  ('#7fff00','Fıstık Yeşili',4),
  ('#215b33','Koyu Yeşil',5),
  ('#65cc00','Yeşil',6),
  ('#ffff00','Sarı',7),
  ('#ffd700','Altın Sarı',8),
  ('#ffae32','Turuncu',9),
  ('#d20016','Kırmızı',10),
  ('#880d29','Bordo',11),
  ('#820c8e','Mor',12),
  ('#fb36c7','Pembe',13),
  ('#faa9b4','Gül Kurusu',14),
  ('#30d5c7','Turkuaz',15),
  ('#59b8e6','Açık Mavi',16),
  ('#0051ba','Mavi',17),
  ('#03003d','Lacivert',18)
ON CONFLICT (hex) DO UPDATE SET name = EXCLUDED.name, sort = EXCLUDED.sort;
