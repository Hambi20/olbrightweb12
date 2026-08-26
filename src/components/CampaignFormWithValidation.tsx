import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { campaignFormSchema, CampaignFormData } from './campaignSchema';
import { DEPARTMENTS_BY_CATEGORY } from './departmentsData';

export const CampaignFormWithValidation = () => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<CampaignFormData>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      targetPrograms: [],
      eligibleDepartments: [],
      usageLimit: 100,
      expiryDate: ''
    }
  });

  const selectedPrograms = watch('targetPrograms') || [];
  const selectedDepartments = watch('eligibleDepartments') || [];

  const handleFormSubmit = (data: CampaignFormData) => {
    console.log('Validated Payload ready for API:', data);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Program Categories validation feedback */}
      {errors.targetPrograms && (
        <p className="text-red-400 text-xs">{errors.targetPrograms.message}</p>
      )}

      {/* Departments validation feedback */}
      {errors.eligibleDepartments && (
        <p className="text-red-400 text-xs">{errors.eligibleDepartments.message}</p>
      )}

      {/* Expiry date validation feedback */}
      {errors.expiryDate && (
        <p className="text-red-400 text-xs">{errors.expiryDate.message}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs"
      >
        {isSubmitting ? 'Validating...' : 'Create Campaign'}
      </button>
    </form>
  );
};
