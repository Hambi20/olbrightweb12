import { z } from 'zod';
import { DEPARTMENTS_BY_CATEGORY, ALL_ACTIVE_DEPARTMENTS } from './departmentsData';

// Type guard arrays derived directly from your department definitions
const DEGREE_DEPTS = DEPARTMENTS_BY_CATEGORY.DEGREE;
const TVET_DEPTS = DEPARTMENTS_BY_CATEGORY.TVET;
const SHORT_TERM_DEPTS = DEPARTMENTS_BY_CATEGORY.SHORT_TERM;

export const campaignFormSchema = z
  .object({
    targetPrograms: z
      .array(z.enum(['DEGREE', 'TVET', 'SHORT_TERM']))
      .min(1, { message: 'Select at least one target program category.' }),

    eligibleDepartments: z
      .array(z.string())
      .min(1, { message: 'Select at least one eligible department.' })
      .refine(
        (selectedDepts) =>
          selectedDepts.every((dept) => ALL_ACTIVE_DEPARTMENTS.includes(dept as any)),
        { message: 'One or more selected departments are invalid or inactive.' }
      ),

    usageLimit: z
      .number({ message: 'Usage limit must be a valid number.' })
      .int({ message: 'Usage limit must be an integer.' })
      .min(-1, { message: 'Usage limit cannot be less than -1.' }),

    expiryDate: z
      .string()
      .min(1, { message: 'Expiry date is required.' })
      .refine((val) => !isNaN(Date.parse(val)), {
        message: 'Invalid date format.'
      })
      .refine((val) => new Date(val) > new Date(), {
        message: 'Expiry date must be in the future.'
      })
  })
  // SuperRefine to cross-validate selected programs against selected departments
  .superRefine((data, ctx) => {
    if (data.targetPrograms.length === 0 || data.eligibleDepartments.length === 0) {
      return;
    }

    // Determine allowed departments based on active target programs
    const allowedDepartments: string[] = [];
    if (data.targetPrograms.includes('DEGREE')) allowedDepartments.push(...DEGREE_DEPTS);
    if (data.targetPrograms.includes('TVET')) allowedDepartments.push(...TVET_DEPTS);
    if (data.targetPrograms.includes('SHORT_TERM')) allowedDepartments.push(...SHORT_TERM_DEPTS);

    // Check if any selected department does not match the active program categories
    const mismatch = data.eligibleDepartments.filter(
      (dept) => !allowedDepartments.includes(dept)
    );

    if (mismatch.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['eligibleDepartments'],
        message: `The following selected departments do not match the selected target program categories: ${mismatch.join(
          ', '
        )}`
      });
    }
  });

// Infer TypeScript type directly from the schema
export type CampaignFormData = z.infer<typeof campaignFormSchema>;
