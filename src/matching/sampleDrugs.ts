import type { CategoryKey } from '../components/categories';

// Pasted sample records. Each row keeps one drug's terms together.
export const SAMPLE_DRUGS: ReadonlyArray<Record<CategoryKey, string>> = [
  {
    generic_name: 'Sertraline',
    trade_name: 'Zoloft',
    disease_treated: 'Depressive disorder',
    pathway_targeted: 'Serotonin reuptake transporter',
  },
  {
    generic_name: 'Escitalopram',
    trade_name: 'Lexapro',
    disease_treated: 'Depressive disorder',
    pathway_targeted: 'Serotonin reuptake transporter',
  },
  {
    generic_name: 'Amlodipine',
    trade_name: 'Norvasc',
    disease_treated: 'Hypertension',
    pathway_targeted: 'Calcium channel blocker',
  },
  {
    generic_name: 'Atorvastatin',
    trade_name: 'Lipitor',
    disease_treated: 'High cholesterol',
    pathway_targeted: 'HMG-CoA reductase',
  },
  {
    generic_name: 'Albuterol',
    trade_name: 'Ventolin HFA',
    disease_treated: 'Asthma or COPD',
    pathway_targeted: 'beta-2 adrenergic receptor',
  },
];
