ALTER TABLE public.hats
ALTER COLUMN gallery DROP DEFAULT;

ALTER TABLE public.hats
ALTER COLUMN gallery TYPE jsonb
USING to_jsonb(gallery);

ALTER TABLE public.hats
ALTER COLUMN gallery SET DEFAULT '[]'::jsonb;
