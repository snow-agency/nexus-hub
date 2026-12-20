-- Les emails sont désormais enregistrés en minuscules. Les comptes qui ne diffèrent que par les
-- majuscules sont laissés tels quels : les fusionner demande une décision humaine.
UPDATE "users" AS account
SET "email" = LOWER(account."email")
WHERE account."email" <> LOWER(account."email")
  AND NOT EXISTS (
    SELECT 1 FROM "users" AS other
    WHERE other."id" <> account."id" AND LOWER(other."email") = LOWER(account."email")
  );
