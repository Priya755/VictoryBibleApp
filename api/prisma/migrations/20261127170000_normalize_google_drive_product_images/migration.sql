UPDATE "ProductImage"
SET "url" = regexp_replace(
    "url",
    '^https://drive\.google\.com/file/d/([^/]+)/view([?].*)?$',
    'https://drive.google.com/uc?export=view&id=\1'
)
WHERE "provider" = 'GOOGLE_DRIVE'
  AND "url" ~ '^https://drive\.google\.com/file/d/[^/]+/view([?].*)?$';
