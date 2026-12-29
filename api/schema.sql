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
  ('soccer','jersey','stripes','{"tr": "Çubuklu", "en": "Stripes", "de": "Streifen"}',1),
  ('soccer','jersey','pinstripes','{"tr": "İnce Çizgili", "en": "Pinstripes", "de": "Nadelstreifen"}',2),
  ('soccer','jersey','hoops','{"tr": "Enine Çizgili", "en": "Hoops", "de": "Querstreifen"}',3),
  ('soccer','jersey','halves','{"tr": "Yarım", "en": "Halves", "de": "Halbiert"}',4),
  ('soccer','jersey','sash','{"tr": "Çapraz Şerit", "en": "Sash", "de": "Schärpe"}',5),
  ('soccer','jersey','chevron','{"tr": "V Şerit", "en": "Chevron", "de": "Winkel"}',6),
  ('soccer','jersey','band','{"tr": "Göğüs Bandı", "en": "Chest band", "de": "Brustring"}',7),
  ('soccer','jersey','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',8),
  ('soccer','jersey','sleeves','{"tr": "Kol Rengi", "en": "Contrast sleeves", "de": "Kontrastärmel"}',9),
  ('soccer','jersey','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',10),
  ('soccer','jersey','checker','{"tr": "Damalı", "en": "Checkered", "de": "Kariert"}',11),
  ('soccer','shorts','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('soccer','shorts','stripe','{"tr": "Yan Şerit", "en": "Side stripe", "de": "Seitenstreifen"}',1),
  ('soccer','shorts','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',2),
  ('soccer','shorts','hem','{"tr": "Paça Bandı", "en": "Hem band", "de": "Beinbund"}',3),
  ('soccer','shorts','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',4),
  ('volleyball','jersey','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('volleyball','jersey','stripes','{"tr": "Çubuklu", "en": "Stripes", "de": "Streifen"}',1),
  ('volleyball','jersey','pinstripes','{"tr": "İnce Çizgili", "en": "Pinstripes", "de": "Nadelstreifen"}',2),
  ('volleyball','jersey','hoops','{"tr": "Enine Çizgili", "en": "Hoops", "de": "Querstreifen"}',3),
  ('volleyball','jersey','halves','{"tr": "Yarım", "en": "Halves", "de": "Halbiert"}',4),
  ('volleyball','jersey','sash','{"tr": "Çapraz Şerit", "en": "Sash", "de": "Schärpe"}',5),
  ('volleyball','jersey','chevron','{"tr": "V Şerit", "en": "Chevron", "de": "Winkel"}',6),
  ('volleyball','jersey','band','{"tr": "Göğüs Bandı", "en": "Chest band", "de": "Brustring"}',7),
  ('volleyball','jersey','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',8),
  ('volleyball','jersey','sleeves','{"tr": "Kol Rengi", "en": "Contrast sleeves", "de": "Kontrastärmel"}',9),
  ('volleyball','jersey','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',10),
  ('volleyball','jersey','checker','{"tr": "Damalı", "en": "Checkered", "de": "Kariert"}',11),
  ('volleyball','shorts','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('volleyball','shorts','stripe','{"tr": "Yan Şerit", "en": "Side stripe", "de": "Seitenstreifen"}',1),
  ('volleyball','shorts','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',2),
  ('volleyball','shorts','hem','{"tr": "Paça Bandı", "en": "Hem band", "de": "Beinbund"}',3),
  ('volleyball','shorts','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',4),
  ('basketball','jersey','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('basketball','jersey','stripes','{"tr": "Çubuklu", "en": "Stripes", "de": "Streifen"}',1),
  ('basketball','jersey','pinstripes','{"tr": "İnce Çizgili", "en": "Pinstripes", "de": "Nadelstreifen"}',2),
  ('basketball','jersey','hoops','{"tr": "Enine Çizgili", "en": "Hoops", "de": "Querstreifen"}',3),
  ('basketball','jersey','halves','{"tr": "Yarım", "en": "Halves", "de": "Halbiert"}',4),
  ('basketball','jersey','sash','{"tr": "Çapraz Şerit", "en": "Sash", "de": "Schärpe"}',5),
  ('basketball','jersey','chevron','{"tr": "V Şerit", "en": "Chevron", "de": "Winkel"}',6),
  ('basketball','jersey','band','{"tr": "Göğüs Bandı", "en": "Chest band", "de": "Brustring"}',7),
  ('basketball','jersey','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',8),
  ('basketball','jersey','sleeves','{"tr": "Kol Rengi", "en": "Contrast sleeves", "de": "Kontrastärmel"}',9),
  ('basketball','jersey','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',10),
  ('basketball','jersey','checker','{"tr": "Damalı", "en": "Checkered", "de": "Kariert"}',11),
  ('basketball','shorts','solid','{"tr": "Düz", "en": "Solid", "de": "Uni"}',0),
  ('basketball','shorts','stripe','{"tr": "Yan Şerit", "en": "Side stripe", "de": "Seitenstreifen"}',1),
  ('basketball','shorts','sides','{"tr": "Yan Panel", "en": "Side panels", "de": "Seiteneinsatz"}',2),
  ('basketball','shorts','hem','{"tr": "Paça Bandı", "en": "Hem band", "de": "Beinbund"}',3),
  ('basketball','shorts','fade','{"tr": "Geçişli", "en": "Fade", "de": "Verlauf"}',4)
ON CONFLICT DO NOTHING;
INSERT INTO collars (sport,code,name,sort) VALUES
  ('soccer','v','{"tr": "V Yaka", "en": "V-neck", "de": "V-Ausschnitt"}',0),
  ('soccer','crew','{"tr": "Bisiklet Yaka", "en": "Crew neck", "de": "Rundhals"}',1),
  ('soccer','polo','{"tr": "Polo Yaka", "en": "Polo collar", "de": "Polokragen"}',2),
  ('volleyball','crew','{"tr": "Bisiklet Yaka", "en": "Crew neck", "de": "Rundhals"}',0),
  ('volleyball','v','{"tr": "V Yaka", "en": "V-neck", "de": "V-Ausschnitt"}',1)
ON CONFLICT DO NOTHING;
INSERT INTO colors (hex,name,sort) VALUES
  ('#feffff','Beyaz',0),
  ('#010101','Siyah',1),
  ('#55595a','Füme',2),
  ('#ffed37','Sarı',3),
  ('#fce016','Altın Sarı',4),
  ('#fcb514','Premium Sarı',5),
  ('#fb8917','Kavun',6),
  ('#f96b07','Bal Kabağı',7),
  ('#ff5416','Turuncu',8),
  ('#fa3f00','Koyu Turuncu',9),
  ('#e60017','Ferrari Kırmızısı',10),
  ('#d20016','Kırmızı',11),
  ('#cc0c00','Lav Kırmızısı',12),
  ('#009e0f','Yeşil Limon',13),
  ('#66ff66','Açık Yeşil',14),
  ('#215b33','Koyu Yeşil',15),
  ('#82c6e2','Gök Mavisi',16),
  ('#00a3dd','Buz Mavisi',17),
  ('#00a0c4','Deniz Mavisi',18),
  ('#0051ba','Mavi',19),
  ('#0c1c8c','Koyu Mavi',20),
  ('#03003d','Lacivert',21),
  ('#4cced1','Su Yeşili',22),
  ('#00c1b5','Cam Göbeği',23),
  ('#47d6c1','Turkuaz',24),
  ('#54d8a8','Mint Yeşili',25),
  ('#880d29','Bordo',26),
  ('#5c0519','Burgonya',27),
  ('#f2a5aa','Flamingo',28),
  ('#f26877','Mercan',29),
  ('#820c8e','Mor',30),
  ('#5b027a','Eflatun',31),
  ('#39ff14','Neon Yeşil',32),
  ('#2f2f2f','Koyu Gri',33),
  ('#bebebe','Açık Gri',34),
  ('#ffff00','FB Sarisi',35),
  ('#e6b800','GS Sarisi',36),
  ('#ffae32','Açık Turuncu',37),
  ('#7fff00','Fıstık Yeşili',38),
  ('#65cc00','Yeşil',39),
  ('#59b8e6','Açık Mavi',40),
  ('#094eac','Saks Mavi',41),
  ('#76eec6','Turkuaz Yeşil',42),
  ('#30d5c7','Turkuaz Mavi',43),
  ('#ea2e95','Pembe',44),
  ('#ffd700','Gold',45),
  ('#faa9b4','Gül Kurusu',46)
ON CONFLICT DO NOTHING;
