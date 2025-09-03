import { 
  type CompanySettings, type InsertCompanySettings,
  type User, type InsertUser, 
  type Deal, type InsertDeal,
  type DealMember, type InsertDealMember,
  type File, type InsertFile, 
  type Folder, type InsertFolder,
  type Activity, type InsertActivity, 
  type Vault, type InsertVault,
  type Task, type InsertTask,
  type TaskSection, type InsertTaskSection,
  type TaskComment, type InsertTaskComment,
  type TaskAttachment, type InsertTaskAttachment,
  type TaskHistory,
  type FileDeal, type InsertFileDeal,
  type FileVault, type InsertFileVault,
  type FileEntity, type InsertFileEntity,
  type Email, type InsertEmail,
  type EmailReference, type InsertEmailReference,
  type EmailAttachment, type InsertEmailAttachment,
  type Sponsor, type InsertSponsor,
  type Lender, type InsertLender,
  type LenderProgram, type InsertLenderProgram,
  type LenderContact, type InsertLenderContact,
  type SponsorContact, type InsertSponsorContact,
  type DealLender, type InsertDealLender,
  type VaultLender, type InsertVaultLender,
  type FileRequest, type InsertFileRequest,
  type FileWithDeal, type FileWithReferences,
  type Placement, type InsertPlacement,
  type VaultShare, type InsertVaultShare,
  type VaultAccessToken, type InsertVaultAccessToken,
  type VaultAuthorizedEmail, type InsertVaultAuthorizedEmail,
  type VaultAccessLog, type InsertVaultAccessLog,
  type CustomGroup, type InsertCustomGroup,
  type PulseItem, type InsertPulseItem,
  type RecentTerm, type InsertRecentTerm,
  type EnhancedLender
} from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // Company settings operations
  getCompanySettings(): Promise<CompanySettings | undefined>;
  updateCompanySettings(updates: Partial<CompanySettings>): Promise<CompanySettings>;
  initializeCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings>;
  
  // User operations
  getAllUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Deal operations
  getAllDeals(): Promise<Deal[]>;
  getAllDealsWithFileCounts(): Promise<Array<Deal & { fileCount: number }>>;
  getDealsWithFullDetails(): Promise<any[]>;
  getDeal(id: string): Promise<Deal | undefined>;
  createDeal(deal: InsertDeal): Promise<Deal>;
  updateDeal(id: string, updates: Partial<Deal>): Promise<Deal>;
  
  // Deal member operations
  getDealMembers(dealId: string): Promise<DealMember[]>;
  addDealMember(member: InsertDealMember): Promise<DealMember>;
  removeDealMember(dealId: string, userId: string): Promise<void>;
  isDealMember(dealId: string, userId: string): Promise<boolean>;
  getAllDealsByUser(userId: string): Promise<Deal[]>;
  
  // Document Type operations
  getAllDocumentTypes(): Promise<DocumentType[]>;
  
  // Folder operations
  getAllFolders(): Promise<Folder[]>;
  getFoldersByDeal(dealId: string): Promise<Folder[]>;
  getFolder(id: string): Promise<Folder | undefined>;
  createFolder(folder: InsertFolder): Promise<Folder>;
  updateFolder(id: string, updates: Partial<Folder>): Promise<Folder>;
  deleteFolder(id: string): Promise<void>;
  
  // File operations
  getAllFiles(): Promise<FileWithReferences[]>;  // Returns unique files with all deal associations
  getFilesByDeal(dealId: string): Promise<FileWithDeal[]>;  // Returns files for a specific deal
  getFilesByFolder(folderId: string): Promise<FileWithDeal[]>;  // Returns files in a folder
  getFile(id: string): Promise<FileWithReferences | undefined>;  // Returns single file with all associations
  createFile(file: InsertFile): Promise<File>;
  updateFile(id: string, updates: Partial<File>): Promise<File>;
  deleteFile(id: string): Promise<void>;
  
  // File-Deal relationship operations
  addFileToDeal(fileId: string, dealId: string, addedBy?: string, aiData?: {
    addedByAI: boolean;
    aiReason?: string;
    aiConfidence?: number;
  }): Promise<FileDeal>;
  removeFileFromDeal(fileId: string, dealId: string): Promise<void>;
  getFileDeals(fileId: string): Promise<FileDeal[]>;
  getDealFiles(dealId: string): Promise<FileDeal[]>;
  updateFileDealUserAction(fileDealId: string, action: 'accepted' | 'rejected', userId: string): Promise<void>;
  
  // File-Vault relationship operations
  addFileToVault(fileId: string, vaultId: string, folderId?: string | null, addedBy?: string, aiData?: {
    addedByAI: boolean;
    aiReason?: string;
    aiConfidence?: number;
  }): Promise<FileVault>;
  removeFileFromVault(fileId: string, vaultId: string): Promise<void>;
  getFileVaults(fileId: string): Promise<FileVault[]>;
  getVaultFiles(vaultId: string): Promise<FileVault[]>;
  getFilesByVault(vaultId: string): Promise<File[]>;
  cloneFilesToVault(sourceVaultId: string, targetVaultId: string, fileIds?: string[], addedBy?: string, options?: {
    maintainFolderStructure?: boolean;
    aiReason?: string;
  }): Promise<FileVault[]>;
  
  // File-Folder relationship operations
  addFileToFolder(fileId: string, folderId: string, dealId: string, addedBy?: string): Promise<void>;
  removeFileFromFolder(fileId: string, folderId: string): Promise<void>;
  removeFileFromAllFolders(fileId: string, dealId: string): Promise<void>;
  getFileFolders(fileId: string, dealId?: string): Promise<string[]>; // Returns folder IDs
  getFolderFiles(folderId: string): Promise<string[]>; // Returns file IDs
  
  // File-Entity relationship operations (Lenders & Sponsors)
  addFileEntity(fileId: string, entityType: 'lender' | 'borrower', entityId: string, addedBy?: string): Promise<FileEntity>;
  removeFileEntity(fileId: string, entityType: 'lender' | 'borrower', entityId: string): Promise<void>;
  getFileEntities(fileId: string): Promise<FileEntity[]>;
  getEntityFiles(entityType: 'lender' | 'borrower', entityId: string): Promise<File[]>;
  
  // Activity operations
  getAllActivities(): Promise<Activity[]>;
  getActivitiesByDeal(dealId: string): Promise<Activity[]>;
  getActivitiesByVault(vaultId: string): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Vault operations
  getAllVaults(): Promise<Vault[]>;
  getVaultsByDeal(dealId: string): Promise<Vault[]>;
  getVaultByDeal(dealId: string): Promise<Vault | undefined>;
  createVault(vault: InsertVault): Promise<Vault>;
  updateVault(id: string, updates: Partial<Vault>): Promise<Vault>;
  
  // Task Section operations
  getTaskSectionsByDeal(dealId: string): Promise<TaskSection[]>;
  createTaskSection(section: InsertTaskSection): Promise<TaskSection>;
  updateTaskSection(id: string, updates: Partial<TaskSection>): Promise<TaskSection>;
  deleteTaskSection(id: string): Promise<void>;
  
  // Task operations
  getAllTasks(): Promise<Task[]>;
  getTasksByDeal(dealId: string): Promise<Task[]>;
  getTasksBySection(sectionId: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task>;
  deleteTask(id: string): Promise<void>;
  
  // Task Comment operations
  getTaskComments(taskId: string): Promise<TaskComment[]>;
  createTaskComment(comment: InsertTaskComment): Promise<TaskComment>;
  updateTaskComment(id: string, content: string): Promise<TaskComment>;
  deleteTaskComment(id: string): Promise<void>;
  
  // Task Attachment operations
  getTaskAttachments(taskId: string): Promise<TaskAttachment[]>;
  createTaskAttachment(attachment: InsertTaskAttachment): Promise<TaskAttachment>;
  deleteTaskAttachment(id: string): Promise<void>;
  
  // File Task Connections - get tasks attached to a file
  getFileTaskConnections(fileId: string): Promise<Task[]>;
  
  // Task History operations
  getTaskHistory(taskId: string): Promise<TaskHistory[]>;
  
  // Task Reordering operations
  reorderSubtasks(parentId: string, subtaskIds: string[]): Promise<void>;
  
  // Email operations
  getAllEmails(): Promise<Email[]>;
  getEmail(id: string): Promise<Email | undefined>;
  getEmailsByOwner(ownerId: string): Promise<Email[]>;
  createEmail(email: InsertEmail): Promise<Email>;
  updateEmail(id: string, updates: Partial<Email>): Promise<Email>;
  markEmailAsRead(id: string): Promise<void>;
  
  // Email reference operations
  getAllEmailReferences(): Promise<EmailReference[]>;
  getEmailReferences(): Promise<EmailReference[]>;
  createEmailReference(reference: InsertEmailReference): Promise<EmailReference>;
  getEmailReferencesByEntity(entityType: string, entityId: string): Promise<EmailReference[]>;
  getEmailsByEntity(entityType: string, entityId: string): Promise<Email[]>;
  
  // Email attachment operations
  getEmailAttachments(emailId: string): Promise<EmailAttachment[]>;
  createEmailAttachment(attachment: InsertEmailAttachment): Promise<EmailAttachment>;
  deleteEmailAttachment(id: string): Promise<void>;
  
  // AI recommendation operations
  getFilesWithAIRecommendations(dealId: string): Promise<File[]>;
  getPendingAIRecommendations(dealId: string): Promise<FileDeal[]>;
  
  // Sponsor operations
  getAllSponsors(): Promise<Sponsor[]>;
  getSponsor(id: string): Promise<Sponsor | undefined>;
  createSponsor(sponsor: InsertSponsor): Promise<Sponsor>;
  updateSponsor(id: string, updates: Partial<Sponsor>): Promise<Sponsor>;
  
  // Lender operations
  getAllLenders(): Promise<Lender[]>;
  getLender(id: string): Promise<Lender | undefined>;
  createLender(lender: InsertLender): Promise<Lender>;
  updateLender(id: string, updates: Partial<Lender>): Promise<Lender>;
  filterLenders(filters: {
    locations?: string[];
    assetTypes?: string[];
    lenderTypes?: string[];
  }): Promise<EnhancedLender[]>;
  
  // Pulse items operations
  getAllPulseItems(): Promise<PulseItem[]>;
  
  // Recent terms operations
  getAllRecentTerms(): Promise<RecentTerm[]>;
  
  // Lender Program operations
  getLenderPrograms(lenderId: string): Promise<LenderProgram[]>;
  getLenderProgram(id: string): Promise<LenderProgram | undefined>;
  createLenderProgram(program: InsertLenderProgram): Promise<LenderProgram>;
  updateLenderProgram(id: string, updates: Partial<LenderProgram>): Promise<LenderProgram>;
  
  // Lender Contact operations
  getLenderContacts(lenderId: string): Promise<LenderContact[]>;
  getLenderContact(id: string): Promise<LenderContact | undefined>;
  createLenderContact(contact: InsertLenderContact): Promise<LenderContact>;
  updateLenderContact(id: string, updates: Partial<LenderContact>): Promise<LenderContact>;
  
  // Sponsor Contact operations
  getSponsorContacts(sponsorId: string): Promise<SponsorContact[]>;
  getAllSponsorContacts(ownerId: string): Promise<SponsorContact[]>;
  createSponsorContact(contact: InsertSponsorContact): Promise<SponsorContact>;
  updateSponsorContact(id: string, updates: Partial<SponsorContact>): Promise<SponsorContact>;
  
  // Network page operations
  getNetworkCompanies(ownerId: string, type?: 'all' | 'sponsor' | 'lender'): Promise<Array<Sponsor | Lender>>;
  getNetworkContacts(ownerId: string, type?: 'all' | 'sponsor' | 'lender'): Promise<Array<SponsorContact | LenderContact>>;
  
  // Deal-Lender relationship operations
  getDealLenders(dealId: string): Promise<DealLender[]>;
  getLenderDeals(lenderId: string): Promise<DealLender[]>;
  addLenderToDeal(dealLender: InsertDealLender): Promise<DealLender>;
  updateDealLender(id: string, updates: Partial<DealLender>): Promise<DealLender>;
  removeLenderFromDeal(dealId: string, lenderId: string): Promise<void>;
  
  // Vault Share operations (replaces vault-lender operations)
  getVaultShares(vaultId: string): Promise<VaultShare[]>;
  getVaultShare(id: string): Promise<VaultShare | undefined>;
  createVaultShare(share: InsertVaultShare): Promise<VaultShare>;
  updateVaultShare(id: string, updates: Partial<VaultShare>): Promise<VaultShare>;
  deleteVaultShare(id: string): Promise<void>;
  
  // Custom Group operations
  getCustomGroups(dealId?: string): Promise<CustomGroup[]>;
  getCustomGroup(id: string): Promise<CustomGroup | undefined>;
  createCustomGroup(group: InsertCustomGroup): Promise<CustomGroup>;
  updateCustomGroup(id: string, updates: Partial<CustomGroup>): Promise<CustomGroup>;
  deleteCustomGroup(id: string): Promise<void>;
  
  // Vault Access Token operations
  getVaultAccessToken(token: string): Promise<VaultAccessToken | undefined>;
  getVaultAccessTokensByShare(shareId: string): Promise<VaultAccessToken[]>;
  createVaultAccessToken(token: InsertVaultAccessToken): Promise<VaultAccessToken>;
  updateVaultAccessToken(id: string, updates: Partial<VaultAccessToken>): Promise<VaultAccessToken>;
  
  // Vault Authorized Email operations
  getVaultAuthorizedEmails(shareId: string): Promise<VaultAuthorizedEmail[]>;
  getVaultAuthorizedEmail(shareId: string, email: string): Promise<VaultAuthorizedEmail | undefined>;
  createVaultAuthorizedEmail(email: InsertVaultAuthorizedEmail): Promise<VaultAuthorizedEmail>;
  updateVaultAuthorizedEmail(id: string, updates: Partial<VaultAuthorizedEmail>): Promise<VaultAuthorizedEmail>;
  deleteVaultAuthorizedEmail(id: string): Promise<void>;
  
  // Vault Access Log operations
  createVaultAccessLog(log: InsertVaultAccessLog): Promise<VaultAccessLog>;
  getVaultAccessLogs(shareId: string): Promise<VaultAccessLog[]>;
  
  // Backwards compatibility
  getVaultLenders(vaultId: string): Promise<VaultLender[]>;
  addLenderToVault(vaultLender: InsertVaultLender): Promise<VaultLender>;
  removeLenderFromVault(vaultId: string, lenderId: string): Promise<void>;
  
  // File Request operations
  getFileRequests(dealId: string): Promise<FileRequest[]>;
  getPendingFileRequests(dealId: string): Promise<FileRequest[]>;
  createFileRequest(request: InsertFileRequest): Promise<FileRequest>;
  updateFileRequest(id: string, updates: Partial<FileRequest>): Promise<FileRequest>;
  fulfillFileRequest(id: string, fileId: string): Promise<void>;
  
  // Placement operations
  getPlacementsByDeal(dealId: string): Promise<Placement[]>;
  getPlacementsByLender(lenderId: string): Promise<Placement[]>;
  getPlacement(id: string): Promise<Placement | undefined>;
  createPlacement(placement: InsertPlacement): Promise<Placement>;
  updatePlacement(id: string, updates: Partial<Placement>): Promise<Placement>;
  deletePlacement(id: string): Promise<void>;
  
  // Get deals for a lender through placements
  getDealsByLender(lenderId: string): Promise<Deal[]>;
  
  // Document types (temporarily using in-memory until DB table is created)
  getDocumentTypes(): Promise<Array<{ id: number; documentType: string; documentScope: string }>>;
  
  // Sponsor file operations
  getFilesBySponsor(sponsorId: string): Promise<FileWithReferences[]>;
  getSponsorFilesGroupedByType(sponsorId: string): Promise<Map<string, FileWithReferences[]>>;
  
  // Placement status history operations
  createPlacementStatusHistory(history: InsertPlacementStatusHistory): Promise<PlacementStatusHistory>;
  getPlacementNotificationsByDeal(dealId: string): Promise<PlacementStatusHistory[]>;
  markNotificationsAsRead(dealId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private companySettings: Map<string, CompanySettings>;
  private users: Map<string, User>;
  private deals: Map<string, Deal>;
  private dealMembers: Map<string, DealMember>;
  private folders: Map<string, Folder>;
  private files: Map<string, File>;
  private activities: Map<string, Activity>;
  private taskSections: Map<string, TaskSection>;
  private tasks: Map<string, Task>;
  private taskComments: Map<string, TaskComment>;
  private taskAttachments: Map<string, TaskAttachment>;
  private taskHistory: Map<string, TaskHistory>;
  private emails: Map<string, Email>;
  private vaults: Map<string, Vault>;
  private fileDeals: Map<string, FileDeal>;
  private fileVaults: Map<string, FileVault>; // File-Vault relationships
  private fileFolders: Map<string, any>; // File-Folder relationships
  private sponsors: Map<string, Sponsor>;
  private lenders: Map<string, Lender>;
  private lenderPrograms: Map<string, LenderProgram>;
  private lenderContacts: Map<string, LenderContact>;
  private sponsorContacts: Map<string, SponsorContact>;
  private dealLenders: Map<string, DealLender>;
  private vaultLenders: Map<string, VaultLender>; // Legacy, now vaultShares
  private vaultShares: Map<string, VaultShare>;
  private customGroups: Map<string, CustomGroup>;
  private vaultAccessTokens: Map<string, VaultAccessToken>;
  private vaultAuthorizedEmails: Map<string, VaultAuthorizedEmail>;
  private vaultAccessLogs: Map<string, VaultAccessLog>;
  private fileRequests: Map<string, FileRequest>;
  private placements: Map<string, Placement>;
  private placementStatusHistory: Map<string, PlacementStatusHistory>;
  private emailReferences: Map<string, EmailReference>;
  private emailAttachments: Map<string, EmailAttachment>;
  private pulseItems: Map<string, PulseItem>;

  constructor() {
    this.companySettings = new Map();
    this.users = new Map();
    this.deals = new Map();
    this.dealMembers = new Map();
    this.folders = new Map();
    this.files = new Map();
    this.activities = new Map();
    this.taskSections = new Map();
    this.tasks = new Map();
    this.taskComments = new Map();
    this.taskAttachments = new Map();
    this.taskHistory = new Map();
    this.emails = new Map();
    this.vaults = new Map();
    this.fileDeals = new Map();
    this.fileVaults = new Map();
    this.fileFolders = new Map();
    this.sponsors = new Map();
    this.lenders = new Map();
    this.lenderPrograms = new Map();
    this.lenderContacts = new Map();
    this.sponsorContacts = new Map();
    this.dealLenders = new Map();
    this.vaultLenders = new Map(); // Legacy
    this.vaultShares = new Map();
    this.customGroups = new Map();
    this.vaultAccessTokens = new Map();
    this.vaultAuthorizedEmails = new Map();
    this.vaultAccessLogs = new Map();
    this.fileRequests = new Map();
    this.placements = new Map();
    this.placementStatusHistory = new Map();
    this.emailReferences = new Map();
    this.emailAttachments = new Map();
    this.pulseItems = new Map();
    
    // Initialize sample lenders
    this.initializeSampleLenders();
    
    // Migrate existing vault data to fileVaults
    this.migrateVaultFiles();
  }
  
  private async migrateVaultFiles() {
    // For each vault, copy all deal files to vault files
    const vaults = Array.from(this.vaults.values());
    
    for (const vault of vaults) {
      // Get all files from the deal
      const dealFiles = Array.from(this.fileDeals.values())
        .filter(fd => fd.dealId === vault.dealId);
      
      // For each file in the deal, add it to the vault with same folder
      for (const dealFile of dealFiles) {
        // Check if already exists in fileVaults to avoid duplicates
        const existingVaultFile = Array.from(this.fileVaults.values())
          .find(fv => fv.fileId === dealFile.fileId && fv.vaultId === vault.id);
        
        if (!existingVaultFile) {
          // Find the folder this file is in for this deal
          const fileFolder = Array.from(this.fileFolders.values())
            .find(ff => ff.fileId === dealFile.fileId && ff.dealId === vault.dealId);
          
          // Add to vault with same folder (if any)
          const id = randomUUID();
          const fileVault: FileVault = {
            id,
            fileId: dealFile.fileId,
            vaultId: vault.id,
            folderId: fileFolder?.folderId || null,
            addedBy: dealFile.addedBy,
            addedAt: new Date(),
            addedByAI: false,
            aiReason: null,
            aiConfidence: null
          };
          this.fileVaults.set(id, fileVault);
        }
      }
    }
    
    console.log(`Migrated files for ${vaults.length} vaults`);
  }
  
  private initializeSampleLenders() {
    // Add sample lenders
    const lender1Id = randomUUID();
    const lender2Id = randomUUID();
    const lender3Id = randomUUID();
    const lender4Id = randomUUID();
    const lender5Id = randomUUID();
    
    this.lenders.set(lender1Id, {
      id: lender1Id,
      name: "Wells Fargo Bank",
      type: "Regional Bank",
      city: "San Francisco",
      state: "CA",
      headquarterCity: "San Francisco",
      headquarterState: "CA",
      generalDescription: "Major regional bank offering comprehensive commercial real estate financing solutions",
      types: ["Regional Bank", "Commercial Lender"],
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    this.lenders.set(lender2Id, {
      id: lender2Id,
      name: "JP Morgan Chase",
      type: "Regional Bank",
      city: "New York",
      state: "NY",
      headquarterCity: "New York",
      headquarterState: "NY",
      generalDescription: "Leading financial institution with extensive CRE lending capabilities",
      types: ["Regional Bank", "Investment Bank"],
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    this.lenders.set(lender3Id, {
      id: lender3Id,
      name: "Blackstone Credit",
      type: "Middle Market Debt Fund",
      city: "New York",
      state: "NY",
      headquarterCity: "New York",
      headquarterState: "NY",
      generalDescription: "Alternative lender specializing in middle market real estate transactions",
      types: ["Private Equity", "Debt Fund"],
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    this.lenders.set(lender4Id, {
      id: lender4Id,
      name: "First National Community Bank",
      type: "Community Bank",
      city: "Dallas",
      state: "TX",
      headquarterCity: "Dallas",
      headquarterState: "TX",
      generalDescription: "Regional community bank focused on local commercial real estate",
      types: ["Community Bank"],
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    this.lenders.set(lender5Id, {
      id: lender5Id,
      name: "MetLife Real Estate",
      type: "Life Insurance Company",
      city: "Chicago",
      state: "IL",
      headquarterCity: "New York",
      headquarterState: "NY",
      generalDescription: "Insurance company with significant real estate lending portfolio",
      types: ["Life Insurance Company", "Institutional Lender"],
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // Add sample programs for Wells Fargo
    const program1Id = randomUUID();
    const program2Id = randomUUID();
    
    this.lenderPrograms.set(program1Id, {
      id: program1Id,
      lenderId: lender1Id,
      title: "Multifamily Acquisition Loan",
      loanTypes: ["acquisition", "permanent"],
      minLoanAmount: 5000000,
      maxLoanAmount: 50000000,
      status: "verified",
      sponsorStates: ["CA", "TX", "FL", "NY", "IL"],
      assetTypeNames: ["Multifamily", "Garden Style Apartments", "Mid-Rise Apartments"],
      recourseTypes: ["non_recourse", "limited_recourse"],
      capitalSourceType: "balance_sheet",
      positions: ["first_mortgage"],
      depositoryRequirement: "required",
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    this.lenderPrograms.set(program2Id, {
      id: program2Id,
      lenderId: lender1Id,
      title: "Construction to Perm Loan",
      loanTypes: ["construction", "mini_perm"],
      minLoanAmount: 10000000,
      maxLoanAmount: 100000000,
      status: "verified",
      sponsorStates: ["CA", "TX", "FL"],
      assetTypeNames: ["Office", "Retail", "Industrial"],
      recourseTypes: ["recourse", "limited_recourse"],
      capitalSourceType: "balance_sheet",
      positions: ["first_mortgage"],
      depositoryRequirement: "preferred",
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // Add sample programs for JP Morgan Chase
    const program3Id = randomUUID();
    
    this.lenderPrograms.set(program3Id, {
      id: program3Id,
      lenderId: lender2Id,
      title: "Bridge Loan Program",
      loanTypes: ["bridge", "value_add"],
      minLoanAmount: 15000000,
      maxLoanAmount: 200000000,
      status: "verified",
      sponsorStates: ["NY", "CA", "FL", "TX", "IL", "MA"],
      assetTypeNames: ["Office", "Multifamily", "Mixed Use"],
      recourseTypes: ["limited_recourse"],
      capitalSourceType: "balance_sheet",
      positions: ["first_mortgage"],
      depositoryRequirement: "required",
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // Add sample program for Blackstone Credit
    const program4Id = randomUUID();
    
    this.lenderPrograms.set(program4Id, {
      id: program4Id,
      lenderId: lender3Id,
      title: "Opportunistic Real Estate Fund",
      loanTypes: ["mezzanine", "preferred_equity"],
      minLoanAmount: 25000000,
      maxLoanAmount: 500000000,
      status: "draft",
      sponsorStates: null, // National coverage
      assetTypeNames: ["Office", "Retail", "Industrial", "Hospitality"],
      recourseTypes: ["non_recourse"],
      capitalSourceType: "fund",
      positions: ["mezzanine", "preferred_equity"],
      depositoryRequirement: "not_required",
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  // Company settings operations
  async getCompanySettings(): Promise<CompanySettings | undefined> {
    const settings = Array.from(this.companySettings.values())[0];
    return settings;
  }

  async updateCompanySettings(updates: Partial<CompanySettings>): Promise<CompanySettings> {
    const existing = await this.getCompanySettings();
    if (!existing) {
      throw new Error('Company settings not initialized');
    }
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.companySettings.set(existing.id, updated);
    return updated;
  }

  async initializeCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings> {
    const existing = await this.getCompanySettings();
    if (existing) {
      return existing;
    }
    const id = randomUUID();
    const companySettings: CompanySettings = {
      id,
      companyName: settings.companyName,
      logo: settings.logo || null,
      primaryColor: settings.primaryColor || null,
      address: settings.address || null,
      phone: settings.phone || null,
      email: settings.email || null,
      website: settings.website || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.companySettings.set(id, companySettings);
    return companySettings;
  }

  // User operations
  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, avatar: null, role: null, profileImage: null };
    this.users.set(id, user);
    return user;
  }

  // Deal operations
  async getAllDeals(): Promise<Deal[]> {
    return Array.from(this.deals.values());
  }

  async getAllDealsWithFileCounts(): Promise<Array<Deal & { fileCount: number }>> {
    const allDeals = Array.from(this.deals.values());
    return allDeals.map(deal => {
      const dealFiles = Array.from(this.fileDeals.values())
        .filter(fd => fd.dealId === deal.id)
        .map(fd => this.files.get(fd.fileId))
        .filter(file => file && file.type !== 'folder');
      
      return {
        ...deal,
        fileCount: dealFiles.length
      };
    });
  }

  async getDeal(id: string): Promise<Deal | undefined> {
    return this.deals.get(id);
  }

  async createDeal(insertDeal: InsertDeal): Promise<Deal> {
    const id = randomUUID();
    const deal: Deal = { 
      id,
      name: insertDeal.name,
      status: insertDeal.status,
      address: insertDeal.address || null,
      addressStreet: insertDeal.addressStreet || null,
      addressCity: insertDeal.addressCity || null,
      addressState: insertDeal.addressState || null,
      addressZip: insertDeal.addressZip || null,
      loanAmount: insertDeal.loanAmount || null,
      loanType: insertDeal.loanType || null,
      transactionType: insertDeal.transactionType || null,
      assetType: insertDeal.assetType || null,
      sponsorId: insertDeal.sponsorId || null,
      imageUrl: insertDeal.imageUrl || null,
      lastUpdated: new Date(),
      fileCount: 0,
      createdBy: insertDeal.createdBy || null 
    };
    this.deals.set(id, deal);
    return deal;
  }

  async updateDeal(id: string, updates: Partial<Deal>): Promise<Deal> {
    const deal = this.deals.get(id);
    if (!deal) {
      throw new Error(`Deal ${id} not found`);
    }
    const updatedDeal = { ...deal, ...updates, lastUpdated: new Date() };
    this.deals.set(id, updatedDeal);
    return updatedDeal;
  }

  // Deal member operations
  async getDealMembers(dealId: string): Promise<DealMember[]> {
    return Array.from(this.dealMembers.values()).filter(dm => dm.dealId === dealId);
  }

  async addDealMember(member: InsertDealMember): Promise<DealMember> {
    // Check if member already exists
    const existing = Array.from(this.dealMembers.values()).find(
      dm => dm.dealId === member.dealId && dm.userId === member.userId
    );
    
    if (existing) {
      return existing;
    }
    
    const id = randomUUID();
    const newMember: DealMember = {
      id,
      dealId: member.dealId,
      userId: member.userId,
      role: member.role || 'member',
      addedBy: member.addedBy || null,
      addedAt: new Date()
    };
    
    this.dealMembers.set(id, newMember);
    return newMember;
  }

  async removeDealMember(dealId: string, userId: string): Promise<void> {
    const toRemove = Array.from(this.dealMembers.entries()).find(
      ([_, dm]) => dm.dealId === dealId && dm.userId === userId
    );
    
    if (toRemove) {
      this.dealMembers.delete(toRemove[0]);
    }
  }

  async isDealMember(dealId: string, userId: string): Promise<boolean> {
    return Array.from(this.dealMembers.values()).some(
      dm => dm.dealId === dealId && dm.userId === userId
    );
  }

  async getAllDealsByUser(userId: string): Promise<Deal[]> {
    const userDealIds = Array.from(this.dealMembers.values())
      .filter(dm => dm.userId === userId)
      .map(dm => dm.dealId);
    
    return Array.from(this.deals.values()).filter(deal => 
      userDealIds.includes(deal.id)
    );
  }

  // Folder operations
  async getAllFolders(): Promise<Folder[]> {
    return Array.from(this.folders.values());
  }

  async getFoldersByDeal(dealId: string): Promise<Folder[]> {
    return Array.from(this.folders.values()).filter(
      (folder) => folder.dealId === dealId
    );
  }

  async getFolder(id: string): Promise<Folder | undefined> {
    return this.folders.get(id);
  }

  async createFolder(insertFolder: InsertFolder): Promise<Folder> {
    const id = randomUUID();
    const folder: Folder = {
      id,
      name: insertFolder.name,
      dealId: insertFolder.dealId || null,
      parentId: insertFolder.parentId || null,
      createdBy: insertFolder.createdBy || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.folders.set(id, folder);
    return folder;
  }

  async updateFolder(id: string, updates: Partial<Folder>): Promise<Folder> {
    const folder = this.folders.get(id);
    if (!folder) {
      throw new Error(`Folder with id ${id} not found`);
    }
    const updatedFolder: Folder = { 
      ...folder, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.folders.set(id, updatedFolder);
    return updatedFolder;
  }

  async deleteFolder(id: string): Promise<void> {
    // Check if folder has any subfolders
    const subfolders = Array.from(this.folders.values()).filter(
      (folder) => folder.parentId === id
    );
    if (subfolders.length > 0) {
      throw new Error(`Cannot delete folder ${id}: contains ${subfolders.length} subfolders`);
    }

    this.folders.delete(id);
  }

  // File operations
  async getAllFiles(): Promise<FileWithReferences[]> {
    const allFiles = Array.from(this.files.values());
    
    return allFiles.map(file => {
      // Get all file-deal relationships for this file
      const fileDealsForFile = Array.from(this.fileDeals.values())
        .filter(fd => fd.fileId === file.id);
      
      // Get document type information
      const documentType = file.documentTypeId ? this.documentTypes.get(file.documentTypeId) : null;
      
      return {
        ...file,
        // Include the document type name and scope for UI display
        documentType: documentType?.documentType || null,
        documentScope: documentType?.documentScope || null,
        // Array of all associated deal IDs
        dealIds: fileDealsForFile.map(fd => fd.dealId),
        // Entity references for future expansion
        entityReferences: fileDealsForFile.map(fd => ({
          entityType: 'deal' as const,
          entityId: fd.dealId,
          addedAt: fd.addedAt,
          addedBy: fd.addedBy,
          context: {
            addedByAI: fd.addedByAI || false,
            aiReason: fd.aiReason,
            aiConfidence: fd.aiConfidence,
            userAction: fd.userAction,
          }
        })),
        // Email metadata would need email lookup for full implementation
        emailMetadata: null
      };
    });
  }

  async getFilesByDeal(dealId: string): Promise<File[]> {
    // Get all file-deal relationships for this deal
    const dealFileIds = Array.from(this.fileDeals.values())
      .filter(fd => fd.dealId === dealId)
      .map(fd => fd.fileId);
    
    // Return the files that match these IDs
    return Array.from(this.files.values()).filter(file => dealFileIds.includes(file.id));
  }

  async getFilesByFolder(folderId: string): Promise<FileWithDeal[]> {
    // For now, return empty array - would need file-folder junction table
    return [];
  }

  async getFile(id: string): Promise<FileWithReferences | undefined> {
    const file = this.files.get(id);
    if (!file) return undefined;
    
    // Get all file-deal relationships for this file
    const fileDealsForFile = Array.from(this.fileDeals.values())
      .filter(fd => fd.fileId === id);
    
    // Get document type information
    const documentType = file.documentTypeId ? this.documentTypes.get(file.documentTypeId) : null;
    
    return {
      ...file,
      // Include the document type name and scope for UI display
      documentType: documentType?.documentType || null,
      documentScope: documentType?.documentScope || null,
      // Array of all associated deal IDs
      dealIds: fileDealsForFile.map(fd => fd.dealId),
      // Entity references for future expansion
      entityReferences: fileDealsForFile.map(fd => ({
        entityType: 'deal' as const,
        entityId: fd.dealId,
        addedAt: fd.addedAt,
        addedBy: fd.addedBy,
        context: {
          addedByAI: fd.addedByAI || false,
          aiReason: fd.aiReason,
          aiConfidence: fd.aiConfidence,
          userAction: fd.userAction,
        }
      })),
      // Email metadata would need email lookup for full implementation
      emailMetadata: null
    };
  }

  async createFile(insertFile: InsertFile): Promise<File> {
    const id = randomUUID();
    const file: File = { 
      id,
      name: insertFile.name,
      type: insertFile.type,
      size: insertFile.size || null,
      uploadedBy: insertFile.uploadedBy, // Required field
      lastModified: new Date(),
      
      // Document Classification
      documentTypeId: insertFile.documentTypeId || null,
      
      // Source tracking
      source: insertFile.source || "uploaded",
      emailId: insertFile.emailId || null,
      
      // Access Control
      teamAccess: insertFile.teamAccess || "shared",
      sharedWith: insertFile.sharedWith || null,
      
      // AI/Metadata
      aiConfidenceScore: insertFile.aiConfidenceScore || null,
      isUnread: insertFile.isUnread || false,
      
      // Timestamps
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.files.set(id, file);
    return file;
  }

  async updateFile(id: string, updates: Partial<File>): Promise<File> {
    const existingFile = this.files.get(id);
    if (!existingFile) {
      throw new Error(`File with id ${id} not found`);
    }
    const updatedFile: File = {
      ...existingFile,
      ...updates,
      id, // Ensure id cannot be changed
      lastModified: new Date()
    };
    this.files.set(id, updatedFile);
    return updatedFile;
  }

  async deleteFile(id: string): Promise<void> {
    const file = this.files.get(id);
    if (!file) {
      throw new Error(`File with id ${id} not found`);
    }
    // Also remove all file-deal relationships
    const relationsToDelete = Array.from(this.fileDeals.values())
      .filter(fd => fd.fileId === id)
      .map(fd => fd.id);
    relationsToDelete.forEach(relationId => this.fileDeals.delete(relationId));
    
    this.files.delete(id);
  }
  
  // File-Deal relationship operations
  async addFileToDeal(fileId: string, dealId: string, addedBy?: string, aiData?: {
    addedByAI: boolean;
    aiReason?: string;
    aiConfidence?: number;
  }): Promise<FileDeal> {
    const id = randomUUID();
    const fileDeal: FileDeal = {
      id,
      fileId,
      dealId,
      addedBy: addedBy || null,
      addedAt: new Date(),
      addedByAI: aiData?.addedByAI || false,
      aiReason: aiData?.aiReason || null,
      aiConfidence: aiData?.aiConfidence?.toString() || null,
      userAction: null,
      actionAt: null,
      actionBy: null
    };
    this.fileDeals.set(id, fileDeal);
    return fileDeal;
  }
  
  async removeFileFromDeal(fileId: string, dealId: string): Promise<void> {
    const relation = Array.from(this.fileDeals.values())
      .find(fd => fd.fileId === fileId && fd.dealId === dealId);
    if (relation) {
      this.fileDeals.delete(relation.id);
    }
  }
  
  async getFileDeals(fileId: string): Promise<FileDeal[]> {
    return Array.from(this.fileDeals.values())
      .filter(fd => fd.fileId === fileId);
  }
  
  async getDealFiles(dealId: string): Promise<FileDeal[]> {
    return Array.from(this.fileDeals.values())
      .filter(fd => fd.dealId === dealId);
  }

  // Removed updateFileContent method - content storage no longer supported

  async updateFileDealUserAction(fileDealId: string, action: 'accepted' | 'rejected', userId: string): Promise<void> {
    const fileDeal = this.fileDeals.get(fileDealId);
    if (!fileDeal) {
      throw new Error(`FileDeal with id ${fileDealId} not found`);
    }
    fileDeal.userAction = action;
    fileDeal.actionAt = new Date();
    fileDeal.actionBy = userId;
    this.fileDeals.set(fileDealId, fileDeal);
  }

  // File-Vault relationship operations
  async addFileToVault(fileId: string, vaultId: string, folderId?: string | null, addedBy?: string, aiData?: {
    addedByAI: boolean;
    aiReason?: string;
    aiConfidence?: number;
  }): Promise<FileVault> {
    const id = randomUUID();
    const fileVault: FileVault = {
      id,
      fileId,
      vaultId,
      folderId: folderId || null,
      addedBy: addedBy || null,
      addedAt: new Date(),
      addedByAI: aiData?.addedByAI || false,
      aiReason: aiData?.aiReason || null,
      aiConfidence: aiData?.aiConfidence?.toString() || null
    };
    this.fileVaults.set(id, fileVault);
    return fileVault;
  }

  async removeFileFromVault(fileId: string, vaultId: string): Promise<void> {
    const relation = Array.from(this.fileVaults.values())
      .find(fv => fv.fileId === fileId && fv.vaultId === vaultId);
    if (relation) {
      this.fileVaults.delete(relation.id);
    }
  }

  async getFileVaults(fileId: string): Promise<FileVault[]> {
    return Array.from(this.fileVaults.values())
      .filter(fv => fv.fileId === fileId);
  }

  async getVaultFiles(vaultId: string): Promise<FileVault[]> {
    return Array.from(this.fileVaults.values())
      .filter(fv => fv.vaultId === vaultId);
  }

  async getFilesByVault(vaultId: string): Promise<File[]> {
    // Get all file-vault relationships for this vault
    const vaultFileIds = Array.from(this.fileVaults.values())
      .filter(fv => fv.vaultId === vaultId)
      .map(fv => fv.fileId);
    
    // Return the files that match these IDs
    return Array.from(this.files.values()).filter(file => vaultFileIds.includes(file.id));
  }
  
  async cloneFilesToVault(sourceVaultId: string, targetVaultId: string, fileIds?: string[], addedBy?: string, options?: {
    maintainFolderStructure?: boolean;
    aiReason?: string;
  }): Promise<FileVault[]> {
    // Get all files from source vault or specific files if fileIds provided
    const sourceVaultFiles = Array.from(this.fileVaults.values())
      .filter(fv => 
        fv.vaultId === sourceVaultId && 
        (!fileIds || fileIds.includes(fv.fileId))
      );
    
    if (sourceVaultFiles.length === 0) {
      return [];
    }
    
    // Create new file-vault relationships for target vault
    const clonedFileVaults: FileVault[] = [];
    
    for (const sourceFile of sourceVaultFiles) {
      const id = randomUUID();
      const clonedFileVault: FileVault = {
        id,
        fileId: sourceFile.fileId,
        vaultId: targetVaultId,
        folderId: options?.maintainFolderStructure ? sourceFile.folderId : null,
        addedBy: addedBy || sourceFile.addedBy,
        addedAt: new Date(),
        addedByAI: true, // Mark as AI-added since this is automated cloning
        aiReason: options?.aiReason || `Cloned from vault template during vault creation`,
        aiConfidence: '0.95' // High confidence for template-based cloning
      };
      
      this.fileVaults.set(id, clonedFileVault);
      clonedFileVaults.push(clonedFileVault);
    }
    
    return clonedFileVaults;
  }

  // File-Folder relationship operations
  async addFileToFolder(fileId: string, folderId: string, dealId: string, addedBy?: string): Promise<void> {
    const id = randomUUID();
    const fileFolder = {
      id,
      fileId,
      folderId,
      dealId,
      addedAt: new Date(),
      addedBy: addedBy || null
    };
    this.fileFolders.set(id, fileFolder);
  }

  async removeFileFromFolder(fileId: string, folderId: string): Promise<void> {
    const relation = Array.from(this.fileFolders.values())
      .find(ff => ff.fileId === fileId && ff.folderId === folderId);
    if (relation) {
      this.fileFolders.delete(relation.id);
    }
  }

  async removeFileFromAllFolders(fileId: string, dealId: string): Promise<void> {
    const relations = Array.from(this.fileFolders.values())
      .filter(ff => ff.fileId === fileId && ff.dealId === dealId);
    relations.forEach(relation => this.fileFolders.delete(relation.id));
  }

  async getFileFolders(fileId: string, dealId?: string): Promise<string[]> {
    return Array.from(this.fileFolders.values())
      .filter(ff => ff.fileId === fileId && (!dealId || ff.dealId === dealId))
      .map(ff => ff.folderId);
  }

  async getFolderFiles(folderId: string): Promise<string[]> {
    return Array.from(this.fileFolders.values())
      .filter(ff => ff.folderId === folderId)
      .map(ff => ff.fileId);
  }

  // Email operations
  async getAllEmails(): Promise<Email[]> {
    return Array.from(this.emails.values());
  }

  async getEmail(id: string): Promise<Email | undefined> {
    return this.emails.get(id);
  }

  async getEmailsByOwner(ownerId: string): Promise<Email[]> {
    return Array.from(this.emails.values()).filter(email => email.ownerId === ownerId);
  }

  async createEmail(email: InsertEmail): Promise<Email> {
    const id = randomUUID();
    const newEmail: Email = {
      id,
      sender: email.sender,
      senderName: email.senderName || null,
      recipients: email.recipients || null,
      cc: email.cc || null,
      bcc: email.bcc || null,
      subject: email.subject || null,
      body: email.body || null,
      threadId: email.threadId || null,
      receivedAt: email.receivedAt,
      isRead: email.isRead || false,
      importance: email.importance || "normal",
      ownerId: email.ownerId,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.emails.set(id, newEmail);
    return newEmail;
  }

  async updateEmail(id: string, updates: Partial<Email>): Promise<Email> {
    const email = this.emails.get(id);
    if (!email) {
      throw new Error(`Email with id ${id} not found`);
    }
    const updatedEmail = { ...email, ...updates };
    this.emails.set(id, updatedEmail);
    return updatedEmail;
  }

  async deleteEmail(id: string): Promise<void> {
    if (!this.emails.has(id)) {
      throw new Error(`Email with id ${id} not found`);
    }
    this.emails.delete(id);
  }

  async markEmailAsRead(id: string): Promise<void> {
    const email = this.emails.get(id);
    if (!email) {
      throw new Error(`Email with id ${id} not found`);
    }
    email.isRead = true;
    this.emails.set(id, email);
  }

  // Email reference operations
  async createEmailReference(reference: InsertEmailReference): Promise<EmailReference> {
    const id = randomUUID();
    const newReference: EmailReference = {
      id,
      emailId: reference.emailId,
      entityType: reference.entityType,
      entityId: reference.entityId,
      createdAt: new Date(),
      createdBy: reference.createdBy || null,
      metadata: reference.metadata || null,
    };
    this.emailReferences.set(id, newReference);
    return newReference;
  }

  async getAllEmailReferences(): Promise<EmailReference[]> {
    return Array.from(this.emailReferences.values());
  }

  async getEmailReferences(): Promise<EmailReference[]> {
    return Array.from(this.emailReferences.values());
  }

  async getEmailReferencesByEntity(entityType: string, entityId: string): Promise<EmailReference[]> {
    return Array.from(this.emailReferences.values()).filter(
      ref => ref.entityType === entityType && ref.entityId === entityId
    );
  }

  async getEmailsByEntity(entityType: string, entityId: string): Promise<Email[]> {
    const references = await this.getEmailReferencesByEntity(entityType, entityId);
    const emailIds = references.map(ref => ref.emailId);
    return Array.from(this.emails.values()).filter(email => emailIds.includes(email.id));
  }

  // Email attachment operations
  async getEmailAttachments(emailId: string): Promise<EmailAttachment[]> {
    return Array.from(this.emailAttachments.values()).filter(att => att.emailId === emailId);
  }

  async createEmailAttachment(attachment: InsertEmailAttachment): Promise<EmailAttachment> {
    const id = randomUUID();
    const newAttachment: EmailAttachment = {
      id,
      ...attachment,
      createdAt: new Date(),
    };
    this.emailAttachments.set(id, newAttachment);
    return newAttachment;
  }

  async deleteEmailAttachment(id: string): Promise<void> {
    this.emailAttachments.delete(id);
  }

  // AI recommendation operations
  async getFilesWithAIRecommendations(dealId: string): Promise<File[]> {
    const fileDealsForDeal = Array.from(this.fileDeals.values())
      .filter(fd => fd.dealId === dealId && fd.addedByAI);
    
    const files: File[] = [];
    for (const fileDeal of fileDealsForDeal) {
      const file = this.files.get(fileDeal.fileId);
      if (file) {
        files.push(file);
      }
    }
    return files;
  }

  async getPendingAIRecommendations(dealId: string): Promise<FileDeal[]> {
    return Array.from(this.fileDeals.values())
      .filter(fd => fd.dealId === dealId && fd.addedByAI && fd.userAction === 'pending');
  }

  // Activity operations
  async getAllActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values());
  }

  async getActivitiesByDeal(dealId: string): Promise<Activity[]> {
    return Array.from(this.activities.values()).filter(activity => activity.dealId === dealId);
  }

  async getActivitiesByVault(vaultId: string): Promise<Activity[]> {
    return Array.from(this.activities.values()).filter(activity => activity.vaultId === vaultId);
  }

  async createActivity(activityData: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      id,
      type: activityData.type,
      actorId: activityData.actorId || null,
      actorType: activityData.actorType || 'user',
      actorName: activityData.actorName || null,
      actorEmail: activityData.actorEmail || null,
      targetType: activityData.targetType || null,
      targetId: activityData.targetId || null,
      targetName: activityData.targetName || null,
      dealId: activityData.dealId || null,
      vaultId: activityData.vaultId || null,
      metadata: activityData.metadata || null,
      timestamp: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Vault operations
  async getAllVaults(): Promise<Vault[]> {
    return Array.from(this.vaults.values());
  }

  async getVaultsByDeal(dealId: string): Promise<Vault[]> {
    return Array.from(this.vaults.values()).filter(vault => vault.dealId === dealId);
  }

  async getVaultByDeal(dealId: string): Promise<Vault | undefined> {
    return Array.from(this.vaults.values()).find(vault => vault.dealId === dealId);
  }

  async createVault(vaultData: InsertVault): Promise<Vault> {
    const id = randomUUID();
    const vault: Vault = {
      id,
      dealId: vaultData.dealId,
      name: vaultData.name,
      description: vaultData.description || null,
      featuredFileId: vaultData.featuredFileId || null,
      isActive: true,
      isLenderSpecific: false,
      defaultAccessMode: "anyone_at_org",
      defaultPermissionLevel: "view",
      defaultCanDownload: true,
      defaultCanUpload: false,
      defaultCanRequest: true,
      defaultRequireNda: false,
      defaultWatermark: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.vaults.set(id, vault);
    return vault;
  }

  async updateVault(id: string, updates: Partial<Vault>): Promise<Vault> {
    const vault = this.vaults.get(id);
    if (!vault) {
      throw new Error(`Vault with id ${id} not found`);
    }
    const updatedVault = { ...vault, ...updates, updatedAt: new Date() };
    this.vaults.set(id, updatedVault);
    return updatedVault;
  }

  // Task Section operations - placeholder implementations for MemStorage
  async getTaskSectionsByDeal(dealId: string): Promise<TaskSection[]> {
    return [];
  }
  async createTaskSection(section: InsertTaskSection): Promise<TaskSection> {
    throw new Error("MemStorage task operations not implemented");
  }
  async updateTaskSection(id: string, updates: Partial<TaskSection>): Promise<TaskSection> {
    throw new Error("MemStorage task operations not implemented");
  }
  async deleteTaskSection(id: string): Promise<void> {
    throw new Error("MemStorage task operations not implemented");
  }
  
  // Task operations - placeholder implementations for MemStorage
  async getAllTasks(): Promise<Task[]> {
    return [];
  }
  async getTasksByDeal(dealId: string): Promise<Task[]> {
    return [];
  }
  async getTasksBySection(sectionId: string): Promise<Task[]> {
    return [];
  }
  async getTask(id: string): Promise<Task | undefined> {
    return undefined;
  }
  async createTask(task: InsertTask): Promise<Task> {
    throw new Error("MemStorage task operations not implemented");
  }
  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    throw new Error("MemStorage task operations not implemented");
  }
  async deleteTask(id: string): Promise<void> {
    throw new Error("MemStorage task operations not implemented");
  }
  
  // Task Comment operations - placeholder implementations for MemStorage
  async getTaskComments(taskId: string): Promise<TaskComment[]> {
    return [];
  }
  async createTaskComment(comment: InsertTaskComment): Promise<TaskComment> {
    throw new Error("MemStorage task operations not implemented");
  }
  async updateTaskComment(id: string, content: string): Promise<TaskComment> {
    throw new Error("MemStorage task operations not implemented");
  }
  async deleteTaskComment(id: string): Promise<void> {
    throw new Error("MemStorage task operations not implemented");
  }
  
  // Task Attachment operations - placeholder implementations for MemStorage
  async getTaskAttachments(taskId: string): Promise<TaskAttachment[]> {
    return [];
  }
  async createTaskAttachment(attachment: InsertTaskAttachment): Promise<TaskAttachment> {
    throw new Error("MemStorage task operations not implemented");
  }
  async deleteTaskAttachment(id: string): Promise<void> {
    throw new Error("MemStorage task operations not implemented");
  }
  
  // File Task Connections - placeholder implementations for MemStorage
  async getFileTaskConnections(fileId: string): Promise<Task[]> {
    return [];
  }
  
  // Task History operations - placeholder implementations for MemStorage
  async getTaskHistory(taskId: string): Promise<TaskHistory[]> {
    return [];
  }
  
  // Task Reordering operations - placeholder implementations for MemStorage
  async reorderSubtasks(parentId: string, subtaskIds: string[]): Promise<void> {
    throw new Error("MemStorage task operations not implemented");
  }

  // Sponsor operations
  async getAllSponsors(): Promise<Sponsor[]> {
    return Array.from(this.sponsors.values());
  }

  async getSponsor(id: string): Promise<Sponsor | undefined> {
    return this.sponsors.get(id);
  }

  async createSponsor(sponsor: InsertSponsor): Promise<Sponsor> {
    const id = randomUUID();
    const newSponsor: Sponsor = {
      id,
      name: sponsor.name,
      company: sponsor.company || null,
      ownerId: sponsor.ownerId || '00e18616-bd82-4c7b-9187-bec69cc7a4b8',
      accountType: sponsor.accountType || 'sponsor',
      city: sponsor.city || null,
      state: sponsor.state || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.sponsors.set(id, newSponsor);
    return newSponsor;
  }

  async updateSponsor(id: string, updates: Partial<Sponsor>): Promise<Sponsor> {
    const sponsor = this.sponsors.get(id);
    if (!sponsor) throw new Error("Sponsor not found");
    const updated = { ...sponsor, ...updates, updatedAt: new Date() };
    this.sponsors.set(id, updated);
    return updated;
  }

  // Lender operations
  async getAllLenders(): Promise<Lender[]> {
    return Array.from(this.lenders.values());
  }

  // Pulse items operations
  async getAllPulseItems(): Promise<PulseItem[]> {
    return Array.from(this.pulseItems.values());
  }

  // Recent terms operations
  async getAllRecentTerms(): Promise<RecentTerm[]> {
    // For MemStorage, return empty array since we don't have in-memory recent terms
    return [];
  }

  async getLender(id: string): Promise<Lender | undefined> {
    return this.lenders.get(id);
  }

  async createLender(lender: InsertLender): Promise<Lender> {
    const id = randomUUID();
    const newLender: Lender = {
      id,
      name: lender.name,
      type: lender.type,
      types: null,
      website: lender.website || null,
      city: lender.city || null,
      state: lender.state || null,
      headquarterCity: null,
      headquarterState: null,
      logoUrl: lender.logoUrl || null,
      notes: lender.notes || null,
      generalDescription: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.lenders.set(id, newLender);
    return newLender;
  }

  async updateLender(id: string, updates: Partial<Lender>): Promise<Lender> {
    const lender = this.lenders.get(id);
    if (!lender) throw new Error("Lender not found");
    const updated = { ...lender, ...updates, updatedAt: new Date() };
    this.lenders.set(id, updated);
    return updated;
  }

  async filterLenders(filters: {
    locations?: string[];
    assetTypes?: string[];
    lenderTypes?: string[];
  }): Promise<EnhancedLender[]> {
    const allLenders = Array.from(this.lenders.values());
    
    // If no filters applied, return all lenders without program details
    if (!filters.locations?.length && !filters.assetTypes?.length && !filters.lenderTypes?.length) {
      return allLenders.map(lender => ({ ...lender, programDetails: undefined }));
    }
    
    const filteredLenders: EnhancedLender[] = [];
    
    for (const lender of allLenders) {
      // Check lender type filter first (applies to lender directly)
      if (filters.lenderTypes?.length && !filters.lenderTypes.includes(lender.type)) {
        continue; // Skip this lender if type doesn't match
      }
      
      // Get all programs for this lender
      const lenderPrograms = Array.from(this.lenderPrograms.values()).filter(
        program => program.lenderId === lender.id
      );
      
      // If no program filters (locations/assetTypes), include lender if type matched
      if (!filters.locations?.length && !filters.assetTypes?.length) {
        filteredLenders.push({ ...lender, programDetails: undefined });
        continue;
      }
      
      // Find programs that meet ALL criteria and collect their details
      const matchingPrograms = lenderPrograms.filter(program => {
        // Check location criteria
        if (filters.locations?.length) {
          if (!program.sponsorStates?.length) {
            return false; // Program has no geographic coverage
          }
          // Check if program covers any of the selected locations
          const hasLocationMatch = filters.locations.some(location =>
            program.sponsorStates!.includes(location)
          );
          if (!hasLocationMatch) {
            return false; // Program doesn't cover any selected locations
          }
        }
        
        // Check asset type criteria
        if (filters.assetTypes?.length) {
          if (!program.assetTypeNames?.length) {
            return false; // Program has no asset type coverage
          }
          // Check if program handles any of the selected asset types
          const hasAssetTypeMatch = filters.assetTypes.some(assetType =>
            program.assetTypeNames!.includes(assetType)
          );
          if (!hasAssetTypeMatch) {
            return false; // Program doesn't handle any selected asset types
          }
        }
        
        // If we get here, this program meets all criteria
        return true;
      });
      
      if (matchingPrograms.length > 0) {
        // Collect filtered data from matching programs
        const filteredStates = new Set<string>();
        const filteredAssetTypes = new Set<string>();
        let minLoanAmount: string | null = null;
        let maxLoanAmount: string | null = null;
        
        matchingPrograms.forEach(program => {
          // Collect only the filtered states (those that match the filter)
          if (filters.locations?.length && program.sponsorStates) {
            filters.locations.forEach(filterLocation => {
              if (program.sponsorStates!.includes(filterLocation)) {
                filteredStates.add(filterLocation);
              }
            });
          }
          
          // Collect only the filtered asset types (those that match the filter)
          if (filters.assetTypes?.length && program.assetTypeNames) {
            filters.assetTypes.forEach(filterAssetType => {
              if (program.assetTypeNames!.includes(filterAssetType)) {
                filteredAssetTypes.add(filterAssetType);
              }
            });
          }
          
          // Collect loan amount range (use the widest range from all matching programs)
          if (program.minLoanAmount) {
            if (!minLoanAmount || parseFloat(program.minLoanAmount) < parseFloat(minLoanAmount)) {
              minLoanAmount = program.minLoanAmount;
            }
          }
          if (program.maxLoanAmount) {
            if (!maxLoanAmount || parseFloat(program.maxLoanAmount) > parseFloat(maxLoanAmount)) {
              maxLoanAmount = program.maxLoanAmount;
            }
          }
        });
        
        const enhancedLender: EnhancedLender = {
          ...lender,
          programDetails: {
            filteredStates: Array.from(filteredStates),
            filteredAssetTypes: Array.from(filteredAssetTypes),
            loanAmountRange: {
              min: minLoanAmount,
              max: maxLoanAmount
            }
          }
        };
        
        filteredLenders.push(enhancedLender);
      }
    }
    
    return filteredLenders;
  }

  // Lender Program operations  
  async getLenderPrograms(lenderId: string): Promise<LenderProgram[]> {
    return Array.from(this.lenderPrograms.values()).filter(
      program => program.lenderId === lenderId
    );
  }

  async getLenderProgram(id: string): Promise<LenderProgram | undefined> {
    return this.lenderPrograms.get(id);
  }

  async createLenderProgram(program: InsertLenderProgram): Promise<LenderProgram> {
    const id = randomUUID();
    const newProgram: LenderProgram = {
      id,
      lenderId: program.lenderId,
      title: program.title,
      loanTypes: program.loanTypes || null,
      minLoanAmount: program.minLoanAmount || null,
      maxLoanAmount: program.maxLoanAmount || null,
      status: program.status || "draft",
      sponsorStates: program.sponsorStates || null,
      assetTypeNames: program.assetTypeNames || null,
      recourseTypes: program.recourseTypes || null,
      capitalSourceType: program.capitalSourceType || null,
      positions: program.positions || null,
      depositoryRequirement: program.depositoryRequirement || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.lenderPrograms.set(id, newProgram);
    return newProgram;
  }

  async updateLenderProgram(id: string, updates: Partial<LenderProgram>): Promise<LenderProgram> {
    const program = this.lenderPrograms.get(id);
    if (!program) throw new Error("Lender program not found");
    const updated = { ...program, ...updates, updatedAt: new Date() };
    this.lenderPrograms.set(id, updated);
    return updated;
  }

  // Lender Contact operations
  async getLenderContacts(lenderId: string): Promise<LenderContact[]> {
    return Array.from(this.lenderContacts.values()).filter(
      contact => contact.lenderId === lenderId
    );
  }

  async getLenderContact(id: string): Promise<LenderContact | undefined> {
    return this.lenderContacts.get(id);
  }

  async createLenderContact(contact: InsertLenderContact): Promise<LenderContact> {
    const id = randomUUID();
    const newContact: LenderContact = {
      id,
      name: contact.name,
      lenderId: contact.lenderId,
      contactType: contact.contactType,
      phone: contact.phone || null,
      email: contact.email || null,
      title: contact.title || null,
      isPrimary: contact.isPrimary || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.lenderContacts.set(id, newContact);
    return newContact;
  }

  async updateLenderContact(id: string, updates: Partial<LenderContact>): Promise<LenderContact> {
    const contact = this.lenderContacts.get(id);
    if (!contact) throw new Error("Lender contact not found");
    const updated = { ...contact, ...updates, updatedAt: new Date() };
    this.lenderContacts.set(id, updated);
    return updated;
  }

  // Sponsor Contact operations
  async getSponsorContacts(sponsorId: string): Promise<SponsorContact[]> {
    return Array.from(this.sponsorContacts.values()).filter(
      contact => contact.sponsorId === sponsorId
    );
  }

  async getAllSponsorContacts(ownerId: string): Promise<SponsorContact[]> {
    return Array.from(this.sponsorContacts.values()).filter(
      contact => contact.ownerId === ownerId
    );
  }

  async createSponsorContact(contact: InsertSponsorContact): Promise<SponsorContact> {
    const id = randomUUID();
    const newContact: SponsorContact = {
      id,
      name: contact.name,
      sponsorId: contact.sponsorId,
      phone: contact.phone || null,
      email: contact.email || null,
      title: contact.title || null,
      isPrimary: contact.isPrimary || false,
      ownerId: contact.ownerId || '00e18616-bd82-4c7b-9187-bec69cc7a4b8',
      profileType: contact.profileType || 'sponsor_contact',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.sponsorContacts.set(id, newContact);
    return newContact;
  }

  async updateSponsorContact(id: string, updates: Partial<SponsorContact>): Promise<SponsorContact> {
    const contact = this.sponsorContacts.get(id);
    if (!contact) throw new Error("Sponsor contact not found");
    const updated = { ...contact, ...updates, updatedAt: new Date() };
    this.sponsorContacts.set(id, updated);
    return updated;
  }
  
  // Network page operations
  async getNetworkCompanies(ownerId: string, type?: 'all' | 'sponsor' | 'lender'): Promise<Array<Sponsor | Lender>> {
    const companies: Array<Sponsor | Lender> = [];
    
    if (type === 'all' || type === 'sponsor' || !type) {
      // Get sponsors for this owner
      const sponsors = Array.from(this.sponsors.values()).filter(
        sponsor => sponsor.ownerId === ownerId
      );
      companies.push(...sponsors);
    }
    
    if (type === 'all' || type === 'lender' || !type) {
      // Get all lenders (global, no owner filter)
      const lenders = Array.from(this.lenders.values());
      companies.push(...lenders);
    }
    
    return companies;
  }
  
  async getNetworkContacts(ownerId: string, type?: 'all' | 'sponsor' | 'lender'): Promise<Array<SponsorContact | LenderContact>> {
    const contacts: Array<SponsorContact | LenderContact> = [];
    
    if (type === 'all' || type === 'sponsor' || !type) {
      // Get sponsor contacts for this owner
      const sponsorContacts = Array.from(this.sponsorContacts.values()).filter(
        contact => contact.ownerId === ownerId
      );
      contacts.push(...sponsorContacts);
    }
    
    if (type === 'all' || type === 'lender' || !type) {
      // Get all lender contacts (global, no owner filter)
      const lenderContacts = Array.from(this.lenderContacts.values());
      contacts.push(...lenderContacts);
    }
    
    return contacts;
  }

  // Deal-Lender relationship operations
  async getDealLenders(dealId: string): Promise<DealLender[]> {
    return Array.from(this.dealLenders.values()).filter(
      dl => dl.dealId === dealId
    );
  }

  async getLenderDeals(lenderId: string): Promise<DealLender[]> {
    return Array.from(this.dealLenders.values()).filter(
      dl => dl.lenderId === lenderId
    );
  }

  async addLenderToDeal(dealLender: InsertDealLender): Promise<DealLender> {
    const id = randomUUID();
    const newDealLender: DealLender = {
      id,
      dealId: dealLender.dealId,
      lenderId: dealLender.lenderId,
      status: dealLender.status || "Deal Sent",
      notes: dealLender.notes || null,
      primaryContactId: dealLender.primaryContactId || null,
      lastReplyDate: dealLender.lastReplyDate || null,
      nextSteps: dealLender.nextSteps || null,
      addedAt: new Date(),
      updatedAt: new Date(),
    };
    this.dealLenders.set(id, newDealLender);
    return newDealLender;
  }

  async updateDealLender(id: string, updates: Partial<DealLender>): Promise<DealLender> {
    const dealLender = this.dealLenders.get(id);
    if (!dealLender) throw new Error("Deal-Lender relationship not found");
    const updated = { ...dealLender, ...updates, updatedAt: new Date() };
    this.dealLenders.set(id, updated);
    return updated;
  }

  async removeLenderFromDeal(dealId: string, lenderId: string): Promise<void> {
    for (const [id, dl] of this.dealLenders) {
      if (dl.dealId === dealId && dl.lenderId === lenderId) {
        this.dealLenders.delete(id);
        return;
      }
    }
  }

  // Vault Share operations (new architecture)
  async getVaultShares(vaultId: string): Promise<VaultShare[]> {
    // Query vault_shares with access tokens for the actual vault ID
    const result = await db.query.vaultShares.findMany({
      where: eq(vaultShares.vaultId, vaultId),
      with: {
        accessTokens: true,
        lender: true,
        sponsor: true,
      },
    });
    
    // Format the response to include access token
    return result.map(share => ({
      ...share,
      accessToken: share.accessTokens?.[0]?.accessToken || null,
    }));
  }

  async getVaultShare(id: string): Promise<VaultShare | undefined> {
    const result = await db.query.vaultShares.findFirst({
      where: eq(vaultShares.id, id),
      with: {
        accessTokens: true,
      },
    });
    
    if (!result) return undefined;
    
    return {
      ...result,
      accessToken: result.accessTokens?.[0]?.accessToken || null,
    };
  }

  async createVaultShare(share: InsertVaultShare): Promise<VaultShare> {
    // Create the share with the actual vault ID
    const [newShare] = await db.insert(vaultShares).values({
      ...share,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    
    // Create an access token for the share
    const [token] = await db.insert(vaultAccessTokens).values({
      vaultShareId: newShare.id,
      accessToken: randomUUID().replace(/-/g, ''),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      createdAt: new Date(),
    }).returning();
    
    return {
      ...newShare,
      accessToken: token.accessToken,
    };
  }

  async updateVaultShare(id: string, updates: Partial<VaultShare>): Promise<VaultShare> {
    const [updated] = await db.update(vaultShares)
      .set({ 
        ...updates, 
        updatedAt: new Date() 
      })
      .where(eq(vaultShares.id, id))
      .returning();
    
    if (!updated) throw new Error("Vault share not found");
    
    // Get the access token
    const token = await db.query.vaultAccessTokens.findFirst({
      where: eq(vaultAccessTokens.vaultShareId, id),
    });
    
    return {
      ...updated,
      accessToken: token?.accessToken || null,
    };
  }

  async deleteVaultShare(id: string): Promise<void> {
    await db.delete(vaultShares).where(eq(vaultShares.id, id));
  }

  // Custom Group operations
  async getCustomGroups(dealId?: string): Promise<CustomGroup[]> {
    const groups = Array.from(this.customGroups.values());
    if (dealId) {
      return groups.filter(g => g.dealId === dealId);
    }
    return groups;
  }

  async getCustomGroup(id: string): Promise<CustomGroup | undefined> {
    return this.customGroups.get(id);
  }

  async createCustomGroup(group: InsertCustomGroup): Promise<CustomGroup> {
    const id = randomUUID();
    const newGroup: CustomGroup = {
      id,
      name: group.name,
      type: group.type || null,
      createdBy: group.createdBy || null,
      dealId: group.dealId || null,
      createdAt: new Date(),
    };
    this.customGroups.set(id, newGroup);
    return newGroup;
  }

  async updateCustomGroup(id: string, updates: Partial<CustomGroup>): Promise<CustomGroup> {
    const group = this.customGroups.get(id);
    if (!group) throw new Error("Custom group not found");
    const updated = { ...group, ...updates };
    this.customGroups.set(id, updated);
    return updated;
  }

  async deleteCustomGroup(id: string): Promise<void> {
    this.customGroups.delete(id);
  }

  // Vault Access Token operations
  async getVaultAccessToken(token: string): Promise<VaultAccessToken | undefined> {
    return Array.from(this.vaultAccessTokens.values()).find(
      vat => vat.accessToken === token
    );
  }

  async getVaultAccessTokensByShare(shareId: string): Promise<VaultAccessToken[]> {
    return Array.from(this.vaultAccessTokens.values()).filter(
      vat => vat.vaultShareId === shareId
    );
  }

  async createVaultAccessToken(token: InsertVaultAccessToken): Promise<VaultAccessToken> {
    const id = randomUUID();
    const newToken: VaultAccessToken = {
      id,
      vaultShareId: token.vaultShareId,
      accessToken: token.accessToken || randomUUID(),
      shortUrl: token.shortUrl || null,
      sentToEmail: token.sentToEmail || null,
      emailDomain: token.emailDomain || null,
      firstAccessedAt: token.firstAccessedAt || null,
      lastAccessedAt: token.lastAccessedAt || null,
      accessCount: token.accessCount || 0,
      sharedFromToken: token.sharedFromToken || null,
      createdAt: new Date(),
      expiresAt: token.expiresAt || null,
    };
    this.vaultAccessTokens.set(id, newToken);
    return newToken;
  }

  async updateVaultAccessToken(id: string, updates: Partial<VaultAccessToken>): Promise<VaultAccessToken> {
    const token = this.vaultAccessTokens.get(id);
    if (!token) throw new Error("Vault access token not found");
    const updated = { ...token, ...updates };
    this.vaultAccessTokens.set(id, updated);
    return updated;
  }

  // Vault Authorized Email operations
  async getVaultAuthorizedEmails(shareId: string): Promise<VaultAuthorizedEmail[]> {
    return Array.from(this.vaultAuthorizedEmails.values()).filter(
      vae => vae.vaultShareId === shareId
    );
  }

  async getVaultAuthorizedEmail(shareId: string, email: string): Promise<VaultAuthorizedEmail | undefined> {
    return Array.from(this.vaultAuthorizedEmails.values()).find(
      vae => vae.vaultShareId === shareId && vae.email === email
    );
  }

  async createVaultAuthorizedEmail(email: InsertVaultAuthorizedEmail): Promise<VaultAuthorizedEmail> {
    const id = randomUUID();
    const newEmail: VaultAuthorizedEmail = {
      id,
      vaultShareId: email.vaultShareId,
      email: email.email,
      firstName: email.firstName || null,
      lastName: email.lastName || null,
      authorizationSource: email.authorizationSource || null,
      invitedByUserId: email.invitedByUserId || null,
      invitedByEmail: email.invitedByEmail || null,
      status: email.status || 'active',
      invitedAt: email.invitedAt || null,
      firstAccessedAt: email.firstAccessedAt || null,
      createdAt: new Date(),
    };
    this.vaultAuthorizedEmails.set(id, newEmail);
    return newEmail;
  }

  async updateVaultAuthorizedEmail(id: string, updates: Partial<VaultAuthorizedEmail>): Promise<VaultAuthorizedEmail> {
    const email = this.vaultAuthorizedEmails.get(id);
    if (!email) throw new Error("Vault authorized email not found");
    const updated = { ...email, ...updates };
    this.vaultAuthorizedEmails.set(id, updated);
    return updated;
  }

  async deleteVaultAuthorizedEmail(id: string): Promise<void> {
    this.vaultAuthorizedEmails.delete(id);
  }

  // Vault Access Log operations
  async createVaultAccessLog(log: InsertVaultAccessLog): Promise<VaultAccessLog> {
    const id = randomUUID();
    const newLog: VaultAccessLog = {
      id,
      vaultShareId: log.vaultShareId,
      accessorEmail: log.accessorEmail || null,
      accessTokenId: log.accessTokenId || null,
      eventType: log.eventType,
      fileId: log.fileId || null,
      ipAddress: log.ipAddress || null,
      userAgent: log.userAgent || null,
      timestamp: new Date(),
    };
    this.vaultAccessLogs.set(id, newLog);
    return newLog;
  }

  async getVaultAccessLogs(shareId: string): Promise<VaultAccessLog[]> {
    return Array.from(this.vaultAccessLogs.values()).filter(
      val => val.vaultShareId === shareId
    );
  }

  // Backwards compatibility - Vault-Lender relationship operations
  async getVaultLenders(vaultId: string): Promise<VaultLender[]> {
    // Map vault shares to old vault lender format
    const shares = await this.getVaultShares(vaultId);
    return shares.filter(s => s.shareType === 'lender' && s.lenderId);
  }

  async addLenderToVault(vaultLender: InsertVaultLender): Promise<VaultLender> {
    // Create a vault share for backward compatibility
    const share = await this.createVaultShare({
      vaultId: vaultLender.vaultId,
      shareType: 'lender',
      lenderId: vaultLender.lenderId,
      shareName: 'Legacy Lender Share',
      ...vaultLender
    } as InsertVaultShare);
    return share;
  }

  async removeLenderFromVault(vaultId: string, lenderId: string): Promise<void> {
    // Find and remove the corresponding vault share
    const shares = await this.getVaultShares(vaultId);
    const shareToRemove = shares.find(s => s.shareType === 'lender' && s.lenderId === lenderId);
    if (shareToRemove) {
      await this.deleteVaultShare(shareToRemove.id);
    }
  }

  // File Request operations
  async getFileRequests(dealId: string): Promise<FileRequest[]> {
    return Array.from(this.fileRequests.values()).filter(
      request => request.dealId === dealId
    );
  }

  async getPendingFileRequests(dealId: string): Promise<FileRequest[]> {
    return Array.from(this.fileRequests.values()).filter(
      request => request.dealId === dealId && request.status === "pending"
    );
  }

  async createFileRequest(request: InsertFileRequest): Promise<FileRequest> {
    const id = randomUUID();
    const currentUser = Array.from(this.users.values())[0]; // Get first user as requestedBy
    const newRequest: FileRequest = {
      id,
      dealId: request.dealId,
      requestedBy: currentUser?.id || request.requestedBy,
      requestedFrom: request.requestedFrom || null,
      requestedFromEmail: request.requestedFromEmail,
      requestedFromName: request.requestedFromName || null,
      documentTypeIds: request.documentTypeIds,
      emailBody: request.emailBody || null,
      status: request.status || "pending",
      fulfilledFileId: request.fulfilledFileId || null,
      requestedAt: new Date(),
      fulfilledAt: request.fulfilledAt || null,
      dueDate: request.dueDate || null,
    };
    this.fileRequests.set(id, newRequest);
    return newRequest;
  }

  async updateFileRequest(id: string, updates: Partial<FileRequest>): Promise<FileRequest> {
    const request = this.fileRequests.get(id);
    if (!request) throw new Error("File request not found");
    const updated = { ...request, ...updates };
    this.fileRequests.set(id, updated);
    return updated;
  }

  async fulfillFileRequest(id: string, fileId: string): Promise<void> {
    const request = this.fileRequests.get(id);
    if (!request) throw new Error("File request not found");
    request.status = "fulfilled";
    request.fulfilledFileId = fileId;
    request.fulfilledAt = new Date();
    this.fileRequests.set(id, request);
  }

  // Document types (using in-memory list)
  async getAllDocumentTypes(): Promise<DocumentType[]> {
    // Map the in-memory document types to match the DocumentType schema
    const types = await this.getDocumentTypes();
    return types as DocumentType[];
  }
  
  async getDocumentTypes(): Promise<Array<{ id: number; documentType: string; documentScope: string }>> {
    return [
      // Borrower scope (sponsor-related)
      { id: 1, documentType: "Financial Statements", documentScope: "borrower" },
      { id: 2, documentType: "Bank Statements", documentScope: "borrower" },
      { id: 3, documentType: "Tax Returns", documentScope: "borrower" },
      { id: 4, documentType: "Personal Financial Statement", documentScope: "borrower" },
      { id: 5, documentType: "Entity Documents", documentScope: "borrower" },
      { id: 6, documentType: "Background Check", documentScope: "borrower" },
      { id: 7, documentType: "Resume/Bio", documentScope: "borrower" },
      { id: 8, documentType: "Property Schedule", documentScope: "borrower" },
      
      // Deal scope
      { id: 9, documentType: "Current Rent Roll", documentScope: "deal" },
      { id: 10, documentType: "Operating Statements", documentScope: "deal" },
      { id: 11, documentType: "Purchase Agreement", documentScope: "deal" },
      { id: 12, documentType: "Title Report", documentScope: "deal" },
      { id: 13, documentType: "Survey", documentScope: "deal" },
      { id: 14, documentType: "Environmental Report", documentScope: "deal" },
      { id: 15, documentType: "Appraisal", documentScope: "deal" },
      { id: 16, documentType: "Property Condition Report", documentScope: "deal" },
      { id: 17, documentType: "Insurance Documents", documentScope: "deal" },
      { id: 18, documentType: "Leases", documentScope: "deal" },
      { id: 19, documentType: "Property Tax Bills", documentScope: "deal" },
      { id: 20, documentType: "Utility Bills", documentScope: "deal" },
      { id: 21, documentType: "Property Photos", documentScope: "deal" },
      { id: 22, documentType: "Site Plan", documentScope: "deal" },
      { id: 23, documentType: "Floor Plans", documentScope: "deal" },
      { id: 24, documentType: "Zoning Documents", documentScope: "deal" },
      { id: 25, documentType: "Certificate of Occupancy", documentScope: "deal" },
      { id: 26, documentType: "Service Contracts", documentScope: "deal" },
      { id: 27, documentType: "Capital Improvements", documentScope: "deal" },
      { id: 28, documentType: "Market Studies", documentScope: "deal" },
      
      // Deal book scope (marketing materials)
      { id: 29, documentType: "Offering Memorandum", documentScope: "deal_book" },
      { id: 30, documentType: "Executive Summary", documentScope: "deal_book" },
      { id: 31, documentType: "Investment Highlights", documentScope: "deal_book" },
      { id: 32, documentType: "Market Analysis", documentScope: "deal_book" },
      { id: 33, documentType: "Property Brochure", documentScope: "deal_book" },
      { id: 34, documentType: "Confidentiality Agreement", documentScope: "deal_book" },
      { id: 35, documentType: "Lender Presentation", documentScope: "deal_book" },
      { id: 36, documentType: "Sources and Uses", documentScope: "deal_book" },
      { id: 37, documentType: "Pro Forma", documentScope: "deal_book" },
      { id: 38, documentType: "Debt Service Coverage", documentScope: "deal_book" },
      { id: 39, documentType: "Sensitivity Analysis", documentScope: "deal_book" },
      { id: 40, documentType: "Exit Strategy", documentScope: "deal_book" }
    ];
  }

  // Placement operations
  async getPlacementsByDeal(dealId: string): Promise<Placement[]> {
    return Array.from(this.placements.values()).filter(
      placement => placement.dealId === dealId
    );
  }
  
  async getPlacementsByLender(lenderId: string): Promise<Placement[]> {
    return Array.from(this.placements.values()).filter(
      placement => placement.lenderId === lenderId
    );
  }
  
  async getPlacement(id: string): Promise<Placement | undefined> {
    return this.placements.get(id);
  }
  
  async createPlacement(placement: InsertPlacement): Promise<Placement> {
    const id = randomUUID();
    const newPlacement: Placement = {
      id,
      dealId: placement.dealId,
      lenderId: placement.lenderId,
      lenderContactId: placement.lenderContactId,
      lenderProgramId: placement.lenderProgramId || null,
      description: placement.description || null,
      status: placement.status,
      lenderStatus: placement.lenderStatus || null,
      lenderInterested: placement.lenderInterested || null,
      placementType: placement.placementType || null,
      outreachSource: placement.outreachSource || null,
      outreachDate: placement.outreachDate || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.placements.set(id, newPlacement);
    return newPlacement;
  }
  
  async updatePlacement(id: string, updates: Partial<Placement>): Promise<Placement> {
    const placement = this.placements.get(id);
    if (!placement) throw new Error("Placement not found");
    const updated = { ...placement, ...updates, updatedAt: new Date() };
    this.placements.set(id, updated);
    return updated;
  }
  
  async deletePlacement(id: string): Promise<void> {
    this.placements.delete(id);
  }
  
  async getDealsByLender(lenderId: string): Promise<Deal[]> {
    // Get unique deal IDs from placements for this lender
    const lenderPlacements = await this.getPlacementsByLender(lenderId);
    
    if (lenderPlacements.length === 0) {
      return [];
    }
    
    // Get unique deal IDs
    const dealIds = [...new Set(lenderPlacements.map(p => p.dealId))];
    
    // Fetch the deals
    const dealsWithIds: Deal[] = [];
    for (const dealId of dealIds) {
      const deal = this.deals.get(dealId);
      if (deal) {
        dealsWithIds.push(deal);
      }
    }
    
    return dealsWithIds;
  }

  // Get all borrower-scoped files for a specific sponsor (MemStorage version)
  async getFilesBySponsor(sponsorId: string): Promise<FileWithReferences[]> {
    // Get all deals for this sponsor
    const sponsorDeals = Array.from(this.deals.values()).filter(d => d.sponsorId === sponsorId);
    
    if (sponsorDeals.length === 0) {
      return [];
    }
    
    const dealIds = new Set(sponsorDeals.map(d => d.id));
    
    // Get all files with borrower scope that are in these deals
    const sponsorFiles: FileWithReferences[] = [];
    const allFiles = await this.getAllFiles();
    
    for (const file of allFiles) {
      // Check if file is in any of the sponsor's deals and has borrower scope
      const isInSponsorDeal = file.dealIds.some(dealId => dealIds.has(dealId));
      const isBorrowerScope = file.documentScope === 'borrower' || 
                             (file.documentType && (file.documentType.includes('Sponsor') || file.documentType.includes('PFS')));
      
      if (isInSponsorDeal && isBorrowerScope) {
        sponsorFiles.push(file);
      }
    }
    
    return sponsorFiles;
  }

  // Get sponsor files grouped by document type (MemStorage version)
  async getSponsorFilesGroupedByType(sponsorId: string): Promise<Map<string, FileWithReferences[]>> {
    const sponsorFiles = await this.getFilesBySponsor(sponsorId);
    
    const groupedFiles = new Map<string, FileWithReferences[]>();
    
    for (const file of sponsorFiles) {
      const docType = file.documentType || 'Other';
      if (!groupedFiles.has(docType)) {
        groupedFiles.set(docType, []);
      }
      groupedFiles.get(docType)!.push(file);
    }
    
    return groupedFiles;
  }

  // Placement status history operations
  async createPlacementStatusHistory(history: InsertPlacementStatusHistory): Promise<PlacementStatusHistory> {
    const id = randomUUID();
    const newHistory: PlacementStatusHistory = {
      id,
      placementId: history.placementId,
      dealId: history.dealId,
      lenderId: history.lenderId,
      previousStatus: history.previousStatus || null,
      newStatus: history.newStatus,
      changedAt: history.changedAt || new Date(),
      changedBy: history.changedBy || null,
      isRead: history.isRead || false,
    };
    this.placementStatusHistory.set(id, newHistory);
    return newHistory;
  }

  async getPlacementNotificationsByDeal(dealId: string): Promise<PlacementStatusHistory[]> {
    const notifications = Array.from(this.placementStatusHistory.values())
      .filter(h => h.dealId === dealId)
      .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());
    
    // Enrich with lender data
    const enrichedNotifications = await Promise.all(
      notifications.map(async (notification) => {
        const lender = this.lenders.get(notification.lenderId);
        return {
          ...notification,
          lender
        };
      })
    );
    
    return enrichedNotifications;
  }

  async markNotificationsAsRead(dealId: string): Promise<void> {
    for (const [id, history] of this.placementStatusHistory.entries()) {
      if (history.dealId === dealId && !history.isRead) {
        this.placementStatusHistory.set(id, { ...history, isRead: true });
      }
    }
  }
}

import { db } from "./db";
import { companySettings, files, folders, deals, dealMembers, users, activities, vaults, tasks, taskSections, taskComments, taskAttachments, taskHistory, fileDeals, fileVaults, fileFolders, fileEntities, emails, emailReferences, emailAttachments, sponsors, lenders, lenderPrograms, lenderContacts, sponsorContacts, dealLenders, fileRequests, documentTypes, placements, placementStatusHistory, vaultShares, vaultAccessTokens, vaultAuthorizedEmails, vaultAccessLogs, customGroups, pulseItems, recentTerms } from "@shared/schema";
import { eq, sql, and, desc, ne, or, inArray, like, arrayContains } from "drizzle-orm";

// PostgreSQL-backed storage implementation
export class PostgreSQLStorage implements IStorage {
  // Company settings operations
  async getCompanySettings(): Promise<CompanySettings | undefined> {
    const result = await db.select().from(companySettings);
    return result[0];
  }

  async updateCompanySettings(updates: Partial<CompanySettings>): Promise<CompanySettings> {
    const existing = await this.getCompanySettings();
    if (!existing) {
      throw new Error('Company settings not initialized');
    }
    const result = await db
      .update(companySettings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(companySettings.id, existing.id))
      .returning();
    return result[0];
  }

  async initializeCompanySettings(settings: InsertCompanySettings): Promise<CompanySettings> {
    const existing = await this.getCompanySettings();
    if (existing) {
      return existing;
    }
    const result = await db.insert(companySettings).values(settings).returning();
    return result[0];
  }
  
  // User operations
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  // Deal operations
  async getAllDeals(): Promise<Deal[]> {
    return await db.select().from(deals);
  }

  // Optimized method to get all deals with file counts in a single query
  async getAllDealsWithFileCounts(): Promise<Array<Deal & { fileCount: number }>> {
    const result = await db
      .select({
        deal: deals,
        fileCount: sql<number>`count(distinct ${files.id})::int`.as('fileCount')
      })
      .from(deals)
      .leftJoin(fileDeals, eq(deals.id, fileDeals.dealId))
      .leftJoin(files, and(
        eq(fileDeals.fileId, files.id),
        ne(files.type, 'folder')  // Exclude folders from count
      ))
      .groupBy(deals.id);
    
    return result.map(row => ({
      ...row.deal,
      fileCount: row.fileCount || 0
    }));
  }
  
  async getDealsWithFullDetails() {
    // Get all deals with sponsor info, team members, and placement counts
    const dealsQuery = db
      .select({
        id: deals.id,
        name: deals.name,
        address: deals.address,
        addressStreet: deals.addressStreet,
        addressCity: deals.addressCity,
        addressState: deals.addressState,
        addressZip: deals.addressZip,
        status: deals.status,
        loanAmount: deals.loanAmount,
        loanType: deals.loanType,
        transactionType: deals.transactionType,
        assetType: deals.assetType,
        sponsorId: deals.sponsorId,
        imageUrl: deals.imageUrl,
        lastUpdated: deals.lastUpdated,
        fileCount: deals.fileCount,
        createdBy: deals.createdBy,
        sponsorName: sponsors.name,
        sponsorCompany: sponsors.company,
      })
      .from(deals)
      .leftJoin(sponsors, eq(sponsors.id, deals.sponsorId))
      .orderBy(desc(deals.lastUpdated));

    const dealsData = await dealsQuery;
    
    // Get team members for all deals
    const teamMembersQuery = db
      .select({
        dealId: dealMembers.dealId,
        userId: dealMembers.userId,
        role: dealMembers.role,
        userName: users.name,
        userAvatar: users.avatar,
      })
      .from(dealMembers)
      .innerJoin(users, eq(users.id, dealMembers.userId));
      
    const teamMembers = await teamMembersQuery;
    
    // Get placement counts for all deals
    const placementCounts = await db
      .select({
        dealId: placements.dealId,
        count: sql<number>`COUNT(*)::int`.as('count')
      })
      .from(placements)
      .groupBy(placements.dealId);
      
    // Group team members by deal
    const teamMembersByDeal = teamMembers.reduce((acc: any, member) => {
      if (!acc[member.dealId]) acc[member.dealId] = [];
      acc[member.dealId].push({
        userId: member.userId,
        name: member.userName,
        avatar: member.userAvatar,
        role: member.role
      });
      return acc;
    }, {});
    
    // Group placement counts by deal
    const placementCountsByDeal = placementCounts.reduce((acc: any, item) => {
      acc[item.dealId] = item.count;
      return acc;
    }, {});
    
    // Combine all data
    return dealsData.map(deal => ({
      ...deal,
      teamMembers: teamMembersByDeal[deal.id] || [],
      placementCount: placementCountsByDeal[deal.id] || 0,
      // Add task count placeholder - will be 0 for now
      taskCount: 0
    }));
  }

  async getDeal(id: string): Promise<Deal | undefined> {
    const result = await db.select().from(deals).where(eq(deals.id, id));
    return result[0];
  }

  async createDeal(deal: InsertDeal): Promise<Deal> {
    console.log('[DEAL CREATION] Creating new deal with data:', deal);
    
    // Create the deal first
    const result = await db.insert(deals).values(deal).returning();
    const newDeal = result[0];
    
    console.log('[DEAL CREATION] Deal created successfully:', newDeal.id, newDeal.name);
    
    // Auto-generate sample data for testing AI file recommendations
    try {
      const DEFAULT_USER_ID = 'f16aed57-3e58-4788-a1e4-3358eb01845e';
      const uploadedBy = deal.createdBy || DEFAULT_USER_ID;
      
      console.log('[DEAL CREATION] Starting sample data generation for deal:', newDeal.id);
      
      // 1. Create a sample email
      const emailData = {
        sender: 'michael.chen@amperecapital.com',
        senderName: 'Michael Chen',
        recipients: ['dave@levhq.com'],
        subject: `Property Analysis - ${newDeal.address || newDeal.name}`,
        body: `Please find attached the initial analysis for the property at ${newDeal.address || newDeal.name}. This property shows strong potential for value-add opportunities through strategic repositioning.`,
        receivedAt: new Date(),
        isRead: false,
        importance: 'normal' as const,
        ownerId: uploadedBy
      };
      
      console.log('[DEAL CREATION] Creating sample email...');
      const emailResult = await db.insert(emails).values(emailData).returning();
      const newEmail = emailResult[0];
      console.log('[DEAL CREATION] Sample email created:', newEmail.id);
      
      // 2. Create a sample file attached to that email
      const fileData = {
        name: `Initial_Analysis_${newDeal.name?.replace(/\s+/g, '_') || 'Property'}.pdf`,
        type: 'pdf',
        size: 450000, // ~450KB
        uploadedBy: uploadedBy,
        lastModified: new Date(),
        documentTypeId: 20, // Offering Memorandum (OM) / Project Overview type
        documentScope: 'deal' as const, // Deal-specific document
        source: 'email' as const,
        emailId: newEmail.id,
        teamAccess: 'shared' as const,
        aiConfidenceScore: 0.92,
        isUnread: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      console.log('[DEAL CREATION] Creating sample file...');
      const fileResult = await db.insert(files).values(fileData).returning();
      const newFile = fileResult[0];
      console.log('[DEAL CREATION] Sample file created:', newFile.id, newFile.name);
      
      // 3. Create the fileDeals entry with AI metadata
      const fileDealData = {
        fileId: newFile.id,
        dealId: newDeal.id,
        addedBy: uploadedBy,
        addedAt: new Date(),
        addedByAI: true,
        aiReason: `Document mentions property at ${newDeal.address || newDeal.name}. Contains financial analysis and property details relevant to this deal.`,
        aiConfidence: '0.92',
        userAction: 'pending' as const
      };
      
      console.log('[DEAL CREATION] Creating file-deal association...');
      await db.insert(fileDeals).values(fileDealData);
      
      console.log(`[DEAL CREATION] Successfully auto-generated sample email and AI-suggested file for deal: ${newDeal.name}`);
    } catch (error) {
      // If sample data generation fails, don't fail the deal creation
      console.error('[DEAL CREATION] Failed to generate sample data. Error details:', error);
      if (error instanceof Error) {
        console.error('[DEAL CREATION] Error message:', error.message);
        console.error('[DEAL CREATION] Error stack:', error.stack);
      }
    }
    
    return newDeal;
  }

  async updateDeal(id: string, updates: Partial<Deal>): Promise<Deal> {
    const result = await db
      .update(deals)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(deals.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error(`Deal ${id} not found`);
    }
    return result[0];
  }

  // Deal member operations
  async getDealMembers(dealId: string): Promise<DealMember[]> {
    return await db.select().from(dealMembers).where(eq(dealMembers.dealId, dealId));
  }

  async addDealMember(member: InsertDealMember): Promise<DealMember> {
    // Check if member already exists
    const existing = await db
      .select()
      .from(dealMembers)
      .where(and(
        eq(dealMembers.dealId, member.dealId),
        eq(dealMembers.userId, member.userId)
      ));
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    const result = await db.insert(dealMembers).values(member).returning();
    return result[0];
  }

  async removeDealMember(dealId: string, userId: string): Promise<void> {
    await db
      .delete(dealMembers)
      .where(and(
        eq(dealMembers.dealId, dealId),
        eq(dealMembers.userId, userId)
      ));
  }

  async isDealMember(dealId: string, userId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(dealMembers)
      .where(and(
        eq(dealMembers.dealId, dealId),
        eq(dealMembers.userId, userId)
      ));
    return result.length > 0;
  }

  async getAllDealsByUser(userId: string): Promise<Deal[]> {
    const result = await db
      .select({ deal: deals })
      .from(dealMembers)
      .innerJoin(deals, eq(dealMembers.dealId, deals.id))
      .where(eq(dealMembers.userId, userId));
    
    return result.map(r => r.deal);
  }

  // Document Type operations
  async getAllDocumentTypes(): Promise<DocumentType[]> {
    return await db.select().from(documentTypes).orderBy(documentTypes.documentType);
  }

  // Folder operations
  async getAllFolders(): Promise<Folder[]> {
    return await db.select().from(folders);
  }

  async getFoldersByDeal(dealId: string): Promise<Folder[]> {
    return await db.select().from(folders).where(eq(folders.dealId, dealId));
  }

  async getFolder(id: string): Promise<Folder | undefined> {
    const result = await db.select().from(folders).where(eq(folders.id, id));
    return result[0];
  }

  async createFolder(folder: InsertFolder): Promise<Folder> {
    const result = await db.insert(folders).values(folder).returning();
    return result[0];
  }

  async updateFolder(id: string, updates: Partial<Folder>): Promise<Folder> {
    const result = await db.update(folders)
      .set({
        ...updates,
        updatedAt: sql`NOW()`
      })
      .where(eq(folders.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error(`Folder with id ${id} not found`);
    }
    return result[0];
  }

  async deleteFolder(id: string): Promise<void> {
    // Check if folder has any subfolders
    const subfolders = await db.select().from(folders).where(eq(folders.parentId, id));
    if (subfolders.length > 0) {
      throw new Error(`Cannot delete folder ${id}: contains ${subfolders.length} subfolders`);
    }

    await db.delete(folders).where(eq(folders.id, id));
  }

  // File operations
  async getAllFiles(): Promise<FileWithReferences[]> {
    // Get all files with email and document type data
    const allFiles = await db
      .select({
        file: files,
        email: emails,
        documentType: documentTypes
      })
      .from(files)
      .leftJoin(emails, eq(files.emailId, emails.id))
      .leftJoin(documentTypes, eq(files.documentTypeId, documentTypes.id));
    
    // Get all file-deal relationships with AI data
    const allFileDeals = await db.select().from(fileDeals);
    
    // Create a map to group file-deal relationships by file ID
    const fileDealMap = new Map<string, FileDeal[]>();
    
    for (const fileDeal of allFileDeals) {
      if (!fileDealMap.has(fileDeal.fileId)) {
        fileDealMap.set(fileDeal.fileId, []);
      }
      fileDealMap.get(fileDeal.fileId)!.push(fileDeal);
    }
    
    // Return unique files with all their deal associations
    const result: FileWithReferences[] = allFiles.map(({ file, email, documentType }) => {
      const fileDealsForFile = fileDealMap.get(file.id) || [];
      
      return {
        ...file,
        // Include the document type name and scope for UI display
        documentType: documentType?.documentType || null,
        documentScope: documentType?.documentScope || null,
        // Array of all associated deal IDs
        dealIds: fileDealsForFile.map(fd => fd.dealId),
        // Entity references for future expansion
        entityReferences: fileDealsForFile.map(fd => ({
          entityType: 'deal' as const,
          entityId: fd.dealId,
          addedAt: fd.addedAt,
          addedBy: fd.addedBy,
          context: {
            addedByAI: fd.addedByAI || false,
            aiReason: fd.aiReason,
            aiConfidence: fd.aiConfidence,
            userAction: fd.userAction,
          }
        })),
        // Email metadata if file came from email
        emailMetadata: email ? {
          emailId: file.emailId!,
          sender: email.sender,
          senderName: email.senderName || '',
          receivedAt: email.receivedAt
        } : null
      };
    });
    
    return result;
  }

  async getFilesByDeal(dealId: string): Promise<FileWithDeal[]> {
    // Join files with fileDeals, emails, document types, and folders to get complete file data
    const result = await db
      .select({
        file: files,
        email: emails,
        fileDeal: fileDeals,
        documentType: documentTypes,
        fileFolder: fileFolders,
        folder: folders
      })
      .from(files)
      .innerJoin(fileDeals, eq(files.id, fileDeals.fileId))
      .leftJoin(emails, eq(files.emailId, emails.id))
      .leftJoin(documentTypes, eq(files.documentTypeId, documentTypes.id))
      .leftJoin(fileFolders, and(
        eq(fileFolders.fileId, files.id),
        eq(fileFolders.dealId, dealId)
      ))
      .leftJoin(folders, eq(folders.id, fileFolders.folderId))
      .where(eq(fileDeals.dealId, dealId));
    
    return result.map(({ file, email, fileDeal, documentType, fileFolder, folder }): FileWithDeal => ({
      ...file,
      // Include the document type name for UI display
      documentType: documentType?.documentType || null,
      dealId: fileDeal.dealId,
      // Include folder information if file is in a folder
      folderId: fileFolder?.folderId || null,
      folder: folder || null,
      // Email sender information
      emailSender: email?.sender || null,
      emailSenderName: email?.senderName || null,
      // AI recommendation information
      addedByAI: fileDeal.addedByAI || false,
      aiReason: fileDeal.aiReason || null,
      aiConfidence: fileDeal.aiConfidence || null,
      userAction: fileDeal.userAction || null
    }));
  }

  async getFilesByFolder(folderId: string): Promise<FileWithDeal[]> {
    // For now, return empty array - would need file-folder junction table
    // This will be implemented once fileFolders table is created
    return [];
  }

  async getFile(id: string): Promise<FileWithReferences | undefined> {
    // Get file with email and document type data
    const result = await db
      .select({
        file: files,
        email: emails,
        documentType: documentTypes
      })
      .from(files)
      .leftJoin(emails, eq(files.emailId, emails.id))
      .leftJoin(documentTypes, eq(files.documentTypeId, documentTypes.id))
      .where(eq(files.id, id));
    
    if (!result[0]) {
      return undefined;
    }
    
    const { file, email, documentType } = result[0];
    
    // Get all file-deal relationships with AI data
    const fileDealsResult = await db
      .select()
      .from(fileDeals)
      .where(eq(fileDeals.fileId, id));
    
    return {
      ...file,
      // Include the document type name for UI display
      documentType: documentType?.documentType || null,
      // Array of all associated deal IDs
      dealIds: fileDealsResult.map(fd => fd.dealId),
      // Entity references for future expansion
      entityReferences: fileDealsResult.map(fd => ({
        entityType: 'deal' as const,
        entityId: fd.dealId,
        addedAt: fd.addedAt,
        addedBy: fd.addedBy,
        context: {
          addedByAI: fd.addedByAI || false,
          aiReason: fd.aiReason,
          aiConfidence: fd.aiConfidence,
          userAction: fd.userAction,
        }
      })),
      // Email metadata if file came from email
      emailMetadata: email ? {
        emailId: file.emailId!,
        sender: email.sender,
        senderName: email.senderName || '',
        receivedAt: email.receivedAt
      } : null
    };
  }

  async createFile(file: InsertFile): Promise<File> {
    const result = await db.insert(files).values(file).returning();
    return result[0];
  }

  async updateFile(id: string, updates: Partial<File>): Promise<File> {
    const result = await db.update(files)
      .set({
        ...updates,
        lastModified: sql`NOW()`
      })
      .where(eq(files.id, id))
      .returning();
    
    if (!result[0]) {
      throw new Error(`File with id ${id} not found`);
    }
    return result[0];
  }

  async deleteFile(id: string): Promise<void> {
    // Delete file-deal relationships first
    await db.delete(fileDeals).where(eq(fileDeals.fileId, id));
    
    const result = await db.delete(files).where(eq(files.id, id)).returning();
    if (!result[0]) {
      throw new Error(`File with id ${id} not found`);
    }
  }

  // Removed updateFileContent method - content storage no longer supported
  
  // File-Deal relationship operations
  async addFileToDeal(fileId: string, dealId: string, addedBy?: string, aiData?: {
    addedByAI: boolean;
    aiReason?: string;
    aiConfidence?: number;
  }): Promise<FileDeal> {
    const result = await db.insert(fileDeals).values({
      fileId,
      dealId,
      addedBy: addedBy || null,
      addedAt: new Date(),
      addedByAI: aiData?.addedByAI || false,
      aiReason: aiData?.aiReason || null,
      aiConfidence: aiData?.aiConfidence?.toString() || null,
      userAction: aiData?.addedByAI ? 'pending' : null
    }).returning();
    return result[0];
  }
  
  async removeFileFromDeal(fileId: string, dealId: string): Promise<void> {
    await db.delete(fileDeals)
      .where(and(
        eq(fileDeals.fileId, fileId),
        eq(fileDeals.dealId, dealId)
      ));
  }

  async addFileToFolder(fileId: string, folderId: string, dealId: string): Promise<void> {
    // First check if the relationship already exists
    const existing = await db.select().from(fileFolders)
      .where(and(
        eq(fileFolders.fileId, fileId),
        eq(fileFolders.folderId, folderId),
        eq(fileFolders.dealId, dealId)
      ));

    if (existing.length === 0) {
      await db.insert(fileFolders).values({
        fileId,
        folderId, 
        dealId,
        addedBy: "f16aed57-3e58-4788-a1e4-3358eb01845e" // Default user
      });
    }
  }
  
  async getFileDeals(fileId: string): Promise<FileDeal[]> {
    return await db.select()
      .from(fileDeals)
      .where(eq(fileDeals.fileId, fileId));
  }
  
  async getDealFiles(dealId: string): Promise<FileDeal[]> {
    return await db.select()
      .from(fileDeals)
      .where(eq(fileDeals.dealId, dealId));
  }
  
  // File-Vault relationship operations
  async addFileToVault(fileId: string, vaultId: string, folderId?: string | null, addedBy?: string, aiData?: {
    addedByAI: boolean;
    aiReason?: string;
    aiConfidence?: number;
  }): Promise<FileVault> {
    const result = await db.insert(fileVaults).values({
      fileId,
      vaultId,
      folderId: folderId || null,
      addedBy: addedBy || null,
      addedAt: new Date(),
      addedByAI: aiData?.addedByAI || false,
      aiReason: aiData?.aiReason || null,
      aiConfidence: aiData?.aiConfidence?.toString() || null
    }).returning();
    return result[0];
  }
  
  async removeFileFromVault(fileId: string, vaultId: string): Promise<void> {
    await db.delete(fileVaults)
      .where(and(
        eq(fileVaults.fileId, fileId),
        eq(fileVaults.vaultId, vaultId)
      ));
  }

  async updateFileVaultFolder(fileId: string, vaultId: string, folderId: string | null): Promise<void> {
    await db.update(fileVaults)
      .set({ folderId })
      .where(and(
        eq(fileVaults.fileId, fileId),
        eq(fileVaults.vaultId, vaultId)
      ));
  }
  
  async getFileVaults(fileId: string): Promise<FileVault[]> {
    return await db.select()
      .from(fileVaults)
      .where(eq(fileVaults.fileId, fileId));
  }
  
  async getVaultFiles(vaultId: string): Promise<FileVault[]> {
    return await db.select()
      .from(fileVaults)
      .where(eq(fileVaults.vaultId, vaultId));
  }
  
  async getFilesByVault(vaultId: string): Promise<FileWithDeal[]> {
    // Get vault info to get the dealId
    const vaultResult = await db.select().from(vaults).where(eq(vaults.id, vaultId));
    if (!vaultResult[0]) {
      return [];
    }
    const vault = vaultResult[0];
    
    // Get all files associated with this vault through fileVaults junction table with folder info
    const result = await db
      .select({
        file: files,
        vaultFolderId: fileVaults.folderId,
        vaultAddedByAI: fileVaults.addedByAI,
        vaultAiReason: fileVaults.aiReason,
        vaultAiConfidence: fileVaults.aiConfidence,
        email: emails,
        documentType: documentTypes,
        folder: folders
      })
      .from(files)
      .innerJoin(fileVaults, eq(files.id, fileVaults.fileId))
      .leftJoin(emails, eq(files.emailId, emails.id))
      .leftJoin(documentTypes, eq(files.documentTypeId, documentTypes.id))
      .leftJoin(folders, eq(folders.id, fileVaults.folderId))
      .where(eq(fileVaults.vaultId, vaultId));
    
    return result.map(({ file, vaultFolderId, vaultAddedByAI, vaultAiReason, vaultAiConfidence, email, documentType, folder }): FileWithDeal => ({
      ...file,
      // Include the document type ID and name for UI display
      documentTypeId: file.documentTypeId,
      documentTypeName: documentType?.documentType || null,
      dealId: vault.dealId,
      // Include folder information from fileVaults
      folderId: vaultFolderId || null,
      folder: folder || null,
      // Email sender information
      emailSender: email?.sender || null,
      emailSenderName: email?.senderName || null,
      // AI recommendation information from fileVaults
      addedByAI: vaultAddedByAI || false,
      aiReason: vaultAiReason || null,
      aiConfidence: vaultAiConfidence || null,
      userAction: null
    }));
  }
  
  async cloneFilesToVault(sourceVaultId: string, targetVaultId: string, fileIds?: string[], addedBy?: string, options?: {
    maintainFolderStructure?: boolean;
    aiReason?: string;
  }): Promise<FileVault[]> {
    // Get all files from source vault or specific files if fileIds provided
    const sourceVaultFiles = await db
      .select()
      .from(fileVaults)
      .where(
        fileIds 
          ? and(
              eq(fileVaults.vaultId, sourceVaultId),
              inArray(fileVaults.fileId, fileIds)
            )
          : eq(fileVaults.vaultId, sourceVaultId)
      );
    
    if (sourceVaultFiles.length === 0) {
      return [];
    }
    
    // Create new file-vault relationships for target vault
    const newFileVaults: FileVault[] = [];
    const insertData = sourceVaultFiles.map(sourceFile => ({
      fileId: sourceFile.fileId,
      vaultId: targetVaultId,
      folderId: options?.maintainFolderStructure ? sourceFile.folderId : null,
      addedBy: addedBy || sourceFile.addedBy,
      addedAt: new Date(),
      addedByAI: true, // Mark as AI-added since this is automated cloning
      aiReason: options?.aiReason || `Cloned from vault template during vault creation`,
      aiConfidence: '0.95' // High confidence for template-based cloning
    }));
    
    // Insert all new relationships in batch
    const result = await db.insert(fileVaults).values(insertData).returning();
    
    return result;
  }

  // Activity operations
  async getAllActivities(): Promise<Activity[]> {
    return await db.select().from(activities);
  }

  async getActivitiesByDeal(dealId: string): Promise<Activity[]> {
    return await db.select().from(activities)
      .where(eq(activities.dealId, dealId))
      .orderBy(desc(activities.timestamp));
  }

  async getActivitiesByVault(vaultId: string): Promise<Activity[]> {
    return await db.select().from(activities)
      .where(eq(activities.vaultId, vaultId))
      .orderBy(desc(activities.timestamp));
  }

  async createActivity(activityData: InsertActivity): Promise<Activity> {
    const result = await db.insert(activities).values(activityData).returning();
    return result[0];
  }

  // Vault operations
  async getAllVaults(): Promise<Vault[]> {
    return await db.select().from(vaults);
  }

  async getVaultsByDeal(dealId: string): Promise<Vault[]> {
    return await db.select().from(vaults).where(eq(vaults.dealId, dealId));
  }

  async getVaultByDeal(dealId: string): Promise<Vault | undefined> {
    const result = await db.select().from(vaults).where(eq(vaults.dealId, dealId));
    return result[0];
  }

  async createVault(vaultData: InsertVault): Promise<Vault> {
    const result = await db.insert(vaults).values(vaultData).returning();
    const vault = result[0];
    
    // Track vault creation activity
    try {
      // Get deal name for display
      const deal = await db.select().from(deals).where(eq(deals.id, vault.dealId)).limit(1);
      const dealName = deal[0]?.name || 'Unknown Deal';
      
      await this.createActivity({
        type: 'vault_created' as const,
        actorId: vault.createdBy || null,
        actorType: 'user' as const,
        actorName: 'System', // Will be updated with actual user name in routes
        targetType: 'vault' as const,
        targetId: vault.id,
        targetName: vault.name,
        dealId: vault.dealId,
        vaultId: vault.id,
        metadata: {
          dealName,
          vaultType: vault.type || 'standard'
        }
      });
    } catch (error) {
      console.error('Failed to create vault creation activity:', error);
    }
    
    return vault;
  }

  async updateVault(id: string, updates: Partial<Vault>): Promise<Vault> {
    const result = await db.update(vaults)
      .set({ ...updates, updatedAt: sql`now()` })
      .where(eq(vaults.id, id))
      .returning();
    return result[0];
  }

  // Task Section operations
  async getTaskSectionsByDeal(dealId: string): Promise<TaskSection[]> {
    return await db.select().from(taskSections).where(eq(taskSections.dealId, dealId));
  }

  async createTaskSection(section: InsertTaskSection): Promise<TaskSection> {
    const result = await db.insert(taskSections).values(section).returning();
    return result[0];
  }

  async updateTaskSection(id: string, updates: Partial<TaskSection>): Promise<TaskSection> {
    const result = await db.update(taskSections)
      .set({ ...updates, updatedAt: sql`now()` })
      .where(eq(taskSections.id, id))
      .returning();
    return result[0];
  }

  async deleteTaskSection(id: string): Promise<void> {
    await db.delete(taskSections).where(eq(taskSections.id, id));
  }

  // Task operations
  async getAllTasks(): Promise<Task[]> {
    return await db.select().from(tasks);
  }

  async getTasksByDeal(dealId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.dealId, dealId));
  }

  async getTasksBySection(sectionId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.sectionId, sectionId));
  }

  async getTask(id: string): Promise<Task | undefined> {
    const result = await db.select().from(tasks).where(eq(tasks.id, id));
    return result[0];
  }

  async createTask(task: InsertTask): Promise<Task> {
    const result = await db.insert(tasks).values(task).returning();
    return result[0];
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const result = await db.update(tasks)
      .set({ ...updates, updatedAt: sql`now()` })
      .where(eq(tasks.id, id))
      .returning();
    return result[0];
  }

  async deleteTask(id: string): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Subtask operations
  async getSubtasks(parentId: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.parentId, parentId));
  }

  // Task Comment operations
  async getTaskComments(taskId: string): Promise<TaskComment[]> {
    return await db.select().from(taskComments).where(eq(taskComments.taskId, taskId));
  }

  async createTaskComment(comment: InsertTaskComment): Promise<TaskComment> {
    const result = await db.insert(taskComments).values(comment).returning();
    return result[0];
  }

  async updateTaskComment(id: string, content: string): Promise<TaskComment> {
    const result = await db.update(taskComments)
      .set({ content, updatedAt: sql`now()` })
      .where(eq(taskComments.id, id))
      .returning();
    return result[0];
  }

  async deleteTaskComment(id: string): Promise<void> {
    await db.delete(taskComments).where(eq(taskComments.id, id));
  }

  // Task Attachment operations
  async getTaskAttachments(taskId: string): Promise<TaskAttachment[]> {
    return await db.select().from(taskAttachments).where(eq(taskAttachments.taskId, taskId));
  }

  async createTaskAttachment(attachment: InsertTaskAttachment): Promise<TaskAttachment> {
    const result = await db.insert(taskAttachments).values(attachment).returning();
    return result[0];
  }

  async deleteTaskAttachment(id: string): Promise<void> {
    await db.delete(taskAttachments).where(eq(taskAttachments.id, id));
  }

  // File Task Connections - get tasks attached to a specific file
  async getFileTaskConnections(fileId: string): Promise<Task[]> {
    const result = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        assigneeId: tasks.assigneeId,
        dealId: tasks.dealId,
        sectionId: tasks.sectionId,
        parentId: tasks.parentId,
        displayOrder: tasks.displayOrder,
        dueDate: tasks.dueDate,
        labels: tasks.labels,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt
      })
      .from(tasks)
      .innerJoin(taskAttachments, eq(tasks.id, taskAttachments.taskId))
      .where(eq(taskAttachments.fileId, fileId));
    
    return result;
  }

  // Task History operations
  async getTaskHistory(taskId: string): Promise<TaskHistory[]> {
    return await db.select().from(taskHistory).where(eq(taskHistory.taskId, taskId));
  }

  // Task Reordering operations
  async reorderSubtasks(parentId: string, subtaskIds: string[]): Promise<void> {
    // Update displayOrder for each subtask based on their position in the array
    const updates = subtaskIds.map((subtaskId, index) => 
      db.update(tasks)
        .set({ displayOrder: index })
        .where(eq(tasks.id, subtaskId))
    );
    
    // Execute all updates
    await Promise.all(updates);
  }

  async updateFileDealUserAction(fileDealId: string, action: 'accepted' | 'rejected', userId: string): Promise<void> {
    await db.update(fileDeals)
      .set({ 
        userAction: action,
        actionAt: new Date(),
        actionBy: userId
      })
      .where(eq(fileDeals.id, fileDealId));
  }

  // File-Folder relationship operations
  async addFileToFolder(fileId: string, folderId: string, dealId: string, addedBy?: string): Promise<void> {
    await db.insert(fileFolders).values({
      fileId,
      folderId,
      dealId,
      addedAt: new Date(),
      addedBy: addedBy || null
    });
  }

  async removeFileFromFolder(fileId: string, folderId: string): Promise<void> {
    await db.delete(fileFolders)
      .where(and(
        eq(fileFolders.fileId, fileId),
        eq(fileFolders.folderId, folderId)
      ));
  }

  async removeFileFromAllFolders(fileId: string, dealId: string): Promise<void> {
    await db.delete(fileFolders)
      .where(and(
        eq(fileFolders.fileId, fileId),
        eq(fileFolders.dealId, dealId)
      ));
  }

  async getFileFolders(fileId: string, dealId?: string): Promise<string[]> {
    const conditions = dealId 
      ? and(eq(fileFolders.fileId, fileId), eq(fileFolders.dealId, dealId))
      : eq(fileFolders.fileId, fileId);
    
    const result = await db.select({ folderId: fileFolders.folderId })
      .from(fileFolders)
      .where(conditions);
    
    return result.map(r => r.folderId);
  }

  async getFolderFiles(folderId: string): Promise<string[]> {
    const result = await db.select({ fileId: fileFolders.fileId })
      .from(fileFolders)
      .where(eq(fileFolders.folderId, folderId));
    
    return result.map(r => r.fileId);
  }

  // File-Entity relationship operations (Lenders & Sponsors)
  async addFileEntity(fileId: string, entityType: 'lender' | 'borrower', entityId: string, addedBy?: string): Promise<FileEntity> {
    const [newFileEntity] = await db.insert(fileEntities).values({
      fileId,
      entityType,
      entityId,
      addedBy: addedBy || null
    }).returning();
    return newFileEntity;
  }

  async removeFileEntity(fileId: string, entityType: 'lender' | 'borrower', entityId: string): Promise<void> {
    await db.delete(fileEntities)
      .where(and(
        eq(fileEntities.fileId, fileId),
        eq(fileEntities.entityType, entityType),
        eq(fileEntities.entityId, entityId)
      ));
  }

  async getFileEntities(fileId: string): Promise<FileEntity[]> {
    return await db.select()
      .from(fileEntities)
      .where(eq(fileEntities.fileId, fileId));
  }

  async getEntityFiles(entityType: 'lender' | 'borrower', entityId: string): Promise<File[]> {
    const result = await db
      .select({ 
        file: files,
        documentType: documentTypes
      })
      .from(files)
      .innerJoin(fileEntities, eq(files.id, fileEntities.fileId))
      .leftJoin(documentTypes, eq(files.documentTypeId, documentTypes.id))
      .where(and(
        eq(fileEntities.entityType, entityType),
        eq(fileEntities.entityId, entityId)
      ));
    
    return result.map(r => ({
      ...r.file,
      documentType: r.documentType?.documentType || null
    }));
  }

  // Email operations
  async getAllEmails(): Promise<Email[]> {
    return await db.select().from(emails).orderBy(desc(emails.receivedAt));
  }

  async getEmail(id: string): Promise<Email | undefined> {
    const [email] = await db.select().from(emails).where(eq(emails.id, id));
    return email;
  }

  async getEmailsByOwner(ownerId: string): Promise<Email[]> {
    return await db.select().from(emails)
      .where(eq(emails.ownerId, ownerId))
      .orderBy(desc(emails.receivedAt));
  }

  async createEmail(email: InsertEmail): Promise<Email> {
    const [newEmail] = await db.insert(emails).values(email).returning();
    return newEmail;
  }

  async updateEmail(id: string, updates: Partial<Email>): Promise<Email> {
    const [updatedEmail] = await db.update(emails)
      .set(updates)
      .where(eq(emails.id, id))
      .returning();
    return updatedEmail;
  }

  async markEmailAsRead(id: string): Promise<void> {
    await db.update(emails)
      .set({ isRead: true })
      .where(eq(emails.id, id));
  }

  // Email reference operations
  async createEmailReference(reference: InsertEmailReference): Promise<EmailReference> {
    console.log("Storage: Creating email reference with:", reference);
    try {
      const result = await db.insert(emailReferences).values(reference).returning();
      console.log("Storage: Successfully created email reference:", result[0]);
      return result[0];
    } catch (error) {
      console.error("Storage: Error creating email reference:", error);
      throw error;
    }
  }

  async getEmailReferencesByEntity(entityType: string, entityId: string): Promise<EmailReference[]> {
    return await db.select().from(emailReferences)
      .where(and(
        eq(emailReferences.entityType, entityType),
        eq(emailReferences.entityId, entityId)
      ));
  }

  async getEmailsByEntity(entityType: string, entityId: string): Promise<Email[]> {
    const references = await this.getEmailReferencesByEntity(entityType, entityId);
    if (references.length === 0) return [];
    
    const emailIds = references.map(ref => ref.emailId);
    return await db.select().from(emails)
      .where(inArray(emails.id, emailIds));
  }

  // Email attachment operations
  async getEmailAttachments(emailId: string): Promise<EmailAttachment[]> {
    return await db.select().from(emailAttachments)
      .where(eq(emailAttachments.emailId, emailId));
  }

  async createEmailAttachment(attachment: InsertEmailAttachment): Promise<EmailAttachment> {
    const [newAttachment] = await db.insert(emailAttachments)
      .values(attachment)
      .returning();
    return newAttachment;
  }

  async deleteEmailAttachment(id: string): Promise<void> {
    await db.delete(emailAttachments).where(eq(emailAttachments.id, id));
  }

  // AI recommendation operations
  async getFilesWithAIRecommendations(dealId: string): Promise<File[]> {
    const result = await db.select({
      file: files
    })
    .from(files)
    .innerJoin(fileDeals, eq(files.id, fileDeals.fileId))
    .where(and(
      eq(fileDeals.dealId, dealId),
      eq(fileDeals.addedByAI, true)
    ));
    
    return result.map(r => r.file);
  }

  async getPendingAIRecommendations(dealId: string): Promise<FileDeal[]> {
    return await db.select().from(fileDeals)
      .where(and(
        eq(fileDeals.dealId, dealId),
        eq(fileDeals.addedByAI, true),
        eq(fileDeals.userAction, 'pending')
      ));
  }

  // Sponsor operations
  async getAllSponsors(): Promise<Sponsor[]> {
    return await db.select().from(sponsors);
  }

  async getSponsor(id: string): Promise<Sponsor | undefined> {
    const result = await db.select().from(sponsors).where(eq(sponsors.id, id));
    return result[0];
  }

  async createSponsor(sponsor: InsertSponsor): Promise<Sponsor> {
    const result = await db.insert(sponsors).values(sponsor).returning();
    return result[0];
  }

  async updateSponsor(id: string, updates: Partial<Sponsor>): Promise<Sponsor> {
    const result = await db.update(sponsors)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sponsors.id, id))
      .returning();
    if (!result[0]) throw new Error("Sponsor not found");
    return result[0];
  }

  // Lender operations
  async getAllLenders(): Promise<Lender[]> {
    return await db.select().from(lenders);
  }

  // Pulse items operations
  async getAllPulseItems(): Promise<PulseItem[]> {
    return await db.select().from(pulseItems);
  }

  // Recent terms operations
  async getAllRecentTerms(): Promise<RecentTerm[]> {
    return await db.select().from(recentTerms);
  }

  async getLender(id: string): Promise<Lender | undefined> {
    const result = await db.select().from(lenders).where(eq(lenders.id, id));
    return result[0];
  }

  async createLender(lender: InsertLender): Promise<Lender> {
    const result = await db.insert(lenders).values(lender).returning();
    return result[0];
  }

  async updateLender(id: string, updates: Partial<Lender>): Promise<Lender> {
    const result = await db.update(lenders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(lenders.id, id))
      .returning();
    if (!result[0]) throw new Error("Lender not found");
    return result[0];
  }

  async filterLenders(filters: {
    locations?: string[];
    assetTypes?: string[];
    lenderTypes?: string[];
  }): Promise<EnhancedLender[]> {
    // If no filters applied, return all lenders without program details
    if (!filters.locations?.length && !filters.assetTypes?.length && !filters.lenderTypes?.length) {
      const allLenders = await db.select().from(lenders);
      return allLenders.map(lender => ({ ...lender, programDetails: undefined }));
    }
    
    // Build program filter conditions
    const programConditions = [];
    
    if (filters.locations?.length) {
      // At least one location must match (OR within locations)
      const locationConditions = filters.locations.map(location => 
        arrayContains(lenderPrograms.sponsorStates, [location])
      );
      programConditions.push(or(...locationConditions));
    }
    
    if (filters.assetTypes?.length) {
      // At least one asset type must match (OR within asset types)
      const assetTypeConditions = filters.assetTypes.map(assetType =>
        arrayContains(lenderPrograms.assetTypeNames, [assetType])
      );
      programConditions.push(or(...assetTypeConditions));
    }
    
    // Build main query with subquery for programs
    const programSubquery = db.select({ lenderId: lenderPrograms.lenderId })
      .from(lenderPrograms)
      .where(programConditions.length > 0 ? and(...programConditions) : undefined);
    
    let mainQuery = db.select().from(lenders);
    
    // Apply lender type filter if specified
    const conditions = [];
    if (filters.lenderTypes?.length) {
      conditions.push(inArray(lenders.types, filters.lenderTypes));
    }
    
    // Apply program filter if specified
    if (programConditions.length > 0) {
      conditions.push(inArray(lenders.id, programSubquery));
    }
    
    if (conditions.length > 0) {
      mainQuery = mainQuery.where(and(...conditions));
    }
    
    const filteredLenders = await mainQuery;
    
    // For each filtered lender, collect program details that match the filters
    const enhancedLenders: EnhancedLender[] = [];
    
    for (const lender of filteredLenders) {
      // Get all programs for this lender that match the filters
      let programQuery = db.select().from(lenderPrograms)
        .where(eq(lenderPrograms.lenderId, lender.id));
      
      // Apply the same program filters to get matching programs
      if (programConditions.length > 0) {
        programQuery = programQuery.where(and(...programConditions));
      }
      
      const matchingPrograms = await programQuery;
      
      if (!filters.locations?.length && !filters.assetTypes?.length) {
        // If only lender type filter, no program details needed
        enhancedLenders.push({ ...lender, programDetails: undefined });
      } else if (matchingPrograms.length > 0) {
        // Collect filtered data from matching programs
        const filteredStates = new Set<string>();
        const filteredAssetTypes = new Set<string>();
        let minLoanAmount: string | null = null;
        let maxLoanAmount: string | null = null;
        
        matchingPrograms.forEach(program => {
          // Collect only the filtered states (those that match the filter)
          if (filters.locations?.length && program.sponsorStates) {
            filters.locations.forEach(filterLocation => {
              if (program.sponsorStates!.includes(filterLocation)) {
                filteredStates.add(filterLocation);
              }
            });
          }
          
          // Collect only the filtered asset types (those that match the filter)
          if (filters.assetTypes?.length && program.assetTypeNames) {
            filters.assetTypes.forEach(filterAssetType => {
              if (program.assetTypeNames!.includes(filterAssetType)) {
                filteredAssetTypes.add(filterAssetType);
              }
            });
          }
          
          // Collect loan amount range (use the widest range from all matching programs)
          if (program.minLoanAmount) {
            if (!minLoanAmount || parseFloat(program.minLoanAmount) < parseFloat(minLoanAmount)) {
              minLoanAmount = program.minLoanAmount;
            }
          }
          if (program.maxLoanAmount) {
            if (!maxLoanAmount || parseFloat(program.maxLoanAmount) > parseFloat(maxLoanAmount)) {
              maxLoanAmount = program.maxLoanAmount;
            }
          }
        });
        
        enhancedLenders.push({
          ...lender,
          programDetails: {
            filteredStates: Array.from(filteredStates),
            filteredAssetTypes: Array.from(filteredAssetTypes),
            loanAmountRange: {
              min: minLoanAmount,
              max: maxLoanAmount
            }
          }
        });
      }
    }
    
    return enhancedLenders;
  }

  // Lender Program operations
  async getLenderPrograms(lenderId: string): Promise<LenderProgram[]> {
    return await db.select().from(lenderPrograms)
      .where(eq(lenderPrograms.lenderId, lenderId));
  }

  async getLenderProgram(id: string): Promise<LenderProgram | undefined> {
    const result = await db.select().from(lenderPrograms).where(eq(lenderPrograms.id, id));
    return result[0];
  }

  async createLenderProgram(program: InsertLenderProgram): Promise<LenderProgram> {
    const result = await db.insert(lenderPrograms).values(program).returning();
    return result[0];
  }

  async updateLenderProgram(id: string, updates: Partial<LenderProgram>): Promise<LenderProgram> {
    const result = await db.update(lenderPrograms)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(lenderPrograms.id, id))
      .returning();
    if (!result[0]) throw new Error("Lender program not found");
    return result[0];
  }

  // Lender Contact operations
  async getLenderContacts(lenderId: string): Promise<LenderContact[]> {
    return await db.select().from(lenderContacts)
      .where(eq(lenderContacts.lenderId, lenderId));
  }

  async getLenderContact(id: string): Promise<LenderContact | undefined> {
    const result = await db.select().from(lenderContacts).where(eq(lenderContacts.id, id));
    return result[0];
  }

  async createLenderContact(contact: InsertLenderContact): Promise<LenderContact> {
    const result = await db.insert(lenderContacts).values(contact).returning();
    return result[0];
  }

  async updateLenderContact(id: string, updates: Partial<LenderContact>): Promise<LenderContact> {
    const result = await db.update(lenderContacts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(lenderContacts.id, id))
      .returning();
    if (!result[0]) throw new Error("Lender contact not found");
    return result[0];
  }

  // Sponsor Contact operations
  async getSponsorContacts(sponsorId: string): Promise<SponsorContact[]> {
    return await db.select().from(sponsorContacts)
      .where(eq(sponsorContacts.sponsorId, sponsorId));
  }

  async getAllSponsorContacts(ownerId: string): Promise<SponsorContact[]> {
    return await db.select().from(sponsorContacts)
      .where(eq(sponsorContacts.ownerId, ownerId));
  }

  async createSponsorContact(contact: InsertSponsorContact): Promise<SponsorContact> {
    const result = await db.insert(sponsorContacts).values(contact).returning();
    return result[0];
  }

  async updateSponsorContact(id: string, updates: Partial<SponsorContact>): Promise<SponsorContact> {
    const result = await db.update(sponsorContacts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sponsorContacts.id, id))
      .returning();
    if (!result[0]) throw new Error("Sponsor contact not found");
    return result[0];
  }
  
  // Network page operations
  async getNetworkCompanies(ownerId: string, type?: 'all' | 'sponsor' | 'lender'): Promise<Array<Sponsor | Lender>> {
    const companies: Array<Sponsor | Lender> = [];
    
    if (type === 'all' || type === 'sponsor' || !type) {
      // Get sponsors for this owner
      const sponsorResults = await db.select().from(sponsors)
        .where(eq(sponsors.ownerId, ownerId));
      companies.push(...sponsorResults);
    }
    
    if (type === 'all' || type === 'lender' || !type) {
      // Get all lenders (global, no owner filter)
      const lenderResults = await db.select().from(lenders);
      companies.push(...lenderResults);
    }
    
    return companies;
  }
  
  async getNetworkContacts(ownerId: string, type?: 'all' | 'sponsor' | 'lender'): Promise<Array<SponsorContact | LenderContact>> {
    const contacts: Array<SponsorContact | LenderContact> = [];
    
    if (type === 'all' || type === 'sponsor' || !type) {
      // Get sponsor contacts for this owner
      const sponsorContactResults = await db.select().from(sponsorContacts)
        .where(eq(sponsorContacts.ownerId, ownerId));
      contacts.push(...sponsorContactResults);
    }
    
    if (type === 'all' || type === 'lender' || !type) {
      // Get all lender contacts (global, no owner filter)
      const lenderContactResults = await db.select().from(lenderContacts);
      contacts.push(...lenderContactResults);
    }
    
    return contacts;
  }

  // Deal-Lender relationship operations
  async getDealLenders(dealId: string): Promise<DealLender[]> {
    return await db.select().from(dealLenders).where(eq(dealLenders.dealId, dealId));
  }

  async getLenderDeals(lenderId: string): Promise<DealLender[]> {
    return await db.select().from(dealLenders).where(eq(dealLenders.lenderId, lenderId));
  }

  async addLenderToDeal(dealLender: InsertDealLender): Promise<DealLender> {
    const result = await db.insert(dealLenders).values(dealLender).returning();
    return result[0];
  }

  async updateDealLender(id: string, updates: Partial<DealLender>): Promise<DealLender> {
    const result = await db.update(dealLenders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(dealLenders.id, id))
      .returning();
    if (!result[0]) throw new Error("Deal-Lender relationship not found");
    return result[0];
  }

  async removeLenderFromDeal(dealId: string, lenderId: string): Promise<void> {
    await db.delete(dealLenders)
      .where(
        and(
          eq(dealLenders.dealId, dealId),
          eq(dealLenders.lenderId, lenderId)
        )
      );
  }

  // Vault-Lender relationship operations
  async getVaultLenders(vaultId: string): Promise<VaultLender[]> {
    return await db.select().from(vaultLenders).where(eq(vaultLenders.vaultId, vaultId));
  }

  async addLenderToVault(vaultLender: InsertVaultLender): Promise<VaultLender> {
    // Check if a vault share already exists for this lender
    const existingShare = await db.select()
      .from(vaultShares)
      .where(and(
        eq(vaultShares.vaultId, vaultLender.vaultId),
        eq(vaultShares.lenderId, vaultLender.lenderId),
        eq(vaultShares.shareType, 'lender')
      ))
      .limit(1);
    
    // If share already exists, return it
    if (existingShare[0]) {
      console.log(`Vault share already exists for lender ${vaultLender.lenderId} in vault ${vaultLender.vaultId}`);
      return existingShare[0];
    }
    
    // Get the vault to retrieve its default settings
    const [vault] = await db.select().from(vaults)
      .where(eq(vaults.id, vaultLender.vaultId));
    
    if (!vault) {
      throw new Error(`Vault ${vaultLender.vaultId} not found`);
    }
    
    // Get lender info for the share name
    const [lender] = await db.select().from(lenders)
      .where(eq(lenders.id, vaultLender.lenderId));
    
    // Create a vault share with vault defaults
    // Directly use vault defaults as they are already boolean values from the database
    const newShare = await this.createVaultShare({
      vaultId: vaultLender.vaultId,
      shareType: 'lender' as const,
      lenderId: vaultLender.lenderId,
      shareName: lender ? lender.name : 'Lender Share',
      // Copy vault defaults directly - no need for fallbacks since defaults are always set
      accessMode: vault.defaultAccessMode || 'anyone_at_org',
      canDownload: vault.defaultCanDownload,
      canUpload: vault.defaultCanUpload,
      canRequest: vault.defaultCanRequest,
      requireNda: vault.defaultRequireNda,
      watermark: vault.defaultWatermark,
      // Start as inactive - will be activated when placement status changes to "sent"
      isActive: false,
    });
    
    console.log(`Created vault share for lender ${vaultLender.lenderId} in vault ${vaultLender.vaultId}`);
    return newShare;
  }

  async removeLenderFromVault(vaultId: string, lenderId: string): Promise<void> {
    await db.delete(vaultLenders)
      .where(
        and(
          eq(vaultLenders.vaultId, vaultId),
          eq(vaultLenders.lenderId, lenderId)
        )
      );
  }

  // File Request operations
  async getFileRequests(dealId: string): Promise<FileRequest[]> {
    return await db.select().from(fileRequests).where(eq(fileRequests.dealId, dealId));
  }

  async getPendingFileRequests(dealId: string): Promise<FileRequest[]> {
    return await db.select().from(fileRequests)
      .where(
        and(
          eq(fileRequests.dealId, dealId),
          eq(fileRequests.status, "pending")
        )
      );
  }

  async createFileRequest(request: InsertFileRequest): Promise<FileRequest> {
    const result = await db.insert(fileRequests).values(request).returning();
    return result[0];
  }

  async updateFileRequest(id: string, updates: Partial<FileRequest>): Promise<FileRequest> {
    const result = await db.update(fileRequests)
      .set(updates)
      .where(eq(fileRequests.id, id))
      .returning();
    if (!result[0]) throw new Error("File request not found");
    return result[0];
  }

  async fulfillFileRequest(id: string, fileId: string): Promise<void> {
    await db.update(fileRequests)
      .set({
        status: "fulfilled",
        fulfilledFileId: fileId,
        fulfilledAt: new Date()
      })
      .where(eq(fileRequests.id, id));
  }

  // Document types (from database)
  async getDocumentTypes(): Promise<Array<{ id: number; documentType: string; documentScope: string }>> {
    const result = await db.select({
      id: documentTypes.id,
      documentType: documentTypes.documentType,
      documentScope: documentTypes.documentScope
    })
    .from(documentTypes)
    .where(eq(documentTypes.isVisible, true))
    .orderBy(documentTypes.id);
    
    return result;
  }

  // Get all borrower-scoped files for a specific sponsor across all their deals
  async getFilesBySponsor(sponsorId: string): Promise<FileWithReferences[]> {
    // First, get all deals for this sponsor
    const sponsorDeals = await db.select()
      .from(deals)
      .where(eq(deals.sponsorId, sponsorId));
    
    if (sponsorDeals.length === 0) {
      return [];
    }
    
    const dealIds = sponsorDeals.map(d => d.id);
    
    // Get all files with borrower scope that are associated with these deals
    const result = await db
      .select({
        file: files,
        email: emails,
        documentType: documentTypes,
        fileDeal: fileDeals
      })
      .from(files)
      .innerJoin(fileDeals, eq(files.id, fileDeals.fileId))
      .leftJoin(emails, eq(files.emailId, emails.id))
      .leftJoin(documentTypes, eq(files.documentTypeId, documentTypes.id))
      .where(and(
        inArray(fileDeals.dealId, dealIds),
        or(
          eq(documentTypes.documentScope, 'borrower'),
          like(documentTypes.documentType, '%Sponsor%'),
          like(documentTypes.documentType, '%PFS%')
        )
      ));
    
    // Group file-deal relationships by file ID to avoid duplicates
    const fileMap = new Map<string, { 
      file: typeof files.$inferSelect, 
      email: typeof emails.$inferSelect | null,
      documentType: typeof documentTypes.$inferSelect | null,
      fileDeals: typeof fileDeals.$inferSelect[]
    }>();
    
    for (const row of result) {
      const fileId = row.file.id;
      if (!fileMap.has(fileId)) {
        fileMap.set(fileId, {
          file: row.file,
          email: row.email,
          documentType: row.documentType,
          fileDeals: []
        });
      }
      fileMap.get(fileId)!.fileDeals.push(row.fileDeal);
    }
    
    // Convert to FileWithReferences format
    const sponsorFilesResult: FileWithReferences[] = Array.from(fileMap.values()).map(({ file, email, documentType, fileDeals: fileDealsForFile }) => ({
      ...file,
      documentType: documentType?.documentType || null,
      documentScope: documentType?.documentScope || null,
      dealIds: fileDealsForFile.map(fd => fd.dealId),
      entityReferences: fileDealsForFile.map(fd => ({
        entityType: 'deal' as const,
        entityId: fd.dealId,
        addedAt: fd.addedAt,
        addedBy: fd.addedBy,
        context: {
          addedByAI: fd.addedByAI || false,
          aiReason: fd.aiReason,
          aiConfidence: fd.aiConfidence,
          userAction: fd.userAction,
        }
      })),
      emailMetadata: email ? {
        emailId: file.emailId!,
        sender: email.sender,
        senderName: email.senderName || '',
        receivedAt: email.receivedAt
      } : null
    }));
    
    return sponsorFilesResult;
  }

  // Get sponsor files grouped by document type
  async getSponsorFilesGroupedByType(sponsorId: string): Promise<Map<string, FileWithReferences[]>> {
    const sponsorFiles = await this.getFilesBySponsor(sponsorId);
    
    const groupedFiles = new Map<string, FileWithReferences[]>();
    
    for (const file of sponsorFiles) {
      const docType = file.documentType || 'Other';
      if (!groupedFiles.has(docType)) {
        groupedFiles.set(docType, []);
      }
      groupedFiles.get(docType)!.push(file);
    }
    
    return groupedFiles;
  }

  // Placement operations
  async getPlacementsByDeal(dealId: string): Promise<Placement[]> {
    return await db.select().from(placements)
      .where(eq(placements.dealId, dealId))
      .orderBy(desc(placements.updatedAt));
  }
  
  async getPlacementsByLender(lenderId: string): Promise<Placement[]> {
    return await db.select().from(placements)
      .where(eq(placements.lenderId, lenderId))
      .orderBy(desc(placements.updatedAt));
  }
  
  async getDealsByLender(lenderId: string): Promise<Deal[]> {
    // Get unique deal IDs from placements for this lender
    const lenderPlacements = await db.select({ dealId: placements.dealId })
      .from(placements)
      .where(eq(placements.lenderId, lenderId));
    
    if (lenderPlacements.length === 0) {
      return [];
    }
    
    // Get unique deal IDs
    const dealIds = [...new Set(lenderPlacements.map(p => p.dealId))];
    
    // Fetch the deals using inArray
    return await db.select().from(deals)
      .where(inArray(deals.id, dealIds))
      .orderBy(desc(deals.lastUpdated));
  }

  async getPlacement(id: string): Promise<Placement | undefined> {
    const [placement] = await db.select().from(placements).where(eq(placements.id, id));
    return placement;
  }

  async createPlacement(placement: InsertPlacement): Promise<Placement> {
    // Ensure we generate an ID if not provided
    const placementWithId = {
      ...placement,
      id: placement.id || crypto.randomUUID()
    };
    const [newPlacement] = await db.insert(placements).values(placementWithId).returning();
    
    // Auto-add lender to vault access when creating placement
    try {
      // Check if vault exists for this deal
      const vaultResult = await db.select()
        .from(vaults)
        .where(eq(vaults.dealId, placement.dealId))
        .limit(1);
      
      if (vaultResult[0]) {
        // Check if lender already has a vault share for this vault
        const existingShare = await db.select()
          .from(vaultShares)
          .where(and(
            eq(vaultShares.vaultId, vaultResult[0].id),
            eq(vaultShares.lenderId, placement.lenderId),
            eq(vaultShares.shareType, 'lender')
          ))
          .limit(1);
        
        // If no existing share, create one
        if (!existingShare[0]) {
          // Use addLenderToVault method which creates vault shares with defaults
          await this.addLenderToVault({
            vaultId: vaultResult[0].id,
            lenderId: placement.lenderId,
            accessGrantedAt: new Date()
          });
          console.log(`[PLACEMENT] Auto-created vault share for lender ${placement.lenderId} in vault ${vaultResult[0].id}`);
        }
      }
    } catch (error) {
      console.error('[PLACEMENT] Error auto-adding lender to vault:', error);
      // Don't fail placement creation if vault access fails
    }
    
    return newPlacement;
  }

  async updatePlacement(id: string, updates: Partial<Placement>): Promise<Placement> {
    const [updatedPlacement] = await db.update(placements)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(placements.id, id))
      .returning();
    return updatedPlacement;
  }

  async deletePlacement(id: string): Promise<void> {
    await db.delete(placements).where(eq(placements.id, id));
  }

  // Vault Share operations
  async getVaultShares(vaultId: string): Promise<VaultShare[]> {
    // Query vault_shares directly using the vault ID
    const shares = await db.select().from(vaultShares)
      .where(eq(vaultShares.vaultId, vaultId));
    
    // Get access tokens for each share
    const sharesWithTokens = await Promise.all(shares.map(async (share) => {
      const tokens = await db.select().from(vaultAccessTokens)
        .where(eq(vaultAccessTokens.vaultShareId, share.id))
        .limit(1);
      return {
        ...share,
        accessToken: tokens[0]?.accessToken || null,
      };
    }));
    
    return sharesWithTokens;
  }

  async getVaultShare(id: string): Promise<VaultShare | undefined> {
    const [share] = await db.select().from(vaultShares)
      .where(eq(vaultShares.id, id));
    
    if (!share) return undefined;
    
    const [token] = await db.select().from(vaultAccessTokens)
      .where(eq(vaultAccessTokens.vaultShareId, id))
      .limit(1);
    
    return {
      ...share,
      accessToken: token?.accessToken || null,
    };
  }

  async createVaultShare(share: InsertVaultShare): Promise<VaultShare> {
    // Create the share directly with the vault ID
    const [newShare] = await db.insert(vaultShares).values({
      ...share,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    
    // Create an access token for the share
    const [token] = await db.insert(vaultAccessTokens).values({
      vaultShareId: newShare.id,
      accessToken: crypto.randomUUID().replace(/-/g, ''),
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      createdAt: new Date(),
    }).returning();
    
    // Track vault sharing activity
    try {
      // Get vault and deal details for display
      const vault = await db.select().from(vaults).where(eq(vaults.id, share.vaultId)).limit(1);
      const vaultData = vault[0];
      
      if (vaultData) {
        const deal = await db.select().from(deals).where(eq(deals.id, vaultData.dealId)).limit(1);
        const dealData = deal[0];
        
        let targetName = '';
        let metadata: any = {
          shareType: share.shareType,
          permissionLevel: share.permissionLevel || 'view',
          dealName: dealData?.name
        };
        
        if (share.shareType === 'lender' && share.lenderId) {
          const lender = await db.select().from(lenders).where(eq(lenders.id, share.lenderId)).limit(1);
          targetName = lender[0]?.name || 'Unknown Lender';
          metadata.lenderName = targetName;
          metadata.lenderLogoUrl = lender[0]?.logoUrl || null;
          metadata.lenderSquareLogoUrl = lender[0]?.squareLogoUrl || null;
        } else if (share.shareType === 'sponsor' && share.shareName) {
          targetName = share.shareName;
          metadata.sponsorName = targetName;
        }
        
        await this.createActivity({
          type: 'vault_shared' as const,
          actorId: share.createdBy || null,
          actorType: 'user' as const,
          actorName: 'System', // Will be updated with actual user name in routes
          targetType: 'lender' as const,
          targetId: share.lenderId || null,
          targetName,
          dealId: vaultData.dealId,
          vaultId: vaultData.id,
          metadata
        });
      }
    } catch (error) {
      console.error('Failed to create vault share activity:', error);
    }
    
    return {
      ...newShare,
      accessToken: token.accessToken,
    };
  }

  async updateVaultShare(id: string, updates: Partial<VaultShare>): Promise<VaultShare> {
    const [updated] = await db.update(vaultShares)
      .set({ 
        ...updates, 
        updatedAt: new Date() 
      })
      .where(eq(vaultShares.id, id))
      .returning();
    
    if (!updated) throw new Error("Vault share not found");
    
    // Get the access token
    const [token] = await db.select().from(vaultAccessTokens)
      .where(eq(vaultAccessTokens.vaultShareId, id))
      .limit(1);
    
    return {
      ...updated,
      accessToken: token?.accessToken || null,
    };
  }

  async deleteVaultShare(id: string): Promise<void> {
    await db.delete(vaultShares).where(eq(vaultShares.id, id));
  }

  // Custom Group operations
  async getCustomGroups(dealId?: string): Promise<CustomGroup[]> {
    if (dealId) {
      // For now, return empty array as custom groups are not fully implemented
      return [];
    }
    return await db.select().from(customGroups);
  }

  async getCustomGroup(id: string): Promise<CustomGroup | undefined> {
    const [group] = await db.select().from(customGroups)
      .where(eq(customGroups.id, id));
    return group;
  }

  async createCustomGroup(group: InsertCustomGroup): Promise<CustomGroup> {
    const [newGroup] = await db.insert(customGroups).values({
      ...group,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    return newGroup;
  }

  async updateCustomGroup(id: string, updates: Partial<CustomGroup>): Promise<CustomGroup> {
    const [updated] = await db.update(customGroups)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(customGroups.id, id))
      .returning();
    if (!updated) throw new Error("Custom group not found");
    return updated;
  }

  async deleteCustomGroup(id: string): Promise<void> {
    await db.delete(customGroups).where(eq(customGroups.id, id));
  }

  // Vault Access Token operations
  async getVaultAccessToken(token: string): Promise<VaultAccessToken | undefined> {
    const [accessToken] = await db.select().from(vaultAccessTokens)
      .where(eq(vaultAccessTokens.accessToken, token));
    return accessToken;
  }

  async getVaultAccessTokensByShare(shareId: string): Promise<VaultAccessToken[]> {
    return await db.select().from(vaultAccessTokens)
      .where(eq(vaultAccessTokens.vaultShareId, shareId));
  }

  async createVaultAccessToken(tokenData: InsertVaultAccessToken): Promise<VaultAccessToken> {
    const [newToken] = await db.insert(vaultAccessTokens).values({
      ...tokenData,
      createdAt: new Date(),
    }).returning();
    return newToken;
  }

  async updateVaultAccessToken(id: string, updates: Partial<VaultAccessToken>): Promise<VaultAccessToken> {
    const [updated] = await db.update(vaultAccessTokens)
      .set(updates)
      .where(eq(vaultAccessTokens.id, id))
      .returning();
    if (!updated) throw new Error("Access token not found");
    return updated;
  }

  // Vault Authorized Email operations
  async getVaultAuthorizedEmails(shareId: string): Promise<VaultAuthorizedEmail[]> {
    return await db.select().from(vaultAuthorizedEmails)
      .where(eq(vaultAuthorizedEmails.vaultShareId, shareId));
  }

  async getVaultAuthorizedEmail(shareId: string, email: string): Promise<VaultAuthorizedEmail | undefined> {
    const [authorizedEmail] = await db.select().from(vaultAuthorizedEmails)
      .where(and(
        eq(vaultAuthorizedEmails.vaultShareId, shareId),
        eq(vaultAuthorizedEmails.email, email)
      ));
    return authorizedEmail;
  }

  async createVaultAuthorizedEmail(emailData: InsertVaultAuthorizedEmail): Promise<VaultAuthorizedEmail> {
    const [newEmail] = await db.insert(vaultAuthorizedEmails).values({
      ...emailData,
      createdAt: new Date(),
    }).returning();
    return newEmail;
  }

  async updateVaultAuthorizedEmail(id: string, updates: Partial<VaultAuthorizedEmail>): Promise<VaultAuthorizedEmail> {
    const [updated] = await db.update(vaultAuthorizedEmails)
      .set(updates)
      .where(eq(vaultAuthorizedEmails.id, id))
      .returning();
    if (!updated) throw new Error("Authorized email not found");
    return updated;
  }

  async deleteVaultAuthorizedEmail(id: string): Promise<void> {
    await db.delete(vaultAuthorizedEmails).where(eq(vaultAuthorizedEmails.id, id));
  }

  // Vault Access Log operations
  async createVaultAccessLog(log: InsertVaultAccessLog): Promise<VaultAccessLog> {
    const [newLog] = await db.insert(vaultAccessLogs).values({
      ...log,
      timestamp: new Date(),
    }).returning();
    return newLog;
  }

  async getVaultAccessLogs(shareId: string): Promise<VaultAccessLog[]> {
    return await db.select().from(vaultAccessLogs)
      .where(eq(vaultAccessLogs.vaultShareId, shareId))
      .orderBy(desc(vaultAccessLogs.timestamp));
  }

  // Get vault by ID
  async getVault(id: string): Promise<Vault | undefined> {
    const [vault] = await db.select().from(vaults)
      .where(eq(vaults.id, id));
    return vault;
  }

  // Get vaults by deal ID
  async getVaultsByDeal(dealId: string): Promise<Vault[]> {
    return await db.select().from(vaults).where(eq(vaults.dealId, dealId));
  }

  // Placement status history operations
  async createPlacementStatusHistory(history: InsertPlacementStatusHistory): Promise<PlacementStatusHistory> {
    const [newHistory] = await db.insert(placementStatusHistory).values({
      ...history,
      changedAt: history.changedAt || new Date(),
      isRead: history.isRead || false,
    }).returning();
    return newHistory;
  }

  async getPlacementNotificationsByDeal(dealId: string): Promise<PlacementStatusHistory[]> {
    // Get notifications with lender data joined
    const notifications = await db
      .select({
        notification: placementStatusHistory,
        lender: lenders,
      })
      .from(placementStatusHistory)
      .leftJoin(lenders, eq(placementStatusHistory.lenderId, lenders.id))
      .where(eq(placementStatusHistory.dealId, dealId))
      .orderBy(desc(placementStatusHistory.changedAt));
    
    // Format the result to include lender data in the notification
    return notifications.map(row => ({
      ...row.notification,
      lender: row.lender || undefined,
    }));
  }

  async markNotificationsAsRead(dealId: string): Promise<void> {
    await db.update(placementStatusHistory)
      .set({ isRead: true })
      .where(and(
        eq(placementStatusHistory.dealId, dealId),
        eq(placementStatusHistory.isRead, false)
      ));
  }
}

// Use PostgreSQL storage instead of memory storage
export const storage = new PostgreSQLStorage();
export { db };

// Initialize storage with mock data (PostgreSQL version)
// COMPLETELY REMOVED - DO NOT RESTORE
// This entire function (1300+ lines) was creating auto-generated files, folders, users, deals, etc.
// The function initializeStorage() has been permanently deleted to prevent any auto-creation
// DO NOT ADD IT BACK

/* REMOVED initializeStorage function that was here - lines 1897-3218 */

// END OF FILE - Auto-creation code permanently removed
