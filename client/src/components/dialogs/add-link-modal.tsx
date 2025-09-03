import React, { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { ExternalLink, Loader2, Globe } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface AddLinkModalProps {
  open: boolean;
  onClose: () => void;
  dealId?: string;
  folderId?: string | null;
}

interface LinkMetadata {
  title: string;
  description: string | null;
  favicon: string | null;
  domain: string;
  error?: string;
}

export function AddLinkModal({ open, onClose, dealId, folderId }: AddLinkModalProps) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [metadata, setMetadata] = useState<LinkMetadata | null>(null);
  const [fetchingMetadata, setFetchingMetadata] = useState(false);

  // Fetch metadata when URL changes
  useEffect(() => {
    const fetchMetadata = async () => {
      if (!url) {
        setMetadata(null);
        return;
      }

      // Basic URL validation
      try {
        new URL(url.startsWith('http') ? url : `https://${url}`);
      } catch {
        setMetadata(null);
        return;
      }

      setFetchingMetadata(true);
      try {
        const fullUrl = url.startsWith('http') ? url : `https://${url}`;
        const response = await apiRequest('POST', '/api/link-metadata', { url: fullUrl });
        const data = await response.json();
        setMetadata(data);
        
        // Auto-fill title if not already set
        if (!title && data.title) {
          setTitle(data.title);
        }
      } catch (error) {
        setMetadata(null);
      } finally {
        setFetchingMetadata(false);
      }
    };

    const debounceTimer = setTimeout(fetchMetadata, 500);
    return () => clearTimeout(debounceTimer);
  }, [url]);

  // Create link mutation
  const createLinkMutation = useMutation({
    mutationFn: async () => {
      const fullUrl = url.startsWith('http') ? url : `https://${url}`;
      return apiRequest('POST', '/api/links', {
        url: fullUrl,
        title: title || metadata?.title || fullUrl,
        dealId,
        folderId
      });
    },
    onSuccess: async () => {
      // Invalidate queries to refresh the file list
      if (dealId) {
        await queryClient.invalidateQueries({ queryKey: [`/api/deals/${dealId}/files`] });
      }
      await queryClient.invalidateQueries({ queryKey: ['/api/files'] });
      
      toast.success('Link added successfully');
      handleClose();
    },
    onError: (error) => {
      toast.error('Failed to add link');
    }
  });

  const handleClose = () => {
    setUrl("");
    setTitle("");
    setMetadata(null);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) {
      toast.error('Please enter a URL');
      return;
    }
    createLinkMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add Link</DialogTitle>
          <DialogDescription>
            Add a link to an external website or resource
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              type="text"
              placeholder="https://example.com or example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="mt-1"
              autoFocus
            />
          </div>

          {/* Preview section */}
          {(metadata || fetchingMetadata) && (
            <div className="rounded-lg border bg-muted/50 p-4">
              {fetchingMetadata ? (
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Fetching website information...</span>
                </div>
              ) : metadata ? (
                <div className="flex items-start space-x-3">
                  {/* Favicon */}
                  <div className="flex-shrink-0">
                    {metadata.favicon ? (
                      <img
                        src={metadata.favicon}
                        alt=""
                        className="h-8 w-8 rounded"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <Globe className={`h-8 w-8 text-muted-foreground ${metadata.favicon ? 'hidden' : ''}`} />
                  </div>
                  
                  {/* Title and description */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {metadata.title || metadata.domain}
                    </p>
                    {metadata.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {metadata.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {metadata.domain}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <div>
            <Label htmlFor="title">Title (optional)</Label>
            <Input
              id="title"
              type="text"
              placeholder="Custom title for the link"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1"
            />
            <p className="text-sm text-muted-foreground mt-1">
              Leave empty to use the website's title
            </p>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!url || createLinkMutation.isPending}
            >
              {createLinkMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Add Link
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}