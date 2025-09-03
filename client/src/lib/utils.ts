import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { CircleDot, FileText, Send, CheckCircle2, XCircle, Archive, Clock, AlertCircle } from "lucide-react"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getDealStatusIcon(status: string) {
  const normalizedStatus = status?.toLowerCase() || 'lead';
  
  switch (normalizedStatus) {
    case 'lead':
      return { icon: CircleDot, className: 'text-blue-500' };
    case 'preparing materials':
    case 'preparing_materials':
      return { icon: FileText, className: 'text-yellow-500' };
    case 'reaching out to lenders':
    case 'reaching_out_to_lenders':
      return { icon: Send, className: 'text-purple-500' };
    case 'closing':
      return { icon: CheckCircle2, className: 'text-green-500' };
    case 'closed':
      return { icon: CheckCircle2, className: 'text-gray-500' };
    case 'dead':
    case 'cancelled':
      return { icon: XCircle, className: 'text-red-500' };
    case 'archived':
      return { icon: Archive, className: 'text-gray-400' };
    case 'on hold':
    case 'on_hold':
      return { icon: Clock, className: 'text-orange-500' };
    default:
      return { icon: AlertCircle, className: 'text-gray-400' };
  }
}

export function formatCurrency(amount: number | string | null | undefined): string {
  if (!amount) return '$0';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}
