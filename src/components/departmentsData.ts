// Categorized Active Departments & Programs Data
export const DEPARTMENTS_BY_CATEGORY = {
  DEGREE: [
    'Accounting and Finance'
  ],
  TVET: [
    'Marketing and Sales Management',
    'Accounting and Finance',
    'Hardware and Networking (ICT)',
    'Human Resource Management',
    'Purchasing and Supply Management',
    'Pharmacy',
    'Nursing'
  ],
  SHORT_TERM: [
    'Basic Computer Skills',
    'Website Development',
    'Front-End Website Development',
    'Back-End Website Development',
    'Python Programming',
    'Machine Learning'
  ]
} as const;

// Combined list of unique active departments for general mapping/filtering
export const ALL_ACTIVE_DEPARTMENTS = Array.from(
  new Set([
    ...DEPARTMENTS_BY_CATEGORY.DEGREE,
    ...DEPARTMENTS_BY_CATEGORY.TVET,
    ...DEPARTMENTS_BY_CATEGORY.SHORT_TERM
  ])
);
