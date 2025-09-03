import type { VaultTemplate } from '@shared/schema';

// Built-in vault templates for commercial real estate
export const BUILTIN_VAULT_TEMPLATES: VaultTemplate[] = [
  {
    id: 'private-lender',
    name: 'Private Lender Vault',
    description: 'Move a lender to a private vault to add more sensitive due diligence materials without sharing them with all lenders',
    suggestedNamePattern: 'Private Vault - {lenderNames}',
    icon: 'shield',
    defaultCloneFiles: true,
    defaultMoveLenders: false,
    targetPlacementStatuses: [],
    displayOrder: 1,
    isActive: true,
    isBuiltIn: true,
    createdBy: 'system',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01')
  },
  {
    id: 'due-diligence',
    name: 'Due Diligence Vault',
    description: 'Share more sensitive files with your most engaged, trusted lenders',
    suggestedNamePattern: 'Due Diligence - {dealName}',
    icon: 'folder-open',
    defaultCloneFiles: true,
    defaultMoveLenders: false,
    targetPlacementStatuses: [],
    displayOrder: 2,
    isActive: true,
    isBuiltIn: true,
    createdBy: 'system',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01')
  },
  {
    id: 'blank',
    name: 'Blank Vault',
    description: 'Create a blank vault to share specific files with specific people',
    suggestedNamePattern: '{dealName} Vault',
    icon: 'settings',
    defaultCloneFiles: false,
    defaultMoveLenders: false,
    targetPlacementStatuses: [],
    displayOrder: 3,
    isActive: true,
    isBuiltIn: true,
    createdBy: 'system',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01')
  }
];

/**
 * Vault Template Service
 * Manages vault templates including built-in CRE templates and user custom templates
 */
export class VaultTemplateService {
  /**
   * Get all available vault templates
   * In the future, this will also fetch user-created custom templates from the backend
   */
  static async getAllTemplates(): Promise<VaultTemplate[]> {
    // For now, return built-in templates
    // Later: Fetch user custom templates from /api/vault-templates and merge with built-ins
    return BUILTIN_VAULT_TEMPLATES.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }


  /**
   * Get a specific template by ID
   */
  static async getTemplate(templateId: string): Promise<VaultTemplate | null> {
    const templates = await this.getAllTemplates();
    return templates.find(t => t.id === templateId) || null;
  }


  /**
   * Generate vault name from template pattern and context
   */
  static generateVaultName(
    template: VaultTemplate,
    context: {
      dealName?: string;
      lenderNames?: string[];
      fallbackName?: string;
    }
  ): string {
    let name = template.suggestedNamePattern;
    
    if (name.includes('{dealName}')) {
      const dealName = context.dealName || context.fallbackName || 'Deal';
      name = name.replace('{dealName}', dealName);
    }
    
    if (name.includes('{lenderNames}')) {
      if (!context.lenderNames || context.lenderNames.length === 0) {
        name = name.replace('{lenderNames}', 'Selected Lenders');
      } else if (context.lenderNames.length === 1) {
        name = name.replace('{lenderNames}', context.lenderNames[0]);
      } else if (context.lenderNames.length === 2) {
        name = name.replace('{lenderNames}', context.lenderNames.join(' & '));
      } else {
        name = name.replace('{lenderNames}', `${context.lenderNames.length} Lenders`);
      }
    }
    
    return name;
  }


}

/**
 * Template icon mapping for UI components
 */
export const TEMPLATE_ICON_MAP = {
  'shield': 'Shield',
  'crown': 'Crown',
  'folder-open': 'FolderOpen',
  'file-text': 'FileText',
  'settings': 'Settings',
  'building': 'Building',
} as const;

export type TemplateIconType = keyof typeof TEMPLATE_ICON_MAP;