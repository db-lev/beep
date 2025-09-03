// Placement Status Definitions and Utilities

export const PLACEMENT_STATUSES = {
  // Pre-launch
  NEW: 'new',
  
  // Post-launch - Initial
  SENT: 'sent',
  
  // Post-launch - Positive responses
  LENDER_REVIEWING: 'lender_reviewing',
  WILLING_TO_NEGOTIATE: 'willing_to_negotiate',
  TERMS_RECEIVED: 'terms_received',
  TERM_SHEET_RECEIVED: 'term_sheet_received',
  EXECUTED_TS_IN_CLOSING: 'executed_ts_in_closing',
  CLOSED: 'closed',
  
  // Post-launch - Negative/No response
  UNRESPONSIVE: 'unresponsive',
  LENDER_PASSED: 'lender_passed',
  ARCHIVED: 'archived',
  CARVE_OUT_CLOSED: 'carve_out_closed',
  CARVE_OUT: 'carve_out'
} as const;

export type PlacementStatus = typeof PLACEMENT_STATUSES[keyof typeof PLACEMENT_STATUSES];

/**
 * Determines if a placement has been launched (reached out to lender)
 * @param status - The placement status
 * @returns true if launched, false if not
 */
export function isPlacementLaunched(status: string | null | undefined): boolean {
  if (!status) return false;
  
  // Only "new" status means not launched
  // Everything else means we've reached out to the lender
  return status.toLowerCase() !== PLACEMENT_STATUSES.NEW;
}

/**
 * Determines if vault should be accessible to a lender based on placement status
 * @param status - The placement status
 * @returns true if vault should be accessible, false if locked
 */
export function isVaultAccessible(status: string | null | undefined): boolean {
  return isPlacementLaunched(status);
}

/**
 * Gets a human-readable label for the placement status
 */
export function getPlacementStatusLabel(status: string): string {
  const statusMap: Record<string, string> = {
    [PLACEMENT_STATUSES.NEW]: 'Not Launched',
    [PLACEMENT_STATUSES.SENT]: 'Sent',
    [PLACEMENT_STATUSES.LENDER_REVIEWING]: 'Lender Reviewing',
    [PLACEMENT_STATUSES.WILLING_TO_NEGOTIATE]: 'Willing to Negotiate',
    [PLACEMENT_STATUSES.TERMS_RECEIVED]: 'Terms Received',
    [PLACEMENT_STATUSES.TERM_SHEET_RECEIVED]: 'Term Sheet Received',
    [PLACEMENT_STATUSES.EXECUTED_TS_IN_CLOSING]: 'In Closing',
    [PLACEMENT_STATUSES.CLOSED]: 'Closed',
    [PLACEMENT_STATUSES.UNRESPONSIVE]: 'Unresponsive',
    [PLACEMENT_STATUSES.LENDER_PASSED]: 'Passed',
    [PLACEMENT_STATUSES.ARCHIVED]: 'Archived',
    [PLACEMENT_STATUSES.CARVE_OUT_CLOSED]: 'Carve Out Closed',
    [PLACEMENT_STATUSES.CARVE_OUT]: 'Carve Out'
  };
  
  return statusMap[status.toLowerCase()] || status;
}

/**
 * Determines if a placement response is positive (lender interested)
 */
export function isPositiveResponse(status: string): boolean {
  const positiveStatuses = [
    PLACEMENT_STATUSES.LENDER_REVIEWING,
    PLACEMENT_STATUSES.WILLING_TO_NEGOTIATE,
    PLACEMENT_STATUSES.TERMS_RECEIVED,
    PLACEMENT_STATUSES.TERM_SHEET_RECEIVED,
    PLACEMENT_STATUSES.EXECUTED_TS_IN_CLOSING,
    PLACEMENT_STATUSES.CLOSED
  ];
  
  return positiveStatuses.includes(status.toLowerCase() as PlacementStatus);
}

/**
 * Determines if a placement response is negative or no response
 */
export function isNegativeResponse(status: string): boolean {
  const negativeStatuses = [
    PLACEMENT_STATUSES.UNRESPONSIVE,
    PLACEMENT_STATUSES.LENDER_PASSED,
    PLACEMENT_STATUSES.ARCHIVED
  ];
  
  return negativeStatuses.includes(status.toLowerCase() as PlacementStatus);
}