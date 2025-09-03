import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, db } from "./storage";
import { 
  insertDealSchema, insertFileSchema, insertFolderSchema, insertUserSchema,
  insertTaskSectionSchema, insertTaskSchema, insertTaskCommentSchema, insertTaskAttachmentSchema,
  insertSponsorSchema, insertLenderSchema, insertLenderContactSchema, insertSponsorContactSchema, 
  insertDealLenderSchema, insertVaultLenderSchema, insertFileRequestSchema, emails,
  type InsertDealMember
} from "@shared/schema";
import { eq, desc, and, or, sql } from "drizzle-orm";
import { processAIChat, ChatRequest } from "./ai-chat";
import {
  ObjectStorageService,
  ObjectNotFoundError,
} from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { fetchLinkMetadata, isValidUrl } from "./linkMetadata";

// Extended Request type with user property
interface AuthenticatedRequest extends Request {
  user?: { id: string };
}

// Simple authentication middleware for file uploads
// TODO: Replace with proper authentication system
const isAuthenticated = (req: AuthenticatedRequest, res: any, next: any) => {
  // For now, assume user is authenticated with a default user ID
  // In a real app, this would validate JWT tokens or session data
  req.user = { id: "f16aed57-3e58-4788-a1e4-3358eb01845e" }; // Default user from sample data
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize storage with mock data
  // await initializeStorage(); // DISABLED - No auto-creation of sample data
  
  // API Routes
  
  // Company settings route
  app.get("/api/company-settings", async (req, res) => {
    try {
      const settings = await storage.getCompanySettings();
      if (!settings) {
        return res.status(404).json({ error: "Company settings not found" });
      }
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch company settings" });
    }
  });
  
  // Deal routes
  app.get("/api/deals", async (req, res) => {
    try {
      // Check if we need full details or just basic data
      const fullDetails = req.query.full === 'true';
      
      if (fullDetails) {
        // Get deals with sponsor, team members, and placement counts
        const dealsWithDetails = await storage.getDealsWithFullDetails();
        res.json(dealsWithDetails);
      } else {
        // Use optimized method to get deals with file counts in a single query
        const dealsWithCounts = await storage.getAllDealsWithFileCounts();
        res.json(dealsWithCounts);
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deals" });
    }
  });
  
  app.get("/api/deals/:id", async (req, res) => {
    try {
      const deal = await storage.getDeal(req.params.id);
      if (!deal) {
        return res.status(404).json({ error: "Deal not found" });
      }
      
      // Calculate file count for this deal (excluding folders)
      const files = await storage.getFilesByDeal(deal.id);
      const actualFiles = files.filter(file => file.type !== 'folder');
      const dealWithFileCount = {
        ...deal,
        fileCount: actualFiles.length
      };
      
      res.json(dealWithFileCount);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deal" });
    }
  });

  // Update deal
  app.patch("/api/deals/:id", async (req, res) => {
    try {
      const dealId = req.params.id;
      const updates = req.body;
      
      // Check if sponsor is being added or changed
      const oldDeal = await storage.getDeal(dealId);
      const isAddingSponsor = updates.sponsorId && !oldDeal?.sponsorId;
      const isChangingSponsor = updates.sponsorId && oldDeal?.sponsorId && updates.sponsorId !== oldDeal.sponsorId;
      
      const updatedDeal = await storage.updateDeal(dealId, updates);
      
      if (!updatedDeal) {
        return res.status(404).json({ error: "Deal not found" });
      }
      
      // Create vault shares for new sponsor
      if ((isAddingSponsor || isChangingSponsor) && updates.sponsorId) {
        try {
          // Get all vaults for this deal
          const vaults = await storage.getVaultsByDeal(dealId);
          for (const vault of vaults) {
            // Check if vault_share already exists for this sponsor
            const existingShares = await storage.getVaultShares(vault.id);
            const existingShare = existingShares.find(s => s.sponsorId === updates.sponsorId);
            
            if (!existingShare) {
              // Get sponsor details for the share name
              const sponsor = await storage.getSponsor(updates.sponsorId);
              
              await storage.createVaultShare({
                vaultId: vault.id,
                shareType: 'sponsor',
                lenderId: null,
                sponsorId: updates.sponsorId,
                shareName: `${sponsor?.name || 'Unknown Sponsor'} - Vault Access`,
                accessMode: vault.defaultAccessMode || 'anyone_at_org',
                permissionLevel: vault.defaultPermissionLevel || 'full',
                requireNda: vault.defaultRequireNda === true,
                watermark: vault.defaultWatermark === true,
                isActive: true, // Sponsors get immediate access
              });
              
              console.log(`Created vault share for sponsor ${updates.sponsorId} on vault ${vault.id}`);
            }
          }
        } catch (sponsorError) {
          console.error('Failed to create sponsor vault share:', sponsorError);
          // Continue even if sponsor share creation fails
        }
      }
      
      res.json(updatedDeal);
    } catch (error) {
      console.error('Error updating deal:', error);
      res.status(500).json({ error: "Failed to update deal" });
    }
  });
  
  app.post("/api/deals", async (req, res) => {
    try {
      const dealData = insertDealSchema.parse(req.body);
      const deal = await storage.createDeal(dealData);
      
      
      // AUTO-CREATE: Sample file with AI attribution
      try {
        const sampleFile = await storage.createFile({
          name: `${deal.name} - Initial Document.pdf`,
          type: "pdf", // Required field
          documentType: "Property Summary",
          uploadedBy: "AI Assistant",
          mimeType: "application/pdf",
          size: 1024,
          s3Path: null,
          addedByAI: true,
          documentTypeId: 21, // Property Photos default
        });
        
        // Associate file with deal
        await storage.addFileToDeal(sampleFile.id, deal.id, {
          aiConfidence: 0.95,
          aiRecommendationReason: "Auto-created for new deal setup"
        });
        
        console.log(`Auto-created sample file for deal ${deal.id}`);
      } catch (fileError) {
        console.error('Failed to auto-create sample file:', fileError);
        // Continue even if file creation fails
      }
      
      // AUTO-CREATE: Sample email with AI attribution  
      try {
        const sampleEmail = await storage.createEmail({
          subject: `Deal Created: ${deal.name}`,
          body: `A new deal has been created for ${deal.name}. This is an automated notification to help you get started.`,
          sender: "system@levfinance.com",
          senderName: "Lev System",
          recipients: [],
          receivedAt: new Date(),
          ownerId: "f16aed57-3e58-4788-a1e4-3358eb01845e",
          isRead: false,
          importance: "normal"
        });
        
        // Create email reference for the deal
        await storage.createEmailReference({
          emailId: sampleEmail.id,
          entityType: "deal",
          entityId: deal.id,
          createdBy: "AI Assistant",
          metadata: { addedByAI: true }
        });
        
        console.log(`Auto-created sample email for deal ${deal.id}`);
      } catch (emailError) {
        console.error('Failed to auto-create sample email:', emailError);
        // Continue even if email creation fails
      }
      
      // AUTO-CREATE: Vault for this deal
      try {
        // Check if vault already exists (shouldn't happen but be safe)
        const existingVault = await storage.getVaultByDeal(deal.id);
        if (!existingVault) {
          const vault = await storage.createVault({
            dealId: deal.id,
            name: `${deal.name} Vault`,
            description: `Secure vault for lender distribution on ${deal.name}`,
            featuredFileId: null, // No featured file yet - will be set when OM is generated
            defaultAccessMode: 'anyone_at_org',
            defaultPermissionLevel: 'view',
            defaultRequireNda: false,
            defaultWatermark: false,
          });
          
          // If sponsor is assigned, create vault share for them
          if (deal.sponsorId) {
            const sponsor = await storage.getSponsor(deal.sponsorId);
            await storage.createVaultShare({
              vaultId: vault.id,
              shareType: 'sponsor',
              lenderId: null,
              sponsorId: deal.sponsorId,
              shareName: `${sponsor?.name || 'Unknown Sponsor'} - Vault Access`,
              accessMode: 'anyone_at_org',
              permissionLevel: 'full',
              requireNda: false,
              watermark: false,
              isActive: true, // Sponsors get immediate access
            });
            console.log(`Created vault and sponsor share for deal ${deal.id}`);
          } else {
            console.log(`Created vault for deal ${deal.id} (no sponsor yet)`);
          }
        }
      } catch (vaultError) {
        console.error('Failed to create vault for deal:', vaultError);
        // Continue - deal was created successfully even if vault creation failed
      }
      
      res.status(201).json(deal);
    } catch (error) {
      console.error('[DEAL CREATION ERROR]:', error);
      res.status(400).json({ error: "Invalid deal data" });
    }
  });

  // Get file counts for all deals - used by the "By Deal" view
  app.get("/api/deals-file-counts", async (req, res) => {
    try {
      // Use the optimized method that gets all counts in a single query
      const dealsWithCounts = await storage.getAllDealsWithFileCounts();
      
      // Convert to the expected format
      const counts: Record<string, number> = {};
      dealsWithCounts.forEach(deal => {
        counts[deal.id] = deal.fileCount;
      });
      
      res.json(counts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deal file counts" });
    }
  });

  // Create deal memo and update status  
  app.post("/api/deals/:id/create-memo", async (req, res) => {
    try {
      const dealId = req.params.id;
      
      // Get the current user ID (in a real app, this would come from session)
      const userId = "f16aed57-3e58-4788-a1e4-3358eb01845e"; // Dave Bixler's ID
      
      // Get the deal to access its name
      const deal = await storage.getDeal(dealId);
      if (!deal) {
        return res.status(404).json({ error: "Deal not found" });
      }
      
      // Create the lev-memo file entry
      const memoFile = await storage.createFile({
        name: "AI Generated Deal Memo",
        type: "lev-memo", 
        documentTypeId: 20, // Offering Memorandum (OM) / Project Overview
        size: 0, // placeholder size
        uploadedBy: userId,
        source: "Lev",
        teamAccess: "shared",
      });
      
      // Add file to deal
      await storage.addFileToDeal(memoFile.id, dealId, userId);
      
      // Update deal status to "Preparing Materials"
      await storage.updateDeal(dealId, { status: "Preparing Materials" });
      
      // Update the vault's featured file (vault should already exist from deal creation)
      const existingVault = await storage.getVaultByDeal(dealId);
      if (existingVault) {
        await storage.updateVault(existingVault.id, {
          featuredFileId: memoFile.id
        });
        console.log(`Updated vault featured file for deal ${dealId}`);
      } else {
        // Fallback: Create vault if it doesn't exist (for legacy deals)
        console.log(`Creating vault for legacy deal ${dealId}`);
        const vault = await storage.createVault({
          dealId: dealId,
          name: `${deal.name} Vault`,
          description: `Secure vault for lender distribution on ${deal.name}`,
          featuredFileId: memoFile.id,
          defaultAccessMode: 'anyone_at_org',
          defaultPermissionLevel: 'view',
          defaultRequireNda: false,
          defaultWatermark: false,
        });
        console.log(`Created vault for legacy deal ${dealId}: ${vault.id}`);
      }
      
      res.json({ 
        success: true, 
        fileId: memoFile.id,
        message: "Deal package created successfully" 
      });
    } catch (error) {
      console.error("Error creating deal memo:", error);
      res.status(500).json({ error: "Failed to create deal package" });
    }
  });

  // Document Types API
  app.get("/api/document-types", async (req, res) => {
    try {
      const documentTypes = await storage.getAllDocumentTypes();
      res.json(documentTypes);
    } catch (error) {
      console.error("Error fetching document types:", error);
      res.status(500).json({ error: "Failed to fetch document types" });
    }
  });

  // Folder routes
  app.get("/api/folders", async (req, res) => {
    try {
      const folders = await storage.getAllFolders();
      res.json(folders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch folders" });
    }
  });
  
  app.get("/api/deals/:dealId/folders", async (req, res) => {
    try {
      const folders = await storage.getFoldersByDeal(req.params.dealId);
      res.json(folders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch folders for deal" });
    }
  });
  
  app.get("/api/folders/:id", async (req, res) => {
    try {
      const folder = await storage.getFolder(req.params.id);
      if (!folder) {
        return res.status(404).json({ error: "Folder not found" });
      }
      res.json(folder);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch folder" });
    }
  });
  
  app.post("/api/folders", async (req, res) => {
    try {
      const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const { vaultId, ...otherData } = req.body;
      
      // Create folder data without vaultId (not part of folder schema)
      const folderData = {
        ...otherData,
        createdBy: DAVE_USER_ID  // Always set Dave as creator for now
      };
      const parsedData = insertFolderSchema.parse(folderData);
      const folder = await storage.createFolder(parsedData);
      
      // If vaultId is provided and dealId exists, create dual association
      if (vaultId && folderData.dealId) {
        console.log(`[FOLDER] Created folder ${folder.id} with dual-write for vault ${vaultId}`);
        // Note: Folders are already associated with deals through the folder.dealId field
        // For vaults, folders are tracked through file_vaults.folderId when files are added
      }
      
      res.status(201).json(folder);
    } catch (error) {
      console.error("Error creating folder:", error);
      res.status(400).json({ error: "Invalid folder data" });
    }
  });
  
  app.patch("/api/folders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const existingFolder = await storage.getFolder(id);
      if (!existingFolder) {
        return res.status(404).json({ error: "Folder not found" });
      }
      
      const updatedFolder = await storage.updateFolder(id, updates);
      res.json(updatedFolder);
    } catch (error) {
      console.error("Error updating folder:", error);
      res.status(500).json({ error: "Failed to update folder" });
    }
  });
  
  app.delete("/api/folders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      const existingFolder = await storage.getFolder(id);
      if (!existingFolder) {
        return res.status(404).json({ error: "Folder not found" });
      }
      
      await storage.deleteFolder(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting folder:", error);
      res.status(400).json({ error: error instanceof Error ? error.message : "Failed to delete folder" });
    }
  });

  // Link metadata endpoint
  app.post("/api/link-metadata", async (req, res) => {
    try {
      const { url } = req.body;
      
      if (!url || !isValidUrl(url)) {
        return res.status(400).json({ error: "Invalid URL provided" });
      }
      
      const metadata = await fetchLinkMetadata(url);
      res.json(metadata);
    } catch (error) {
      console.error("Error fetching link metadata:", error);
      res.status(500).json({ error: "Failed to fetch link metadata" });
    }
  });

  // Create link endpoint
  app.post("/api/links", async (req, res) => {
    try {
      const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const { url, title, dealId, folderId } = req.body;
      
      if (!url || !isValidUrl(url)) {
        return res.status(400).json({ error: "Invalid URL provided" });
      }
      
      // Create a link entry in files table
      const linkData = {
        name: title || url,
        type: "link",
        size: null,
        uploadedBy: DAVE_USER_ID,
        source: "link",
        teamAccess: "shared" as const
      };
      
      const link = await storage.createFile(linkData);
      
      // If dealId provided, add to deal
      if (dealId) {
        await storage.addFileToDeal(link.id, dealId, DAVE_USER_ID);
      }
      
      // If folderId provided, add to folder
      if (folderId && dealId) {
        await storage.addFileToFolder(link.id, folderId, dealId);
      }
      
      res.status(201).json(link);
    } catch (error) {
      console.error("Error creating link:", error);
      res.status(500).json({ error: "Failed to create link" });
    }
  });

  // Get file by ID
  app.get("/api/files/:id", async (req, res) => {
    try {
      const file = await storage.getFile(req.params.id);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      res.json(file);
    } catch (error) {
      console.error("Error fetching file:", error);
      res.status(500).json({ error: "Failed to fetch file" });
    }
  });

  // Get file content - DEPRECATED: Content no longer stored in database
  app.get("/api/files/:id/content", async (req, res) => {
    // Content is now handled via object storage, not database
    return res.status(404).json({ 
      error: "File content not available - files are stored in object storage" 
    });
  });
  
  // Upload file with content - DEPRECATED: Use object storage
  app.post("/api/files/upload-with-content", async (req, res) => {
    return res.status(400).json({ 
      error: "This endpoint is deprecated. Use object storage for file uploads." 
    });
  });
  
  // Test endpoint to create a sample file - DEPRECATED
  app.post("/api/files/create-sample-with-content", async (req, res) => {
    return res.status(400).json({ 
      error: "This endpoint is deprecated. Use object storage for file uploads." 
    });
  });
  
  // Update specific file with content - DEPRECATED
  app.put("/api/files/:id/update-content", async (req, res) => {
    return res.status(400).json({ 
      error: "This endpoint is deprecated. Use object storage for file content." 
    });
  });

  // Load PDF from disk - DEPRECATED
  app.post("/api/files/load-pdf-from-disk", async (req, res) => {
    return res.status(400).json({ 
      error: "This endpoint is deprecated. Use object storage for file content." 
    });
  });
  
  // File upload endpoints
  app.post("/api/files/upload-url", async (req, res) => {
    try {
      // Return a mock upload URL since we're not using real cloud storage
      const uploadURL = `https://storage.googleapis.com/mock-bucket/${Date.now()}-${Math.random().toString(36).substring(7)}`;
      res.json({ uploadURL });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });

  app.post("/api/files/upload-complete", async (req, res) => {
    try {
      const { fileName, fileSize, fileType, documentTypeId, dealId, vaultId, source, folderId, visibility } = req.body;
      
      console.log('[UPLOAD-COMPLETE] Request:', { fileName, dealId, vaultId, folderId, visibility });
      
      // Use Dave's ID as default uploadedBy (in a real app, this would come from auth)
      const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      
      // Determine teamAccess based on visibility parameter
      // visibility="private" -> teamAccess="private"
      // visibility="public" or undefined -> teamAccess="shared"
      const teamAccess = visibility === "private" ? "private" : "shared";
      
      const fileData = {
        name: fileName,
        type: fileType || 'document',
        size: fileSize || 0,
        documentTypeId: documentTypeId || null,  // Reference to document_types table
        source: source || "uploaded",
        uploadedBy: DAVE_USER_ID,  // Required field
        teamAccess: teamAccess as "private" | "shared",
        // Don't set folderId directly on the file - use junction table instead
      };
      
      const file = await storage.createFile(fileData);
      
      // Handle dual-write for vault context
      if (vaultId && dealId) {
        // Dual-write: add to both deal and vault
        await storage.addFileToDeal(file.id, dealId, DAVE_USER_ID);
        await storage.addFileToVault(file.id, vaultId, folderId || null, DAVE_USER_ID);
        
        // If in a folder, also add to folder for the deal
        if (folderId) {
          try {
            await storage.addFileToFolder(file.id, folderId, dealId, DAVE_USER_ID);
          } catch (folderError) {
            console.error(`ERROR adding file to folder:`, folderError);
          }
        }
        console.log('[UPLOAD-COMPLETE] Dual-write completed for file:', file.id);
      } else if (dealId) {
        // Just add to deal (normal case)
        await storage.addFileToDeal(file.id, dealId, DAVE_USER_ID);
        
        // If also in a folder, add to the folder for this deal
        if (folderId) {
          try {
            await storage.addFileToFolder(file.id, folderId, dealId, DAVE_USER_ID);
          } catch (folderError) {
            console.error(`ERROR adding file to folder:`, folderError);
          }
        }
      } else if (vaultId) {
        // Just add to vault (rare case - vault without deal)
        await storage.addFileToVault(file.id, vaultId, folderId || null, DAVE_USER_ID);
      }
      
      // AUTO-LINK TO SPONSOR: Check if document type has borrower scope
      if (documentTypeId && dealId) {
        try {
          // Get the document type to check its scope
          const documentTypes = await storage.getAllDocumentTypes();
          const docType = documentTypes.find(dt => dt.id === documentTypeId);
          
          if (docType && docType.documentScope === 'borrower') {
            // Get the deal to find its sponsor
            const deal = await storage.getDeal(dealId);
            
            if (deal && deal.sponsorId) {
              // Create file_entity linking file to sponsor (borrower)
              await storage.addFileEntity(file.id, 'borrower', deal.sponsorId, DAVE_USER_ID);
              console.log(`[UPLOAD-COMPLETE] Auto-linked file ${file.id} to sponsor ${deal.sponsorId} due to borrower scope`);
            }
          }
        } catch (linkError) {
          console.error(`[UPLOAD-COMPLETE] Error auto-linking to sponsor:`, linkError);
          // Continue even if auto-linking fails
        }
      }
      
      res.status(201).json(file);
    } catch (error) {
      console.error("Error completing file upload:", error);
      res.status(500).json({ error: "Failed to complete file upload" });
    }
  });

  // File routes
  app.get("/api/files", async (req, res) => {
    try {
      const files = await storage.getAllFiles();
      res.json(files);
    } catch (error) {
      console.error("Error in /api/files:", error);
      res.status(500).json({ error: "Failed to fetch files" });
    }
  });
  
  app.get("/api/deals/:dealId/files", async (req, res) => {
    try {
      const files = await storage.getFilesByDeal(req.params.dealId);
      res.json(files);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch files for deal" });
    }
  });
  
  app.patch("/api/deals/:dealId/files", async (req, res) => {
    try {
      const { addFileIds = [], removeFileIds = [] } = req.body;
      const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      
      // Add files to deal using junction table
      for (const fileId of addFileIds) {
        await storage.addFileToDeal(fileId, req.params.dealId, DAVE_USER_ID);
      }
      
      // Remove files from deal using junction table
      for (const fileId of removeFileIds) {
        await storage.removeFileFromDeal(fileId, req.params.dealId);
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update deal files" });
    }
  });
  
  // Add file to deal endpoint
  app.post("/api/files/:fileId/add-to-deal", async (req, res) => {
    try {
      const { dealId } = req.body;
      const { fileId } = req.params;
      const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      
      await storage.addFileToDeal(fileId, dealId, DAVE_USER_ID);
      const updatedFile = await storage.getFile(fileId);
      
      res.json(updatedFile);
    } catch (error) {
      console.error("Error adding file to deal:", error);
      res.status(500).json({ error: "Failed to add file to deal" });
    }
  });
  
  // Remove file from deal endpoint
  app.post("/api/files/:fileId/remove-from-deal", async (req, res) => {
    try {
      const { dealId } = req.body;
      const { fileId } = req.params;
      
      await storage.removeFileFromDeal(fileId, dealId);
      const updatedFile = await storage.getFile(fileId);
      
      res.json(updatedFile);
    } catch (error) {
      console.error("Error removing file from deal:", error);
      res.status(500).json({ error: "Failed to remove file from deal" });
    }
  });

  // Deal member routes
  app.get("/api/deals/:dealId/members", async (req, res) => {
    try {
      const members = await storage.getDealMembers(req.params.dealId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching deal members:", error);
      res.status(500).json({ error: "Failed to fetch deal members" });
    }
  });

  app.post("/api/deals/:dealId/members", async (req, res) => {
    try {
      const { userId, role } = req.body;
      const { dealId } = req.params;
      
      // Get current user (Dave for now)
      const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      
      const member = await storage.addDealMember({
        dealId,
        userId,
        role: role || 'member',
        addedBy: DAVE_USER_ID
      });
      
      res.json(member);
    } catch (error) {
      console.error("Error adding deal member:", error);
      res.status(500).json({ error: "Failed to add deal member" });
    }
  });

  app.delete("/api/deals/:dealId/members/:userId", async (req, res) => {
    try {
      const { dealId, userId } = req.params;
      await storage.removeDealMember(dealId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing deal member:", error);
      res.status(500).json({ error: "Failed to remove deal member" });
    }
  });

  app.get("/api/users/:userId/deals", async (req, res) => {
    try {
      const deals = await storage.getAllDealsByUser(req.params.userId);
      res.json(deals);
    } catch (error) {
      console.error("Error fetching user deals:", error);
      res.status(500).json({ error: "Failed to fetch user deals" });
    }
  });
  
  app.get("/api/folders/:folderId/files", async (req, res) => {
    try {
      const files = await storage.getFilesByFolder(req.params.folderId);
      res.json(files);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch files for folder" });
    }
  });
  
  app.post("/api/files", async (req, res) => {
    try {
      const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const { dealId, vaultId, folderId, ...fileDataWithoutDeal } = req.body;
      
      // Ensure uploadedBy is set and add default documentScope if not provided
      const fileData = {
        ...fileDataWithoutDeal,
        uploadedBy: fileDataWithoutDeal.uploadedBy || DAVE_USER_ID,
        source: fileDataWithoutDeal.source || "uploaded",
        documentScope: fileDataWithoutDeal.documentScope || "deal",
        // Pass through documentTypeId if provided
        documentTypeId: fileDataWithoutDeal.documentTypeId || null
      };
      
      const parsedData = insertFileSchema.parse(fileData);
      const file = await storage.createFile(parsedData);
      
      // Dual-write: If both dealId and vaultId are provided, add to both
      if (dealId && vaultId) {
        // Add to deal
        await storage.addFileToDeal(file.id, dealId, fileData.uploadedBy);
        // Add to vault with folder association
        await storage.addFileToVault(file.id, vaultId, folderId || null, fileData.uploadedBy);
      } else if (dealId) {
        // Just add to deal
        await storage.addFileToDeal(file.id, dealId, fileData.uploadedBy);
      } else if (vaultId) {
        // Just add to vault (rare case)
        await storage.addFileToVault(file.id, vaultId, folderId || null, fileData.uploadedBy);
      }
      
      res.status(201).json(file);
    } catch (error) {
      console.error("Error creating file:", error);
      res.status(400).json({ error: "Invalid file data" });
    }
  });

  app.patch("/api/files/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { folderId, dealId, vaultId, ...updates } = req.body;
      
      console.log(`[FILE UPDATE] Updating file ${id} with:`, { folderId, dealId, vaultId, updates });
      
      // Get existing file to validate it exists
      const existingFile = await storage.getFile(id);
      if (!existingFile) {
        return res.status(404).json({ error: "File not found" });
      }
      
      // Handle folder move separately - dual-write if vault context
      if (folderId !== undefined && dealId) {
        // Remove file from all folders in this deal first
        await storage.removeFileFromAllFolders(id, dealId);
        
        // If moving to a folder (not root), add to the new folder
        if (folderId) {
          await storage.addFileToFolder(id, folderId, dealId);
        }
        
        // If vault context, also update the vault association
        if (vaultId) {
          // Update the folder association in file_vaults table
          await storage.updateFileVaultFolder(id, vaultId, folderId || null);
        }
      }
      
      // Update other file properties (including documentTypeId)
      let updatedFile = existingFile;
      if (Object.keys(updates).length > 0) {
        console.log(`[FILE UPDATE] Updating file properties:`, updates);
        updatedFile = await storage.updateFile(id, updates);
        console.log(`[FILE UPDATE] File updated successfully. New documentTypeId:`, updatedFile.documentTypeId);
      }
      
      // Return the updated file with all its relationships
      const fileWithDetails = await storage.getFile(id);
      console.log(`[FILE UPDATE] Returning file with documentType:`, fileWithDetails?.documentType);
      
      res.json(fileWithDetails || updatedFile);
    } catch (error) {
      console.error("Error updating file:", error);
      res.status(500).json({ error: "Failed to update file" });
    }
  });
  
  app.delete("/api/files/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      const existingFile = await storage.getFile(id);
      if (!existingFile) {
        return res.status(404).json({ error: "File not found" });
      }
      
      await storage.deleteFile(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting file:", error);
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  // File-Entity routes (Lenders & Sponsors)
  app.get("/api/lenders/:id/files", async (req, res) => {
    try {
      const files = await storage.getEntityFiles('lender', req.params.id);
      res.json(files);
    } catch (error) {
      console.error("Error fetching lender files:", error);
      res.status(500).json({ error: "Failed to fetch files for lender" });
    }
  });

  app.get("/api/sponsors/:id/files", async (req, res) => {
    try {
      const files = await storage.getEntityFiles('borrower', req.params.id);
      res.json(files);
    } catch (error) {
      console.error("Error fetching sponsor files:", error);
      res.status(500).json({ error: "Failed to fetch files for sponsor" });
    }
  });

  app.post("/api/file-entities", async (req, res) => {
    try {
      const { fileId, entityType, entityId, addedBy } = req.body;
      const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
      
      const fileEntity = await storage.addFileEntity(
        fileId,
        entityType,
        entityId,
        addedBy || DAVE_USER_ID
      );
      
      res.status(201).json(fileEntity);
    } catch (error) {
      console.error("Error creating file entity:", error);
      res.status(500).json({ error: "Failed to create file entity" });
    }
  });

  app.delete("/api/file-entities", async (req, res) => {
    try {
      const { fileId, entityType, entityId } = req.body;
      
      await storage.removeFileEntity(fileId, entityType, entityId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing file entity:", error);
      res.status(500).json({ error: "Failed to remove file entity" });
    }
  });

  // Activity routes
  app.get("/api/activities", async (req, res) => {
    try {
      const activities = await storage.getAllActivities();
      
      // Enhance activities with lender logo data
      const enhancedActivities = await Promise.all(activities.map(async (activity) => {
        // For vault_shared activities, the targetId is the vault_share ID, not the lender ID
        // We need to fetch the vault share to get the actual lender ID
        if (activity.type === 'vault_shared' && activity.targetId) {
          try {
            // Get the vault share to find the actual lender ID
            const vaultShare = await storage.getVaultShare(activity.targetId);
            if (vaultShare && vaultShare.lenderId) {
              // Now fetch the actual lender using the lender ID from the vault share
              const lender = await storage.getLender(vaultShare.lenderId);
              if (lender) {
                // Add lender logo URLs to metadata
                return {
                  ...activity,
                  metadata: {
                    ...(activity.metadata as any || {}),
                    lenderName: lender.name,
                    lenderLogoUrl: lender.logoUrl || null,
                    lenderSquareLogoUrl: lender.squareLogoUrl || null
                  }
                };
              }
            }
          } catch (error) {
            console.error('Failed to fetch lender for activity:', error);
          }
        }
        return activity;
      }));
      
      res.json(enhancedActivities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });
  
  app.get("/api/deals/:dealId/activities", async (req, res) => {
    try {
      const activities = await storage.getActivitiesByDeal(req.params.dealId);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities for deal" });
    }
  });

  // Vault routes
  app.get("/api/vaults", async (req, res) => {
    try {
      const vaults = await storage.getAllVaults();
      res.json(vaults);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vaults" });
    }
  });
  
  app.get("/api/deals/:dealId/vaults", async (req, res) => {
    try {
      const vaults = await storage.getVaultsByDeal(req.params.dealId);
      res.json(vaults);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vaults for deal" });
    }
  });
  
  app.post("/api/vaults", async (req, res) => {
    try {
      const vaultData = req.body;
      const vault = await storage.createVault(vaultData);
      res.json(vault);
    } catch (error) {
      console.error("Failed to create vault:", error);
      res.status(500).json({ error: "Failed to create vault" });
    }
  });
  
  app.get("/api/vaults/:vaultId", async (req, res) => {
    try {
      const vault = await storage.getVault(req.params.vaultId);
      if (!vault) {
        return res.status(404).json({ error: "Vault not found" });
      }
      res.json(vault);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vault" });
    }
  });
  
  app.patch("/api/vaults/:vaultId", async (req, res) => {
    try {
      const updates = req.body;
      const updatedVault = await storage.updateVault(req.params.vaultId, updates);
      res.json(updatedVault);
    } catch (error) {
      console.error("Failed to update vault:", error);
      res.status(500).json({ error: "Failed to update vault" });
    }
  });

  // Create vault from template with advanced lender management
  app.post("/api/vaults/create-from-template", isAuthenticated, async (req: AuthenticatedRequest, res: express.Response) => {
    try {
      const userId = req.user?.id || "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const {
        dealId,
        templateId,
        name,
        description,
        sourceVaultId,
        cloneFiles = false,
        lendersToMove = [],
        lendersToCopy = [],
        triggerType = 'manual'
      } = req.body;

      console.log("Creating vault from template:", { templateId, name, dealId, sourceVaultId, cloneFiles });

      // Create the new vault
      const vaultData = {
        dealId,
        name,
        description: description || null,
        featuredFileId: null,
        isActive: true,
        defaultAccessMode: "anyone_at_org",
        defaultPermissionLevel: "view",
        defaultRequireNda: false,
        defaultWatermark: false,
      };
      
      const vault = await storage.createVault(vaultData);
      
      // Clone files if requested
      let clonedFileIds: string[] = [];
      if (cloneFiles && sourceVaultId) {
        const sourceFiles = await storage.getFilesByVault(sourceVaultId);
        for (const file of sourceFiles) {
          await storage.addFileToVault(file.id, vault.id, file.folderId || null, userId);
          clonedFileIds.push(file.id);
        }
      }

      // Handle lender movements/copies
      for (const lenderId of lendersToMove) {
        // Get existing vault share for this lender from source vault
        const existingShares = await storage.getVaultShares(sourceVaultId || '');
        const existingShare = existingShares.find(s => s.lenderId === lenderId);
        
        if (existingShare) {
          // Create new share in new vault
          await storage.createVaultShare({
            vaultId: vault.id,
            shareType: 'lender',
            lenderId: lenderId,
            shareName: existingShare.shareName,
            accessMode: existingShare.accessMode || 'anyone_at_org',
            permissionLevel: existingShare.permissionLevel || 'view',
            requireNda: existingShare.requireNda || false,
            watermark: existingShare.watermark || false,
            isActive: true,
          });
          
          // Remove from old vault
          await storage.deleteVaultShare(existingShare.id);
        }
      }

      for (const lenderId of lendersToCopy) {
        // Get existing vault share for this lender from source vault
        const existingShares = await storage.getVaultShares(sourceVaultId || '');
        const existingShare = existingShares.find(s => s.lenderId === lenderId);
        
        if (existingShare) {
          // Create new share in new vault (copy, don't remove from old)
          await storage.createVaultShare({
            vaultId: vault.id,
            shareType: 'lender',
            lenderId: lenderId,
            shareName: existingShare.shareName,
            accessMode: existingShare.accessMode || 'anyone_at_org',
            permissionLevel: existingShare.permissionLevel || 'view',
            requireNda: existingShare.requireNda || false,
            watermark: existingShare.watermark || false,
            isActive: true,
          });
        }
      }

      // Log the vault creation event (if we implement the creation events table)
      try {
        // This will be implemented when we add the creation events storage methods
        console.log("Vault creation event:", {
          vaultId: vault.id,
          templateId,
          triggerType,
          sourceVaultId,
          lendersMovedCount: lendersToMove.length,
          lendersCopiedCount: lendersToCopy.length,
          filesClonedCount: clonedFileIds.length
        });
      } catch (eventError) {
        console.log("Failed to log vault creation event (not critical):", eventError);
      }

      res.json(vault);
    } catch (error) {
      console.error("Failed to create vault from template:", error);
      res.status(500).json({ 
        error: "Failed to create vault from template",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });
  
  // Apply vault settings to all existing shares
  app.post("/api/vaults/:vaultId/apply-to-all", async (req, res) => {
    try {
      const vaultId = req.params.vaultId;
      const updates = req.body;
      
      // First update the vault defaults
      await storage.updateVault(vaultId, updates);
      
      // Then update all existing vault shares
      const shares = await storage.getVaultShares(vaultId);
      
      for (const share of shares) {
        await storage.updateVaultShare(share.id, {
          accessMode: updates.defaultAccessMode,
          permissionLevel: updates.defaultPermissionLevel,
          requireNda: updates.defaultRequireNda,
          watermark: updates.defaultWatermark,
        });
      }
      
      res.json({ 
        success: true, 
        message: `Updated vault defaults and ${shares.length} existing shares` 
      });
    } catch (error) {
      console.error("Failed to apply settings to all:", error);
      res.status(500).json({ error: "Failed to apply settings to all lenders" });
    }
  });
  
  // Vault file management routes
  app.get("/api/vaults/:vaultId/files", async (req, res) => {
    try {
      const vaultId = req.params.vaultId;
      const files = await storage.getFilesByVault(vaultId);
      res.json(files);
    } catch (error) {
      console.error("Failed to fetch vault files:", error);
      res.status(500).json({ error: "Failed to fetch vault files" });
    }
  });
  
  app.post("/api/vaults/:vaultId/files", async (req, res) => {
    try {
      const vaultId = req.params.vaultId;
      const { fileIds, folderId, addedBy } = req.body;
      
      // Add multiple files to vault
      const results = [];
      for (const fileId of fileIds) {
        const fileVault = await storage.addFileToVault(fileId, vaultId, folderId, addedBy);
        results.push(fileVault);
      }
      
      res.json({ success: true, added: results.length });
    } catch (error) {
      console.error("Failed to add files to vault:", error);
      res.status(500).json({ error: "Failed to add files to vault" });
    }
  });
  
  app.delete("/api/vaults/:vaultId/files/:fileId", async (req, res) => {
    try {
      const { vaultId, fileId } = req.params;
      await storage.removeFileFromVault(fileId, vaultId);
      res.status(204).send();
    } catch (error) {
      console.error("Failed to remove file from vault:", error);
      res.status(500).json({ error: "Failed to remove file from vault" });
    }
  });

  // Clone files from one vault to another
  app.post("/api/vaults/:targetVaultId/clone-files", isAuthenticated, async (req: AuthenticatedRequest, res: express.Response) => {
    try {
      const userId = req.user?.id || "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const targetVaultId = req.params.targetVaultId;
      const { sourceVaultId, fileIds, maintainFolderStructure = true, aiReason } = req.body;

      if (!sourceVaultId) {
        return res.status(400).json({ error: "sourceVaultId is required" });
      }

      const clonedFiles = await storage.cloneFilesToVault(
        sourceVaultId, 
        targetVaultId, 
        fileIds, 
        userId,
        {
          maintainFolderStructure,
          aiReason: aiReason || `Files cloned from vault template during vault creation`
        }
      );

      res.json({ 
        success: true, 
        clonedCount: clonedFiles.length,
        clonedFiles
      });
    } catch (error) {
      console.error("Failed to clone files between vaults:", error);
      res.status(500).json({ error: "Failed to clone files between vaults" });
    }
  });

  // Email routes
  app.get("/api/emails", async (req, res) => {
    try {
      const emails = await storage.getAllEmails();
      res.json(emails);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch emails" });
    }
  });
  
  app.get("/api/emails/:id", async (req, res) => {
    try {
      const email = await storage.getEmail(req.params.id);
      if (!email) {
        return res.status(404).json({ error: "Email not found" });
      }
      res.json(email);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch email" });
    }
  });
  
  app.patch("/api/emails/:id/mark-read", async (req, res) => {
    try {
      await storage.markEmailAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to mark email as read" });
    }
  });
  
  // Email attachment routes
  app.get("/api/emails/:emailId/attachments", async (req, res) => {
    try {
      const attachments = await storage.getEmailAttachments(req.params.emailId);
      res.json(attachments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch email attachments" });
    }
  });
  
  app.post("/api/emails/:emailId/attachments", async (req, res) => {
    try {
      const attachment = await storage.createEmailAttachment({
        emailId: req.params.emailId,
        fileId: req.body.fileId,
        attachmentName: req.body.attachmentName,
        attachmentType: req.body.attachmentType || 'vault',
        createdBy: req.body.createdBy
      });
      res.json(attachment);
    } catch (error) {
      res.status(500).json({ error: "Failed to create email attachment" });
    }
  });
  
  app.delete("/api/email-attachments/:id", async (req, res) => {
    try {
      await storage.deleteEmailAttachment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete email attachment" });
    }
  });

  // Email testing routes
  app.get("/api/emails/testing/sent-history", async (req, res) => {
    try {
      // Get all emails that have been sent (linked to placements)
      const allEmails = await storage.getAllEmails();
      const emailReferences = await storage.getAllEmailReferences();
      
      // Process emails to include placement and deal information
      const emailsWithReferences = await Promise.all(
        allEmails.map(async (email) => {
          const references = emailReferences.filter(ref => ref.emailId === email.id);
          
          const placementRefs = references.filter(ref => ref.entityType === 'placement');
          const dealRef = references.find(ref => ref.entityType === 'deal');
          
          let dealName = 'Unknown Deal';
          if (dealRef) {
            try {
              const deal = await storage.getDeal(dealRef.entityId);
              dealName = deal?.name || deal?.address || 'Unknown Deal';
            } catch (error) {
              console.log('Could not fetch deal for email:', email.id);
            }
          }
          
          return {
            ...email,
            recipients: typeof email.recipients === 'string' 
              ? email.recipients.split(',').map(r => r.trim()) 
              : email.recipients || [],
            dealId: dealRef?.entityId || null,
            dealName,
            placementIds: placementRefs.map(ref => ref.entityId)
          };
        })
      );
      
      // Filter to only include emails that are linked to placements (i.e., sent launch emails)
      const sentEmails = emailsWithReferences
        .filter(email => email.placementIds.length > 0)
        .sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());
      
      res.json(sentEmails);
    } catch (error) {
      console.error("Failed to fetch sent email history:", error);
      res.status(500).json({ error: "Failed to fetch sent email history" });
    }
  });

  app.get("/api/emails/:emailId/placements", async (req, res) => {
    try {
      const emailId = req.params.emailId;
      
      // Get email references for this email
      const emailReferences = await storage.getEmailReferences();
      const placementRefs = emailReferences.filter(ref => 
        ref.emailId === emailId && ref.entityType === 'placement'
      );
      
      // Get placement details with lender information
      const placementsWithLenders = await Promise.all(
        placementRefs.map(async (ref) => {
          const placement = await storage.getPlacement(ref.entityId);
          if (!placement) return null;
          
          const lender = await storage.getLender(placement.lenderId);
          
          return {
            ...placement,
            lender: lender || { id: placement.lenderId, name: 'Unknown Lender' }
          };
        })
      );
      
      const validPlacements = placementsWithLenders.filter(p => p !== null);
      res.json(validPlacements);
    } catch (error) {
      console.error("Failed to fetch email placements:", error);
      res.status(500).json({ error: "Failed to fetch email placements" });
    }
  });
  
  // AI recommendation routes
  app.get("/api/deals/:dealId/ai-recommendations", async (req, res) => {
    try {
      const recommendations = await storage.getPendingAIRecommendations(req.params.dealId);
      
      // Get file details for each recommendation
      const recommendationsWithFiles = await Promise.all(
        recommendations.map(async (rec) => {
          const file = await storage.getFile(rec.fileId);
          return {
            ...rec,
            file
          };
        })
      );
      
      res.json(recommendationsWithFiles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI recommendations" });
    }
  });
  
  app.get("/api/deals/:dealId/ai-files", async (req, res) => {
    try {
      const files = await storage.getFilesWithAIRecommendations(req.params.dealId);
      res.json(files);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI files" });
    }
  });
  
  app.post("/api/file-deals/:fileDealId/accept", isAuthenticated, async (req: AuthenticatedRequest, res: express.Response) => {
    try {
      const userId = req.user?.id || "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const fileDealId = (req as any).params.fileDealId;
      await storage.updateFileDealUserAction(fileDealId, 'accepted', userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to accept recommendation" });
    }
  });
  
  app.post("/api/file-deals/:fileDealId/reject", isAuthenticated, async (req: AuthenticatedRequest, res: express.Response) => {
    try {
      const userId = req.user?.id || "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const fileDealId = (req as any).params.fileDealId;
      await storage.updateFileDealUserAction(fileDealId, 'rejected', userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reject recommendation" });
    }
  });
  
  // User routes
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });
  
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  // Task Section routes
  app.get("/api/deals/:dealId/task-sections", async (req, res) => {
    try {
      const sections = await storage.getTaskSectionsByDeal(req.params.dealId);
      res.json(sections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task sections" });
    }
  });

  app.post("/api/task-sections", async (req, res) => {
    try {
      const sectionData = insertTaskSectionSchema.parse(req.body);
      const section = await storage.createTaskSection(sectionData);
      res.status(201).json(section);
    } catch (error) {
      res.status(400).json({ error: "Invalid task section data" });
    }
  });

  app.patch("/api/task-sections/:id", async (req, res) => {
    try {
      const section = await storage.updateTaskSection(req.params.id, req.body);
      res.json(section);
    } catch (error) {
      res.status(500).json({ error: "Failed to update task section" });
    }
  });

  app.delete("/api/task-sections/:id", async (req, res) => {
    try {
      await storage.deleteTaskSection(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task section" });
    }
  });

  // Task routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getAllTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.get("/api/deals/:dealId/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasksByDeal(req.params.dealId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks for deal" });
    }
  });

  app.get("/api/task-sections/:sectionId/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasksBySection(req.params.sectionId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks for section" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const taskData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid task data" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.updateTask(req.params.id, req.body);
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      await storage.deleteTask(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // Subtask routes (actually tasks with parentId)
  app.get("/api/tasks/:parentId/subtasks", async (req, res) => {
    try {
      // Get all tasks and filter by parentId
      const allTasks = await storage.getAllTasks();
      const subtasks = allTasks.filter(task => task.parentId === req.params.parentId);
      res.json(subtasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch subtasks" });
    }
  });

  // Task Comment routes
  app.get("/api/tasks/:taskId/comments", async (req, res) => {
    try {
      const comments = await storage.getTaskComments(req.params.taskId);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task comments" });
    }
  });

  app.post("/api/task-comments", async (req, res) => {
    try {
      const commentData = insertTaskCommentSchema.parse(req.body);
      const comment = await storage.createTaskComment(commentData);
      res.status(201).json(comment);
    } catch (error) {
      res.status(400).json({ error: "Invalid comment data" });
    }
  });

  app.patch("/api/task-comments/:id", async (req, res) => {
    try {
      const { content } = req.body;
      const comment = await storage.updateTaskComment(req.params.id, content);
      res.json(comment);
    } catch (error) {
      res.status(500).json({ error: "Failed to update comment" });
    }
  });

  app.delete("/api/task-comments/:id", async (req, res) => {
    try {
      await storage.deleteTaskComment(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // Task Attachment routes
  app.get("/api/tasks/:taskId/attachments", async (req, res) => {
    try {
      const attachments = await storage.getTaskAttachments(req.params.taskId);
      res.json(attachments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task attachments" });
    }
  });

  // File Task Connections - Get tasks attached to a file
  app.get("/api/files/:fileId/tasks", async (req, res) => {
    try {
      const tasks = await storage.getFileTaskConnections(req.params.fileId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch file task connections" });
    }
  });

  app.post("/api/task-attachments", async (req, res) => {
    try {
      const attachmentData = insertTaskAttachmentSchema.parse(req.body);
      const attachment = await storage.createTaskAttachment(attachmentData);
      res.status(201).json(attachment);
    } catch (error) {
      res.status(400).json({ error: "Invalid attachment data" });
    }
  });

  app.delete("/api/task-attachments/:id", async (req, res) => {
    try {
      await storage.deleteTaskAttachment(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete attachment" });
    }
  });

  // Task History routes
  app.get("/api/tasks/:taskId/history", async (req, res) => {
    try {
      const history = await storage.getTaskHistory(req.params.taskId);
      res.json(history);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task history" });
    }
  });

  // Reorder subtasks
  app.post("/api/tasks/:parentId/reorder-subtasks", async (req, res) => {
    try {
      const { parentId } = req.params;
      const { subtaskIds } = req.body; // Array of subtask IDs in new order
      
      if (!Array.isArray(subtaskIds)) {
        return res.status(400).json({ error: "subtaskIds must be an array" });
      }
      
      await storage.reorderSubtasks(parentId, subtaskIds);
      res.status(200).json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reorder subtasks" });
    }
  });

  // ============================================
  // FILE UPLOAD AND OBJECT STORAGE ROUTES
  // ============================================

  // Get upload URL for file uploads
  app.post("/api/files/upload-url", isAuthenticated, async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Handle file metadata after upload and set ACL policy
  app.post("/api/files/upload-complete", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { uploadURL, fileName, fileSize, fileType, dealId, documentTypeId, visibility = "private" } = req.body;
      
      if (!uploadURL || !fileName) {
        return res.status(400).json({ error: "uploadURL and fileName are required" });
      }

      const userId = req.user?.id || "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const objectStorageService = new ObjectStorageService();
      
      // Set ACL policy for the uploaded file
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        uploadURL,
        {
          owner: userId,
          visibility: visibility, // "public" or "private"
          // Additional ACL rules can be added here based on deal/vault context
        }
      );

      // Create file record in database
      const fileData = {
        name: fileName,
        type: fileType || "document",
        size: fileSize || 0,
        uploadedBy: userId,
        dealId: dealId || null,
        objectPath: objectPath, // Store the normalized object path
        documentTypeId: documentTypeId || null, // SAVE THE DOCUMENT TYPE ID!
      };

      const file = await storage.createFile(fileData);
      res.status(201).json({ file, objectPath });
    } catch (error) {
      console.error("Error completing file upload:", error);
      res.status(500).json({ error: "Failed to complete file upload" });
    }
  });

  // Serve private files with access control
  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user?.id || "f16aed57-3e58-4788-a1e4-3358eb01845e";
      const objectStorageService = new ObjectStorageService();
      
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      
      if (!canAccess) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      await objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error accessing file:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.status(404).json({ error: "File not found" });
      }
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve public assets (for website assets, logos, etc.)
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    try {
      const filePath = req.params.filePath;
      const objectStorageService = new ObjectStorageService();
      
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      
      await objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error serving public file:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // AI Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      // Get current context data
      const [deals, activities, files] = await Promise.all([
        storage.getAllDeals(),
        storage.getAllActivities(),
        storage.getAllFiles()
      ]);

      const chatRequest: ChatRequest = {
        message,
        context: {
          deals,
          activities,
          files
        }
      };

      const response = await processAIChat(chatRequest);
      res.json(response);
    } catch (error) {
      console.error('Chat API Error:', error);
      res.status(500).json({ 
        response: "I'm having trouble processing your request. Please try again.",
        error: "Internal server error"
      });
    }
  });

  // Lender contacts routes
  app.get("/api/lenders/:lenderId/contacts", async (req, res) => {
    try {
      const contacts = await storage.getLenderContacts(req.params.lenderId);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lender contacts" });
    }
  });

  app.post("/api/lenders/:lenderId/contacts", async (req, res) => {
    try {
      const validatedData = insertLenderContactSchema.parse({
        ...req.body,
        lenderId: req.params.lenderId
      });
      const contact = await storage.createLenderContact(validatedData);
      res.json(contact);
    } catch (error) {
      res.status(400).json({ error: "Invalid contact data" });
    }
  });

  // Get deals for a specific lender through placements
  app.get("/api/lenders/:lenderId/deals", async (req, res) => {
    try {
      const deals = await storage.getDealsByLender(req.params.lenderId);
      res.json(deals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lender deals" });
    }
  });

  // Deal-Lender relationship routes
  app.get("/api/deals/:dealId/lenders", async (req, res) => {
    try {
      const dealLenders = await storage.getDealLenders(req.params.dealId);
      
      // Enrich with lender details
      const enrichedLenders = await Promise.all(
        dealLenders.map(async (dl) => {
          const lender = await storage.getLender(dl.lenderId);
          return {
            ...dl,
            lender
          };
        })
      );
      
      res.json(enrichedLenders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deal lenders" });
    }
  });

  app.post("/api/deals/:dealId/lenders", async (req, res) => {
    try {
      const validatedData = insertDealLenderSchema.parse({
        ...req.body,
        dealId: req.params.dealId
      });
      const dealLender = await storage.addLenderToDeal(validatedData);
      res.json(dealLender);
    } catch (error) {
      res.status(400).json({ error: "Invalid deal-lender data" });
    }
  });

  app.put("/api/deal-lenders/:id", async (req, res) => {
    try {
      const updated = await storage.updateDealLender(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update deal-lender relationship" });
    }
  });

  app.delete("/api/deals/:dealId/lenders/:lenderId", async (req, res) => {
    try {
      await storage.removeLenderFromDeal(req.params.dealId, req.params.lenderId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to remove lender from deal" });
    }
  });

  // Email endpoints
  app.post("/api/emails", async (req, res) => {
    try {
      const emailData = {
        id: crypto.randomUUID(),
        subject: req.body.subject,
        body: req.body.body || "",
        sender: req.body.sender || "user@levfinance.com",
        senderName: req.body.senderName || "User",
        recipients: req.body.recipients ? req.body.recipients.split(",").map((r: string) => r.trim()) : [],
        receivedAt: new Date(req.body.sentAt || Date.now()),
        ownerId: "f16aed57-3e58-4788-a1e4-3358eb01845e", // Default user
        isUnread: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      const [newEmail] = await db.insert(emails).values(emailData).returning();
      res.json(newEmail);
    } catch (error) {
      console.error('Error creating email:', error);
      res.status(500).json({ error: "Failed to create email" });
    }
  });

  // Create email reference
  app.post("/api/email-references", async (req, res) => {
    try {
      console.log("Creating email reference with data:", req.body);
      const data = {
        ...req.body,
        createdBy: req.user?.id || "f16aed57-3e58-4788-a1e4-3358eb01845e"
      };
      console.log("Final email reference data:", data);
      const reference = await storage.createEmailReference(data);
      console.log("Created email reference:", reference);
      res.json(reference);
    } catch (error) {
      console.error("Error creating email reference:", error);
      console.error("Error details:", error);
      res.status(500).json({ error: "Failed to create email reference" });
    }
  });

  // Get emails for a placement using email references
  app.get("/api/placements/:placementId/emails", async (req, res) => {
    try {
      const placementId = req.params.placementId;
      
      // Get emails linked to this placement via email references
      const placementEmails = await storage.getEmailsByEntity("placement", placementId);
      
      res.json(placementEmails);
    } catch (error) {
      console.error('Error fetching placement emails:', error);
      res.status(500).json({ error: "Failed to fetch placement emails" });
    }
  });

  // Update placement (for notes, status, etc.)
  app.patch("/api/placements/:placementId", async (req, res) => {
    try {
      const placementId = req.params.placementId;
      const updates = req.body;
      
      // Get the current placement to track status changes
      const currentPlacement = await storage.getPlacement(placementId);
      if (!currentPlacement) {
        return res.status(404).json({ error: "Placement not found" });
      }
      
      // Update the placement
      const updatedPlacement = await storage.updatePlacement(placementId, updates);
      
      // If status changed, create a notification
      if (updates.status && updates.status !== currentPlacement.status) {
        await storage.createPlacementStatusHistory({
          placementId: placementId,
          dealId: currentPlacement.dealId,
          lenderId: currentPlacement.lenderId,
          previousStatus: currentPlacement.status,
          newStatus: updates.status,
          changedAt: new Date(),
          changedBy: null, // Would need to get from session if we had auth
          isRead: false,
        });
      }
      
      res.json(updatedPlacement);
    } catch (error) {
      console.error('Error updating placement:', error);
      res.status(500).json({ error: "Failed to update placement" });
    }
  });

  // Launch email workflow - updates deal status and creates emails with references
  app.post("/api/deals/:dealId/launch-email", async (req, res) => {
    try {
      const { dealId } = req.params;
      const { emailSubject, emailBody, selectedPlacementIds } = req.body;
      
      // Update deal status to "Reaching out to Lenders"
      await storage.updateDeal(dealId, { 
        status: "Reaching out to Lenders" 
      });
      
      // Update all vaults for this deal to live status
      const dealVaults = await storage.getVaultsByDeal(dealId);
      console.log(`[Launch] Updating ${dealVaults.length} vaults to live status`);
      for (const vault of dealVaults) {
        await storage.updateVault(vault.id, {
          isActive: true  // Make vault active/live
        });
        console.log(`[Launch] Updated vault ${vault.id} to live status`);
      }
      
      // Get selected placements
      const placements = await storage.getPlacementsByDeal(dealId);
      const selectedPlacements = selectedPlacementIds 
        ? placements.filter(p => selectedPlacementIds.includes(p.id))
        : placements;
      
      const createdEmails = [];
      
      for (const placement of selectedPlacements) {
        // Get lender and contact info
        const lender = await storage.getLender(placement.lenderId);
        const contacts = await storage.getLenderContacts(placement.lenderId);
        const primaryContact = contacts.find(c => c.id === placement.lenderContactId) || contacts[0];
        
        // Create email
        const email = await storage.createEmail({
          subject: emailSubject || `Deal Opportunity - ${dealId}`,
          body: emailBody || "Please find attached deal information.",
          sender: "user@levfinance.com",
          senderName: "Deal Team",
          recipients: primaryContact?.email ? [primaryContact.email] : [],
          receivedAt: new Date(),
          ownerId: "f16aed57-3e58-4788-a1e4-3358eb01845e", // Default user
          isRead: false,
          importance: "normal"
        });
        
        // Create email references for placement and lender
        await storage.createEmailReference({
          emailId: email.id,
          entityType: "placement",
          entityId: placement.id,
          createdBy: "f16aed57-3e58-4788-a1e4-3358eb01845e"
        });
        
        await storage.createEmailReference({
          emailId: email.id,
          entityType: "lender",
          entityId: placement.lenderId,
          createdBy: "f16aed57-3e58-4788-a1e4-3358eb01845e"
        });
        
        // Get current status before updating
        const currentPlacement = await storage.getPlacement(placement.id);
        if (currentPlacement && currentPlacement.status !== "sent") {
          // Update placement status
          await storage.updatePlacement(placement.id, {
            status: "sent"
          });
          
          // Create notification for status change
          await storage.createPlacementStatusHistory({
            placementId: placement.id,
            dealId: placement.dealId,
            lenderId: placement.lenderId,
            previousStatus: currentPlacement.status,
            newStatus: "sent",
            changedAt: new Date(),
            changedBy: null,
            isRead: false,
          });
        }
        
        // Activate vault shares for this lender now that placement is sent
        const vaults = await storage.getVaultsByDeal(dealId);
        console.log(`[Launch] Found ${vaults.length} vaults for deal ${dealId}`);
        
        for (const vault of vaults) {
          const vaultShares = await storage.getVaultShares(vault.id);
          console.log(`[Launch] Vault ${vault.id} has ${vaultShares.length} shares`);
          
          // Find shares for this lender
          const lenderShares = vaultShares.filter(s => s.lenderId === placement.lenderId);
          console.log(`[Launch] Found ${lenderShares.length} shares for lender ${placement.lenderId}`);
          
          for (const lenderShare of lenderShares) {
            if (!lenderShare.isActive) {
              console.log(`[Launch] Activating share ${lenderShare.id} for lender ${placement.lenderId}`);
              await storage.updateVaultShare(lenderShare.id, {
                isActive: true
              });
            } else {
              console.log(`[Launch] Share ${lenderShare.id} already active`);
            }
          }
        }
        
        createdEmails.push(email);
      }
      
      res.json({ 
        success: true, 
        emailsCreated: createdEmails.length,
        dealStatus: "Reaching out to Lenders"
      });
    } catch (error) {
      console.error('Error launching email workflow:', error);
      res.status(500).json({ error: "Failed to launch email workflow" });
    }
  });

  // Placement notification endpoints
  app.get("/api/deals/:dealId/placement-notifications", async (req, res) => {
    try {
      const { dealId } = req.params;
      const notifications = await storage.getPlacementNotificationsByDeal(dealId);
      res.json(notifications);
    } catch (error) {
      console.error('Error fetching placement notifications:', error);
      res.status(500).json({ error: "Failed to fetch placement notifications" });
    }
  });

  app.post("/api/deals/:dealId/placement-notifications/mark-read", async (req, res) => {
    try {
      const { dealId } = req.params;
      await storage.markNotificationsAsRead(dealId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      res.status(500).json({ error: "Failed to mark notifications as read" });
    }
  });

  // Placements endpoints
  app.post("/api/deals/:dealId/placements/bulk", async (req, res) => {
    try {
      const { lenderIds } = req.body;
      const dealId = req.params.dealId;
      
      if (!lenderIds || !Array.isArray(lenderIds)) {
        return res.status(400).json({ error: "lenderIds must be an array" });
      }
      
      const createdPlacements = [];
      
      for (const lenderId of lenderIds) {
        // Get the first contact for this lender
        const contacts = await storage.getLenderContacts(lenderId);
        const firstContact = contacts[0];
        
        // Create placement with status "New" and nextSteps "Launch Deal"
        const placement = await storage.createPlacement({
          dealId,
          lenderId,
          lenderContactId: firstContact?.id || "",
          status: "new",
          nextSteps: "Launch Deal",
          description: null,
          lenderProgramId: null,
        });
        
        // Create corresponding vault_share for each vault in this deal (inactive since status is "new")
        const vaults = await storage.getVaultsByDeal(dealId);
        for (const vault of vaults) {
          // Get lender details for the share name
          const lender = await storage.getLender(lenderId);
          
          // Check if vault_share already exists
          const existingShares = await storage.getVaultShares(vault.id);
          const existingShare = existingShares.find(s => s.lenderId === lenderId);
          
          if (!existingShare) {
            console.log(`[Placement] Creating vault share for lender ${lenderId} on vault ${vault.id}`);
            await storage.createVaultShare({
              vaultId: vault.id,
              shareType: 'lender',
              lenderId: lenderId,
              sponsorId: null,
              shareName: `${lender?.name || 'Unknown Lender'} - Vault Access`,
              accessMode: vault.defaultAccessMode || 'anyone_at_org',
              permissionLevel: vault.defaultPermissionLevel || 'view',
              requireNda: vault.defaultRequireNda || false,
              watermark: vault.defaultWatermark || false,
              isActive: false, // Starts as inactive since placement is "new"
            });
            console.log(`[Placement] Created vault share for lender ${lenderId} with isActive: false`);
          } else {
            console.log(`[Placement] Vault share already exists for lender ${lenderId} on vault ${vault.id}`);
          }
        }
        
        createdPlacements.push(placement);
      }
      
      res.json(createdPlacements);
    } catch (error) {
      console.error('Error creating placements:', error);
      res.status(500).json({ error: "Failed to create placements" });
    }
  });

  app.get("/api/deals/:dealId/placements-with-details", async (req, res) => {
    try {
      const placements = await storage.getPlacementsByDeal(req.params.dealId);
      
      // Enrich with lender and contact details
      const enrichedPlacements = await Promise.all(
        placements.map(async (placement) => {
          const lender = await storage.getLender(placement.lenderId);
          let primaryContact = undefined;
          if (placement.lenderContactId) {
            const contacts = await storage.getLenderContacts(placement.lenderId);
            primaryContact = contacts.find(c => c.id === placement.lenderContactId);
          }
          
          return {
            ...placement,
            lender: lender || { name: 'Unknown Lender' },
            primaryContact,
            // Use updatedAt as modifiedAt for compatibility with the UI
            modifiedAt: placement.updatedAt
          };
        })
      );
      
      res.json(enrichedPlacements);
    } catch (error) {
      console.error('Error fetching placements:', error);
      res.status(500).json({ error: "Failed to fetch placements with details" });
    }
  });

  // Vault-Lender relationship routes
  app.get("/api/vaults/:vaultId/lenders", async (req, res) => {
    try {
      // Get vault shares for this vault
      const vaultShares = await storage.getVaultShares(req.params.vaultId);
      
      // Filter only lender shares (not sponsors or individuals)
      const lenderShares = vaultShares.filter(share => share.shareType === 'lender' && share.lenderId);
      
      // Enrich with lender details and format to match expected structure
      const enrichedLenders = await Promise.all(
        lenderShares.map(async (share) => {
          const lender = await storage.getLender(share.lenderId!);
          return {
            id: share.id,
            vaultId: share.vaultId,
            lenderId: share.lenderId,
            lender,
            canShare: share.permissionLevel === 'full', // Full access can share
            canView: true, // All shares can view
            addedAt: share.createdAt,
            addedBy: 'system', // Default to system
            isActive: share.isActive // Include the active status
          };
        })
      );
      
      res.json(enrichedLenders);
    } catch (error) {
      console.error("Error fetching vault lenders:", error);
      res.status(500).json({ error: "Failed to fetch vault lenders" });
    }
  });

  app.post("/api/vaults/:vaultId/lenders", async (req, res) => {
    try {
      const validatedData = insertVaultLenderSchema.parse({
        ...req.body,
        vaultId: req.params.vaultId
      });
      const vaultLender = await storage.addLenderToVault(validatedData);
      res.json(vaultLender);
    } catch (error) {
      res.status(400).json({ error: "Invalid vault-lender data" });
    }
  });

  app.delete("/api/vaults/:vaultId/lenders/:lenderId", async (req, res) => {
    try {
      await storage.removeLenderFromVault(req.params.vaultId, req.params.lenderId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to remove lender from vault" });
    }
  });

  // Sponsor routes
  app.get("/api/sponsors", async (req, res) => {
    try {
      const sponsors = await storage.getAllSponsors();
      res.json(sponsors);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sponsors" });
    }
  });

  app.get("/api/sponsors/:id", async (req, res) => {
    try {
      const sponsor = await storage.getSponsor(req.params.id);
      if (!sponsor) {
        return res.status(404).json({ error: "Sponsor not found" });
      }
      res.json(sponsor);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sponsor" });
    }
  });

  app.post("/api/sponsors", async (req, res) => {
    try {
      const validatedData = insertSponsorSchema.parse(req.body);
      const sponsor = await storage.createSponsor(validatedData);
      res.json(sponsor);
    } catch (error) {
      res.status(400).json({ error: "Invalid sponsor data" });
    }
  });

  app.put("/api/sponsors/:id", async (req, res) => {
    try {
      const sponsor = await storage.updateSponsor(req.params.id, req.body);
      res.json(sponsor);
    } catch (error) {
      res.status(500).json({ error: "Failed to update sponsor" });
    }
  });

  // Get all borrower-scoped files for a specific sponsor
  app.get("/api/sponsors/:sponsorId/files", async (req, res) => {
    try {
      const files = await storage.getFilesBySponsor(req.params.sponsorId);
      console.log(`[SPONSOR FILES] Found ${files.length} files for sponsor ${req.params.sponsorId}`);
      res.json(files);
    } catch (error) {
      console.error("Error fetching sponsor files:", error);
      res.status(500).json({ error: "Failed to fetch sponsor files" });
    }
  });

  // Get sponsor files grouped by document type
  app.get("/api/sponsors/:sponsorId/files-by-type", async (req, res) => {
    try {
      const groupedFiles = await storage.getSponsorFilesGroupedByType(req.params.sponsorId);
      // Convert Map to object for JSON serialization
      const result: Record<string, any> = {};
      for (const [docType, files] of groupedFiles) {
        result[docType] = files;
      }
      res.json(result);
    } catch (error) {
      console.error("Error fetching grouped sponsor files:", error);
      res.status(500).json({ error: "Failed to fetch grouped sponsor files" });
    }
  });

  // Sponsor contacts routes
  app.get("/api/sponsor-contacts", async (req, res) => {
    try {
      const ownerId = '00e18616-bd82-4c7b-9187-bec69cc7a4b8'; // Default owner ID
      const contacts = await storage.getAllSponsorContacts(ownerId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching sponsor contacts:", error);
      res.status(500).json({ error: "Failed to fetch sponsor contacts" });
    }
  });

  app.get("/api/sponsors/:id/contacts", async (req, res) => {
    try {
      const contacts = await storage.getSponsorContacts(req.params.id);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching sponsor contacts:", error);
      res.status(500).json({ error: "Failed to fetch sponsor contacts" });
    }
  });

  // Network page routes
  app.get("/api/network/companies", async (req, res) => {
    try {
      const ownerId = '00e18616-bd82-4c7b-9187-bec69cc7a4b8'; // Default owner ID
      const type = req.query.type as 'all' | 'sponsor' | 'lender' | undefined;
      const companies = await storage.getNetworkCompanies(ownerId, type);
      res.json(companies);
    } catch (error) {
      console.error("Error fetching network companies:", error);
      res.status(500).json({ error: "Failed to fetch network companies" });
    }
  });

  app.get("/api/network/contacts", async (req, res) => {
    try {
      const ownerId = '00e18616-bd82-4c7b-9187-bec69cc7a4b8'; // Default owner ID
      const type = req.query.type as 'all' | 'sponsor' | 'lender' | undefined;
      const contacts = await storage.getNetworkContacts(ownerId, type);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching network contacts:", error);
      res.status(500).json({ error: "Failed to fetch network contacts" });
    }
  });

  // Lender routes
  app.get("/api/lenders", async (req, res) => {
    try {
      const lenders = await storage.getAllLenders();
      res.json(lenders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lenders" });
    }
  });

  // Filtered lenders route - MUST come before /:id route to avoid conflicts
  app.get("/api/lenders/filtered", async (req, res) => {
    try {
      const { locations, assetTypes, lenderTypes } = req.query;
      
      // Parse query parameters into arrays
      const parseArray = (param: any): string[] => {
        if (!param) return [];
        if (Array.isArray(param)) return param.filter(Boolean);
        if (typeof param === 'string') return param.split(',').filter(Boolean);
        return [];
      };
      
      const filters = {
        locations: parseArray(locations),
        assetTypes: parseArray(assetTypes),
        lenderTypes: parseArray(lenderTypes)
      };
      
      const filteredLenders = await storage.filterLenders(filters);
      res.json(filteredLenders);
    } catch (error) {
      console.error("Error filtering lenders:", error);
      res.status(500).json({ error: "Failed to filter lenders" });
    }
  });

  app.get("/api/lenders/:id", async (req, res) => {
    try {
      const lender = await storage.getLender(req.params.id);
      if (!lender) {
        return res.status(404).json({ error: "Lender not found" });
      }
      res.json(lender);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lender" });
    }
  });

  // Pulse items route
  app.get("/api/pulse-items", async (req, res) => {
    try {
      const pulseItems = await storage.getAllPulseItems();
      res.json(pulseItems);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pulse items" });
    }
  });

  // Recent terms route
  app.get("/api/recent-terms", async (req, res) => {
    try {
      const recentTerms = await storage.getAllRecentTerms();
      res.json(recentTerms);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent terms" });
    }
  });

  // Lender Program routes
  app.get("/api/lenders/:lenderId/programs", async (req, res) => {
    try {
      const programs = await storage.getLenderPrograms(req.params.lenderId);
      res.json(programs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lender programs" });
    }
  });

  app.get("/api/lender-programs/:id", async (req, res) => {
    try {
      const program = await storage.getLenderProgram(req.params.id);
      if (!program) {
        return res.status(404).json({ error: "Lender program not found" });
      }
      res.json(program);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lender program" });
    }
  });

  // File Request routes
  app.get("/api/deals/:dealId/file-requests", async (req, res) => {
    try {
      const requests = await storage.getFileRequests(req.params.dealId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching file requests:", error);
      res.status(500).json({ error: "Failed to fetch file requests" });
    }
  });

  app.get("/api/deals/:dealId/file-requests/pending", async (req, res) => {
    try {
      const requests = await storage.getPendingFileRequests(req.params.dealId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching pending file requests:", error);
      res.status(500).json({ error: "Failed to fetch pending file requests" });
    }
  });

  app.post("/api/file-requests", async (req, res) => {
    try {
      const validatedData = insertFileRequestSchema.parse(req.body);
      const fileRequest = await storage.createFileRequest(validatedData);
      res.json(fileRequest);
    } catch (error) {
      console.error("Error creating file request:", error);
      res.status(400).json({ error: "Invalid file request data" });
    }
  });

  app.put("/api/file-requests/:id", async (req, res) => {
    try {
      const fileRequest = await storage.updateFileRequest(req.params.id, req.body);
      res.json(fileRequest);
    } catch (error) {
      console.error("Error updating file request:", error);
      res.status(500).json({ error: "Failed to update file request" });
    }
  });

  app.post("/api/file-requests/:id/fulfill", async (req, res) => {
    try {
      const { fileId } = req.body;
      await storage.fulfillFileRequest(req.params.id, fileId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error fulfilling file request:", error);
      res.status(500).json({ error: "Failed to fulfill file request" });
    }
  });

  // Get sponsor contacts for a deal
  app.get("/api/deals/:dealId/sponsor-contacts", async (req, res) => {
    try {
      const deal = await storage.getDeal(req.params.dealId);
      if (!deal || !deal.sponsorId) {
        return res.json([]);
      }
      const contacts = await storage.getSponsorContacts(deal.sponsorId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching sponsor contacts:", error);
      res.status(500).json({ error: "Failed to fetch sponsor contacts" });
    }
  });

  // Get lender contacts for a deal
  app.get("/api/deals/:dealId/lender-contacts", async (req, res) => {
    try {
      const dealLenders = await storage.getDealLenders(req.params.dealId);
      const contacts = await Promise.all(
        dealLenders.map(async (dl) => {
          const lenderContacts = await storage.getLenderContacts(dl.lenderId);
          return lenderContacts;
        })
      );
      res.json(contacts.flat());
    } catch (error) {
      console.error("Error fetching lender contacts:", error);
      res.status(500).json({ error: "Failed to fetch lender contacts" });
    }
  });

  // Document types route
  app.get("/api/document-types", async (req, res) => {
    try {
      const docTypes = await storage.getDocumentTypes();
      res.json(docTypes);
    } catch (error) {
      console.error("Error fetching document types:", error);
      res.status(500).json({ error: "Failed to fetch document types" });
    }
  });

  // ============ VAULT SHARING ROUTES ============
  
  // Get all shares for a vault
  app.get("/api/vaults/:vaultId/shares", async (req, res) => {
    try {
      const shares = await storage.getVaultShares(req.params.vaultId);
      res.json(shares);
    } catch (error) {
      console.error("Error fetching vault shares:", error);
      res.status(500).json({ error: "Failed to fetch vault shares" });
    }
  });

  // Get a specific share
  app.get("/api/vault-shares/:id", async (req, res) => {
    try {
      const share = await storage.getVaultShare(req.params.id);
      if (!share) {
        return res.status(404).json({ error: "Share not found" });
      }
      res.json(share);
    } catch (error) {
      console.error("Error fetching vault share:", error);
      res.status(500).json({ error: "Failed to fetch vault share" });
    }
  });

  // Create a new share
  app.post("/api/vaults/:vaultId/shares", async (req, res) => {
    try {
      const shareData = {
        ...req.body,
        vaultId: req.params.vaultId,
      };
      const share = await storage.createVaultShare(shareData);
      
      // Only generate access token for non-individual shares
      let accessToken = null;
      if (share.shareType !== 'individual') {
        // Generate access token for lender/sponsor shares
        accessToken = await storage.createVaultAccessToken({
          vaultShareId: share.id,
          sentToEmail: req.body.sentToEmail,
          emailDomain: req.body.emailDomain,
        });
      }
      
      res.json({ share, accessToken });
    } catch (error) {
      console.error("Error creating vault share:", error);
      res.status(500).json({ error: "Failed to create vault share" });
    }
  });

  // Update a share
  app.put("/api/vault-shares/:id", async (req, res) => {
    try {
      const share = await storage.updateVaultShare(req.params.id, req.body);
      res.json(share);
    } catch (error) {
      console.error("Error updating vault share:", error);
      res.status(500).json({ error: "Failed to update vault share" });
    }
  });

  // Delete a share
  app.delete("/api/vault-shares/:id", async (req, res) => {
    try {
      await storage.deleteVaultShare(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting vault share:", error);
      res.status(500).json({ error: "Failed to delete vault share" });
    }
  });

  // Backfill sponsor vault shares for existing vaults
  app.post("/api/vaults/backfill-sponsor-shares", async (req, res) => {
    try {
      let created = 0;
      let skipped = 0;
      
      // Get all deals with sponsors
      const deals = await storage.getAllDeals();
      const dealsWithSponsors = deals.filter(d => d.sponsorId);
      
      for (const deal of dealsWithSponsors) {
        // Get all vaults for this deal
        const vaults = await storage.getVaultsByDeal(deal.id);
        
        for (const vault of vaults) {
          // Check if vault_share already exists for this sponsor
          const existingShares = await storage.getVaultShares(vault.id);
          const existingShare = existingShares.find(s => s.sponsorId === deal.sponsorId);
          
          if (!existingShare && deal.sponsorId) {
            // Get sponsor details for the share name
            const sponsor = await storage.getSponsor(deal.sponsorId);
            
            await storage.createVaultShare({
              vaultId: vault.id,
              shareType: 'sponsor',
              lenderId: null,
              sponsorId: deal.sponsorId,
              shareName: `${sponsor?.name || 'Unknown Sponsor'} - Vault Access`,
              accessMode: vault.defaultAccessMode || 'anyone_at_org',
              permissionLevel: 'full', // Sponsors always get full access
              requireNda: vault.defaultRequireNda === true,
              watermark: vault.defaultWatermark === true,
              isActive: true, // Sponsors get immediate access
            });
            
            console.log(`Backfilled vault share for sponsor ${deal.sponsorId} on vault ${vault.id}`);
            created++;
          } else {
            skipped++;
          }
        }
      }
      
      res.json({ 
        success: true, 
        message: `Backfilled ${created} sponsor vault shares, skipped ${skipped} existing ones` 
      });
    } catch (error) {
      console.error('Error backfilling sponsor vault shares:', error);
      res.status(500).json({ error: "Failed to backfill sponsor vault shares" });
    }
  });
  
  // Generate test access token for existing vault share
  app.post("/api/vault-shares/:shareId/generate-token", async (req, res) => {
    try {
      const { email, expiresIn = 3600 } = req.body;
      const shareId = req.params.shareId;
      
      console.log("Generating token for share:", shareId);
      
      // Get the vault share
      const share = await storage.getVaultShare(shareId);
      if (!share) {
        console.log("Share not found:", shareId);
        return res.status(404).json({ error: "Vault share not found" });
      }
      
      console.log("Share found, creating access token");
      
      // Generate a unique token
      const tokenString = Math.random().toString(36).substring(2) + Date.now().toString(36);
      
      // Create access token for this share
      const accessToken = await storage.createVaultAccessToken({
        vaultShareId: shareId,
        accessToken: tokenString,
        expiresAt: new Date(Date.now() + expiresIn * 1000),
        sentToEmail: email || 'test@example.com',
      });
      
      console.log("Access token created:", accessToken.id);
      
      // Return JSON response
      return res.json({ 
        success: true, 
        token: accessToken.accessToken,
        expiresAt: accessToken.expiresAt,
      });
    } catch (error) {
      console.error("Failed to generate test token:", error);
      // Ensure we return JSON even on error
      return res.status(500).json({ 
        error: "Failed to generate test token",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // ============ CUSTOM GROUP ROUTES ============
  
  // Get custom groups (optionally filtered by deal)
  app.get("/api/custom-groups", async (req, res) => {
    try {
      const { dealId } = req.query;
      const groups = await storage.getCustomGroups(dealId as string);
      res.json(groups);
    } catch (error) {
      console.error("Error fetching custom groups:", error);
      res.status(500).json({ error: "Failed to fetch custom groups" });
    }
  });

  // Create a custom group
  app.post("/api/custom-groups", async (req, res) => {
    try {
      const group = await storage.createCustomGroup(req.body);
      res.json(group);
    } catch (error) {
      console.error("Error creating custom group:", error);
      res.status(500).json({ error: "Failed to create custom group" });
    }
  });

  // Update a custom group
  app.put("/api/custom-groups/:id", async (req, res) => {
    try {
      const group = await storage.updateCustomGroup(req.params.id, req.body);
      res.json(group);
    } catch (error) {
      console.error("Error updating custom group:", error);
      res.status(500).json({ error: "Failed to update custom group" });
    }
  });

  // Delete a custom group
  app.delete("/api/custom-groups/:id", async (req, res) => {
    try {
      await storage.deleteCustomGroup(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting custom group:", error);
      res.status(500).json({ error: "Failed to delete custom group" });
    }
  });

  // ============ VAULT ACCESS TOKEN ROUTES ============
  
  // Get access tokens for a share
  app.get("/api/vault-shares/:shareId/tokens", async (req, res) => {
    try {
      const tokens = await storage.getVaultAccessTokensByShare(req.params.shareId);
      res.json(tokens);
    } catch (error) {
      console.error("Error fetching access tokens:", error);
      res.status(500).json({ error: "Failed to fetch access tokens" });
    }
  });

  // Create new access token
  app.post("/api/vault-shares/:shareId/tokens", async (req, res) => {
    try {
      const token = await storage.createVaultAccessToken({
        ...req.body,
        vaultShareId: req.params.shareId,
      });
      res.json(token);
    } catch (error) {
      console.error("Error creating access token:", error);
      res.status(500).json({ error: "Failed to create access token" });
    }
  });

  // ============ CONTACT SEARCH ROUTES ============
  
  // Search contacts across users, lenders, and sponsors
  app.get("/api/contacts/search", async (req, res) => {
    try {
      const query = (req.query.q as string || '').toLowerCase();
      const results: any[] = [];
      
      if (!query || query.length < 2) {
        return res.json(results);
      }
      
      // Search users
      const users = await storage.getAllUsers();
      const matchingUsers = users.filter(u => 
        u.email?.toLowerCase().includes(query) ||
        u.firstName?.toLowerCase().includes(query) ||
        u.lastName?.toLowerCase().includes(query)
      ).map(u => ({
        type: 'user',
        id: u.id,
        name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
        email: u.email,
        avatar: u.avatar,
      }));
      results.push(...matchingUsers);
      
      // Search lender contacts - need to get all lenders and their contacts
      const allLenders = await storage.getAllLenders();
      const allLenderContacts: any[] = [];
      
      for (const lender of allLenders) {
        const contacts = await storage.getLenderContacts(lender.id);
        allLenderContacts.push(...contacts);
      }
      
      const matchingLenderContacts = allLenderContacts.filter((lc: any) =>
        lc.email?.toLowerCase().includes(query) ||
        lc.firstName?.toLowerCase().includes(query) ||
        lc.lastName?.toLowerCase().includes(query)
      ).map((lc: any) => ({
        type: 'lender_contact',
        id: lc.id,
        name: `${lc.firstName || ''} ${lc.lastName || ''}`.trim(),
        email: lc.email,
        lenderId: lc.lenderId,
      }));
      results.push(...matchingLenderContacts);
      
      // Search sponsors
      const sponsors = await storage.getAllSponsors();
      const matchingSponsors = sponsors.filter(s =>
        s.name?.toLowerCase().includes(query)
      ).map(s => ({
        type: 'sponsor',
        id: s.id,
        name: s.name,
        email: '',  // Sponsors don't have direct email field
      }));
      results.push(...matchingSponsors);
      
      res.json(results);
    } catch (error) {
      console.error('Error searching contacts:', error);
      res.status(500).json({ error: "Failed to search contacts" });
    }
  });
  
  // ============ VAULT AUTHORIZED EMAIL ROUTES ============
  
  // Get authorized emails for a share
  app.get("/api/vault-shares/:shareId/authorized-emails", async (req, res) => {
    try {
      const emails = await storage.getVaultAuthorizedEmails(req.params.shareId);
      res.json(emails);
    } catch (error) {
      console.error("Error fetching authorized emails:", error);
      res.status(500).json({ error: "Failed to fetch authorized emails" });
    }
  });

  // Add authorized email or invite individual
  app.post("/api/vault-shares/:shareId/authorized-emails", async (req, res) => {
    try {
      const { email: emailAddress, firstName, lastName } = req.body;
      const shareId = req.params.shareId;
      
      // Check if already authorized
      const existing = await storage.getVaultAuthorizedEmail(shareId, emailAddress);
      if (existing) {
        return res.status(400).json({ error: "Email already authorized" });
      }
      
      // Create authorized email entry
      const authorizedEmail = await storage.createVaultAuthorizedEmail({
        vaultShareId: shareId,
        email: emailAddress,
        firstName,
        lastName,
        authorizationSource: 'manual_invite',
        invitedByUserId: 'f16aed57-3e58-4788-a1e4-3358eb01845e', // Current user
        status: 'active',
        invitedAt: new Date(),
      });
      
      res.json(authorizedEmail);
    } catch (error) {
      console.error("Error adding authorized email:", error);
      res.status(500).json({ error: "Failed to add authorized email" });
    }
  });

  // Update authorized email
  app.put("/api/authorized-emails/:id", async (req, res) => {
    try {
      const email = await storage.updateVaultAuthorizedEmail(req.params.id, req.body);
      res.json(email);
    } catch (error) {
      console.error("Error updating authorized email:", error);
      res.status(500).json({ error: "Failed to update authorized email" });
    }
  });

  // Remove authorized email
  app.delete("/api/authorized-emails/:id", async (req, res) => {
    try {
      await storage.deleteVaultAuthorizedEmail(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing authorized email:", error);
      res.status(500).json({ error: "Failed to remove authorized email" });
    }
  });

  // ============ VAULT ACCESS LOG ROUTES ============
  
  // Get access logs for a share
  app.get("/api/vault-shares/:shareId/access-logs", async (req, res) => {
    try {
      const logs = await storage.getVaultAccessLogs(req.params.shareId);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching access logs:", error);
      res.status(500).json({ error: "Failed to fetch access logs" });
    }
  });

  // ============ PUBLIC VAULT ACCESS ROUTES ============
  
  // Verify vault access token and get vault info
  app.get("/api/vault/access/:token", async (req, res) => {
    try {
      const accessToken = await storage.getVaultAccessToken(req.params.token);
      if (!accessToken) {
        return res.status(404).json({ error: "Invalid access token" });
      }

      // Check if token is expired
      if (accessToken.expiresAt && new Date(accessToken.expiresAt) < new Date()) {
        return res.status(403).json({ error: "Access token expired" });
      }

      // Get the share and vault info
      const share = await storage.getVaultShare(accessToken.vaultShareId);
      if (!share) {
        return res.status(404).json({ error: "Share not found" });
      }

      // Get the vault directly using the vaultId from the share
      const vault = await storage.getVault(share.vaultId);
      if (!vault) {
        return res.status(404).json({ error: "Vault not found" });
      }

      // Get the deal information
      const deal = await storage.getDeal(vault.dealId);
      console.log("Vault dealId:", vault.dealId);
      console.log("Deal fetched:", deal);
      
      if (!deal) {
        console.error("Deal not found for vault:", vault.id, "dealId:", vault.dealId);
        return res.status(404).json({ error: "Deal not found" });
      }

      // Get the deal creator user details
      let dealCreator = null;
      try {
        if (deal.createdBy) {
          console.log("Attempting to fetch user:", deal.createdBy);
          const user = await storage.getUser(deal.createdBy);
          console.log("Deal creator user fetched:", user);
          if (user) {
            // Split the name into first and last
            const nameParts = user.name.split(' ');
            dealCreator = {
              id: user.id,
              firstName: nameParts[0] || user.name,
              lastName: nameParts.slice(1).join(' ') || '',
              email: user.email,
            };
            console.log("Deal creator formatted:", dealCreator);
          }
        }
      } catch (err) {
        console.error("Error fetching deal creator:", err);
      }

      // Get the sponsor details
      let sponsor = null;
      try {
        if (deal.sponsorId) {
          console.log("Attempting to fetch sponsor:", deal.sponsorId);
          sponsor = await storage.getSponsor(deal.sponsorId);
          console.log("Sponsor fetched:", sponsor);
        }
      } catch (err) {
        console.error("Error fetching sponsor:", err);
      }

      // Get the share creator details (from vault createdBy)
      let shareCreator = null;
      try {
        if (vault.createdBy) {
          console.log("Attempting to fetch share creator:", vault.createdBy);
          const user = await storage.getUser(vault.createdBy);
          if (user) {
            // Split the name into first and last
            const nameParts = user.name.split(' ');
            const companySettings = await storage.getCompanySettings();
            shareCreator = {
              id: user.id,
              firstName: nameParts[0] || user.name,
              lastName: nameParts.slice(1).join(' ') || '',
              email: user.email,
              company: companySettings ? { name: companySettings.companyName } : null,
            };
          }
        }
      } catch (err) {
        console.error("Error fetching share creator:", err);
      }

      // Update access tracking
      await storage.updateVaultAccessToken(accessToken.id, {
        lastAccessedAt: new Date(),
        accessCount: (accessToken.accessCount || 0) + 1,
        firstAccessedAt: accessToken.firstAccessedAt || new Date(),
      });

      // Log the access
      await storage.createVaultAccessLog({
        vaultShareId: share.id,
        accessTokenId: accessToken.id,
        eventType: 'vault_viewed',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || null,
      });

      const response = {
        vault: {
          ...vault,
          deal: {
            ...deal,
            sponsor, // Include the sponsor object within the deal
          },
        },
        share: {
          ...share,
          creator: shareCreator, // Include the share creator details
        },
        accessToken: {
          id: accessToken.id,
          permissions: {
            canDownload: true, // Both full and view can download
            canUpload: share.permissionLevel === 'full',
            canRequest: share.permissionLevel === 'full',
          },
        },
        dealCreator, // Include the deal creator at the top level
        isValid: true, // Add the missing field that frontend expects
        ndaSigned: true, // For now, assume NDA is signed (can be enhanced later)
      };
      
      console.log("Deal creator in response:", response.dealCreator);
      console.log("Sponsor in response:", response.vault.deal.sponsor);
      console.log("Sending response with deal:", response.vault.deal ? "Deal included" : "No deal");
      res.json(response);
    } catch (error) {
      console.error("Error accessing vault:", error);
      res.status(500).json({ error: "Failed to access vault" });
    }
  });

  // Accept NDA for vault access
  app.post("/api/vault/access/:token/nda-accept", async (req, res) => {
    try {
      const { accepted } = req.body;
      
      if (!accepted) {
        return res.status(400).json({ error: "NDA must be accepted to continue" });
      }
      
      const accessToken = await storage.getVaultAccessToken(req.params.token);
      if (!accessToken) {
        return res.status(404).json({ error: "Invalid access token" });
      }
      
      // Log NDA acceptance
      await storage.createVaultAccessLog({
        vaultShareId: accessToken.vaultShareId,
        accessTokenId: accessToken.id,
        eventType: 'nda_accepted',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || null,
      });
      
      res.json({ 
        success: true, 
        message: "NDA accepted successfully" 
      });
    } catch (error) {
      console.error("Error accepting NDA:", error);
      res.status(500).json({ error: "Failed to record NDA acceptance" });
    }
  });
  
  // Request access to vault (for users not yet authorized)
  app.post("/api/vault/access/:token/request", async (req, res) => {
    try {
      const { email, firstName, lastName } = req.body;
      
      const accessToken = await storage.getVaultAccessToken(req.params.token);
      if (!accessToken) {
        return res.status(404).json({ error: "Invalid access token" });
      }

      const share = await storage.getVaultShare(accessToken.vaultShareId);
      if (!share) {
        return res.status(404).json({ error: "Share not found" });
      }

      // Check if email matches access mode requirements
      const emailDomain = email.split('@')[1];
      
      if (share.accessMode === 'anyone_at_org') {
        // Check if domain matches
        if (share.shareType === 'lender' && share.lenderId) {
          const lender = await storage.getLender(share.lenderId);
          const lenderDomain = lender?.email?.split('@')[1];
          
          if (emailDomain === lenderDomain) {
            // Auto-approve domain match
            const authorizedEmail = await storage.createVaultAuthorizedEmail({
              vaultShareId: share.id,
              email,
              firstName,
              lastName,
              authorizationSource: 'domain_match',
              status: 'active',
            });
            
            // Log the access grant
            await storage.createVaultAccessLog({
              vaultShareId: share.id,
              accessorEmail: email,
              eventType: 'access_granted_domain',
            });
            
            return res.json({
              status: 'approved',
              message: 'Access granted based on domain match',
              authorizedEmail,
            });
          }
        }
      }

      // For 'specific_people' or no domain match, create pending request
      const authorizedEmail = await storage.createVaultAuthorizedEmail({
        vaultShareId: share.id,
        email,
        firstName,
        lastName,
        authorizationSource: 'request',
        status: 'pending',
      });

      // Log the access request
      await storage.createVaultAccessLog({
        vaultShareId: share.id,
        accessorEmail: email,
        eventType: 'access_requested',
      });

      res.json({
        status: 'pending',
        message: 'Access request sent for approval',
        authorizedEmail,
      });
    } catch (error) {
      console.error("Error requesting vault access:", error);
      res.status(500).json({ error: "Failed to request vault access" });
    }
  });

  // Get vault files (for authorized access)
  app.get("/api/vault/access/:token/files", async (req, res) => {
    try {
      const { email } = req.query;
      
      const accessToken = await storage.getVaultAccessToken(req.params.token);
      if (!accessToken) {
        return res.status(404).json({ error: "Invalid access token" });
      }

      const share = await storage.getVaultShare(accessToken.vaultShareId);
      if (!share) {
        return res.status(404).json({ error: "Share not found" });
      }

      // Check if email is authorized
      if (email && share.accessMode === 'specific_people') {
        const authorizedEmail = await storage.getVaultAuthorizedEmail(
          share.id,
          email as string
        );
        if (!authorizedEmail || authorizedEmail.status !== 'active') {
          return res.status(403).json({ error: "Access not authorized for this email" });
        }
      }

      // Get vault files
      const vault = await storage.getVault(share.vaultId);
      if (!vault?.dealId) {
        return res.status(404).json({ error: "Vault deal not found" });
      }

      const files = await storage.getFilesByDeal(vault.dealId);
      
      // Log file access
      await storage.createVaultAccessLog({
        vaultShareId: share.id,
        accessorEmail: email as string || null,
        accessTokenId: accessToken.id,
        eventType: 'files_viewed',
      });

      res.json(files);
    } catch (error) {
      console.error("Error fetching vault files:", error);
      res.status(500).json({ error: "Failed to fetch vault files" });
    }
  });

  // Get vault folders (for authorized access)
  app.get("/api/vault/access/:token/folders", async (req, res) => {
    try {
      const { email } = req.query;
      
      const accessToken = await storage.getVaultAccessToken(req.params.token);
      if (!accessToken) {
        return res.status(404).json({ error: "Invalid access token" });
      }

      const share = await storage.getVaultShare(accessToken.vaultShareId);
      if (!share) {
        return res.status(404).json({ error: "Share not found" });
      }

      // Check if email is authorized
      if (email && share.accessMode === 'specific_people') {
        const authorizedEmail = await storage.getVaultAuthorizedEmail(
          share.id,
          email as string
        );
        if (!authorizedEmail || authorizedEmail.status !== 'active') {
          return res.status(403).json({ error: "Access not authorized for this email" });
        }
      }

      // Get vault folders
      const vault = await storage.getVault(share.vaultId);
      if (!vault?.dealId) {
        return res.status(404).json({ error: "Vault deal not found" });
      }

      const folders = await storage.getFoldersByDeal(vault.dealId);
      
      // Add file count for each folder
      const foldersWithCount = await Promise.all(folders.map(async (folder) => {
        const files = await storage.getFilesByFolder(folder.id);
        return {
          ...folder,
          fileCount: files.length,
        };
      }));

      res.json(foldersWithCount);
    } catch (error) {
      console.error("Error fetching vault folders:", error);
      res.status(500).json({ error: "Failed to fetch vault folders" });
    }
  });

  // Download file from vault
  app.get("/api/vault/access/:token/files/:fileId/download", async (req, res) => {
    try {
      const { email } = req.query;
      
      const accessToken = await storage.getVaultAccessToken(req.params.token);
      if (!accessToken) {
        return res.status(404).json({ error: "Invalid access token" });
      }

      const share = await storage.getVaultShare(accessToken.vaultShareId);
      if (!share) {
        return res.status(404).json({ error: "Share not found" });
      }

      // Check download permission - both full and view can download
      // Download is allowed for both permission levels, so no check needed

      // Check if email is authorized
      if (email && share.accessMode === 'specific_people') {
        const authorizedEmail = await storage.getVaultAuthorizedEmail(
          share.id,
          email as string
        );
        if (!authorizedEmail || authorizedEmail.status !== 'active') {
          return res.status(403).json({ error: "Access not authorized for this email" });
        }
      }

      // Get file
      const file = await storage.getFile(req.params.fileId);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }

      // Log download
      await storage.createVaultAccessLog({
        vaultShareId: share.id,
        accessorEmail: email as string || null,
        accessTokenId: accessToken.id,
        eventType: 'file_downloaded',
        metadata: { fileId: file.id, fileName: file.name },
      });

      // In a real app, this would stream from object storage
      // For now, return a mock response
      res.setHeader('Content-Type', file.type || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${file.name}"`);
      res.send(Buffer.from(`Mock content for file: ${file.name}`));
    } catch (error) {
      console.error("Error downloading file:", error);
      res.status(500).json({ error: "Failed to download file" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
