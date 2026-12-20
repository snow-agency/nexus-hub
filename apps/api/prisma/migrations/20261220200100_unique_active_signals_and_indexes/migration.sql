-- 1. Nettoyage des doublons créés par des chargements simultanés du tableau de bord.
--    Aucune ligne n'est supprimée : le signal actif le plus ancien est conservé, ses actions lui sont
--    rattachées et les autres signaux sont marqués résolus.
WITH ranked AS (
  SELECT
    "id",
    FIRST_VALUE("id") OVER (PARTITION BY "project_id", "type" ORDER BY "detected_at", "id") AS "kept_id"
  FROM "signals"
  WHERE "resolved" = false
)
UPDATE "next_actions" AS action
SET "signal_id" = ranked."kept_id"
FROM ranked
WHERE action."signal_id" = ranked."id" AND ranked."id" <> ranked."kept_id";

WITH ranked AS (
  SELECT
    "id",
    ROW_NUMBER() OVER (PARTITION BY "project_id", "type" ORDER BY "detected_at", "id") AS "rank"
  FROM "signals"
  WHERE "resolved" = false
)
UPDATE "signals" SET "resolved" = true
FROM ranked
WHERE "signals"."id" = ranked."id" AND ranked."rank" > 1;

--    Même principe pour les actions encore proposées : la plus récente reste proposée.
WITH ranked AS (
  SELECT
    "id",
    ROW_NUMBER() OVER (
      PARTITION BY "project_id", COALESCE("signal_id", "title"), "signal_id" IS NULL
      ORDER BY "created_at" DESC, "id"
    ) AS "rank"
  FROM "next_actions"
  WHERE "status" = 'PROPOSEE'
)
UPDATE "next_actions" SET "status" = 'IGNOREE'
FROM ranked
WHERE "next_actions"."id" = ranked."id" AND ranked."rank" > 1;

-- 2. Unicité garantie par la base. Ces index partiels ne sont pas exprimables dans schema.prisma.
CREATE UNIQUE INDEX "signals_active_unique" ON "signals"("project_id", "type") WHERE "resolved" = false;
CREATE UNIQUE INDEX "next_actions_proposed_signal_unique" ON "next_actions"("signal_id") WHERE "status" = 'PROPOSEE' AND "signal_id" IS NOT NULL;
CREATE UNIQUE INDEX "next_actions_proposed_guidance_unique" ON "next_actions"("project_id", "title") WHERE "status" = 'PROPOSEE' AND "signal_id" IS NULL;

-- 3. Index des lectures courantes.
CREATE INDEX "projects_user_id_idx" ON "projects"("user_id");
CREATE INDEX "tasks_project_id_idx" ON "tasks"("project_id");
CREATE INDEX "tasks_assignee_id_idx" ON "tasks"("assignee_id");
CREATE INDEX "transactions_project_id_date_idx" ON "transactions"("project_id", "date");
CREATE INDEX "signals_project_id_resolved_idx" ON "signals"("project_id", "resolved");
CREATE INDEX "next_actions_project_id_idx" ON "next_actions"("project_id");
CREATE INDEX "next_actions_signal_id_idx" ON "next_actions"("signal_id");
