import { Target, Shield, PenTool, UserCircle } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type LenderPulseCategoryEnum = 
  | 'loan_process_and_approval'
  | 'loan_structure_and_terms' 
  | 'underwriting_and_risk_assessment'
  | 'lender_profile_and_market_focus';

const Icon = ({
  category,
  size,
}: {
  category: LenderPulseCategoryEnum;
  size: number;
}) => {
  switch (category) {
    case 'loan_process_and_approval':
      return <Target size={size} />;
    case 'loan_structure_and_terms':
      return <Shield size={size} />;
    case 'underwriting_and_risk_assessment':
      return <PenTool size={size} />;
    case 'lender_profile_and_market_focus':
      return <UserCircle size={size} />;
  }
};

const colorClasses: Record<LenderPulseCategoryEnum, string> = {
  loan_process_and_approval: 'text-purple-700 bg-purple-100',
  loan_structure_and_terms: 'text-green-700 bg-green-100',
  underwriting_and_risk_assessment: 'text-yellow-700 bg-yellow-100',
  lender_profile_and_market_focus: 'text-orange-700 bg-orange-100',
};

export const PulseIcon = ({
  category,
  className,
  size = 10,
}: {
  category: LenderPulseCategoryEnum;
  className?: string;
  size?: number;
}) => {
  return (
    <div
      className={twMerge(
        colorClasses[category],
        'rounded-full p-[5px]',
        className
      )}
    >
      <Icon category={category} size={size} />
    </div>
  );
};

export const getCategoryLabel = (category: LenderPulseCategoryEnum): string => {
  switch (category) {
    case 'loan_process_and_approval':
      return 'Loan Process And Approval';
    case 'loan_structure_and_terms':
      return 'Loan Structure And Terms';
    case 'underwriting_and_risk_assessment':
      return 'Underwriting And Risk Assessment';
    case 'lender_profile_and_market_focus':
      return 'Lender Profile And Market Focus';
  }
};