
'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Eye, Download, Trash2, Edit } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import type { SavedFile } from './page';
import type { BillData } from '../data-entry/medicine-bill-form';
import { Badge } from '@/components/ui/badge';

type SavedFilesTableProps = {
  files: SavedFile[];
  isSelectMode: boolean;
  selectedFileIds: Set<string>;
  onSelectFile: (fileId: string, isSelected: boolean) => void;
  onView: (fileId: string) => void;
  onDownload: (fileId: string) => void;
  onDelete: (fileId: string) => void;
  onEdit: (fileId: string) => void;
  getBillsFromFile: (file: SavedFile) => BillData[];
};

export function SavedFilesTable({
  files,
  isSelectMode,
  selectedFileIds,
  onSelectFile,
  onView,
  onDownload,
  onDelete,
  onEdit,
  getBillsFromFile,
}: SavedFilesTableProps) {
  
  const handleSelectAll = (checked: boolean) => {
    files.forEach(file => onSelectFile(file.id, checked));
  };

  const getCustomerName = (file: SavedFile) => {
    const bills = getBillsFromFile(file);
    if (bills.length > 0) {
      if (bills.length === 1) return bills[0].customerInfo.customerName;
      return `${bills.length} Customers`;
    }
    return 'N/A';
  }

  const getInvoiceNumber = (file: SavedFile) => {
    const bills = getBillsFromFile(file);
     if (bills.length > 0) {
      if (bills.length === 1) return `${bills[0].customerInfo.invoiceNo} ${bills[0].customerInfo.invoiceYear}`;
      const first = bills[0].customerInfo.invoiceNo;
      const last = bills[bills.length - 1].customerInfo.invoiceNo;
      if(first && last) return `#${first} - #${last}`;
      return 'Multiple';
    }
    return 'N/A';
  }

  const getTotalPayable = (file: SavedFile) => {
    const bills = getBillsFromFile(file);
    if (bills.length > 0) {
        return bills.reduce((acc, bill) => acc + bill.totalPayable, 0);
    }
    return 0;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            {isSelectMode && (
                <TableHead className="w-[50px]">
                    <Checkbox
                        checked={files.length > 0 && selectedFileIds.size === files.length}
                        onCheckedChange={(checked) => handleSelectAll(!!checked)}
                        aria-label="Select all"
                        disabled={files.length === 0}
                    />
                </TableHead>
            )}
            <TableHead className="w-[80px]">Serial No</TableHead>
            <TableHead>File Name</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Invoice No</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead className="w-[220px] text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {files.map(file => (
            <TableRow key={file.id} data-state={selectedFileIds.has(file.id) ? "selected" : ""}>
              {isSelectMode && (
                <TableCell>
                  <Checkbox
                    checked={selectedFileIds.has(file.id)}
                    onCheckedChange={(checked) => onSelectFile(file.id, !!checked)}
                    aria-label={`Select file ${file.name}`}
                  />
                </TableCell>
              )}
              <TableCell>{file.serialNumber}</TableCell>
              <TableCell>{file.name}</TableCell>
              <TableCell>{getCustomerName(file)}</TableCell>
              <TableCell>{getInvoiceNumber(file)}</TableCell>
              <TableCell>
                 <Badge variant={file.type === 'bill' ? 'default' : 'secondary'}>
                    {file.type}
                  </Badge>
              </TableCell>
              <TableCell className="text-right">{getTotalPayable(file).toFixed(2)}</TableCell>
              <TableCell className="flex justify-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => onView(file.id)} disabled={isSelectMode} title="View">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onDownload(file.id)} disabled={isSelectMode} title="Download">
                  <Download className="h-4 w-4" />
                </Button>
                 <Button variant="ghost" size="icon" onClick={() => onEdit(file.id)} disabled={isSelectMode} title="Edit">
                  <Edit className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={isSelectMode} title="Delete">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the file.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete(file.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </TableCell>
            </TableRow>
          ))}
          {files.length === 0 && (
            <TableRow>
                <TableCell colSpan={isSelectMode ? 8 : 7} className="h-24 text-center">
                    No files found.
                </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

    

    