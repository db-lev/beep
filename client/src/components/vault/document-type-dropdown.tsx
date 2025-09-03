"use client"

import { useState, useEffect } from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

interface DocumentType {
  id: number
  documentType: string
}

interface DocumentTypeDropdownProps {
  fileId: string
  currentTypeId?: number
  currentTypeName?: string
  dealId?: string
}

export function DocumentTypeDropdown({ 
  fileId, 
  currentTypeId, 
  currentTypeName,
  dealId 
}: DocumentTypeDropdownProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(currentTypeName || "")
  const [selectedId, setSelectedId] = useState(currentTypeId)
  const queryClient = useQueryClient()

  // Fetch document types from the API
  const { data: documentTypes = [] } = useQuery<DocumentType[]>({
    queryKey: ['/api/document-types'],
    queryFn: async () => {
      const response = await fetch('/api/document-types')
      if (!response.ok) throw new Error('Failed to fetch document types')
      return response.json()
    }
  })

  // Update file document type
  const updateDocumentType = useMutation({
    mutationFn: async (documentTypeId: number) => {
      const response = await fetch(`/api/files/${fileId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentTypeId })
      })
      if (!response.ok) throw new Error('Failed to update document type')
      return response.json()
    },
    onSuccess: (updatedFile) => {
      // Update local state immediately
      const newType = documentTypes.find(t => t.id === updatedFile.documentTypeId)
      if (newType) {
        setValue(newType.documentType)
        setSelectedId(newType.id)
      }
      
      // Invalidate all queries to refresh data
      queryClient.invalidateQueries()
      
      // Specifically refetch deal files if we have a dealId
      if (dealId) {
        queryClient.refetchQueries({ queryKey: [`/api/deals/${dealId}/files`] })
      }
    }
  })

  const handleSelect = (typeId: number, typeName: string) => {
    setValue(typeName)
    setSelectedId(typeId)
    setOpen(false)
    updateDocumentType.mutate(typeId)
  }

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          role="combobox"
          aria-expanded={open}
          className="h-7 px-2 py-0 justify-start hover:bg-muted"
        >
          {value ? (
            <Badge variant="secondary" className="text-xs">
              {value.length > 20 ? `${value.substring(0, 20)}...` : value}
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">Set type...</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search document types..." />
          <CommandList>
            <CommandEmpty>No document type found.</CommandEmpty>
            <CommandGroup>
              {documentTypes.map((type) => (
                <CommandItem
                  key={type.id}
                  value={type.documentType}
                  onSelect={() => handleSelect(type.id, type.documentType)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedId === type.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {type.documentType}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}