import { z } from 'zod';
import { projectIdentityFields } from '../project/project.schema.js';

export const onboardingSchema = z.object({
  ...projectIdentityFields,
  stage: z.enum(['idee', 'lancement', 'croissance'], {
    message: 'Le stade doit être : idee, lancement ou croissance.',
  }),
});
