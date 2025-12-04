
'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, XCircle, Trash2, FileDown, Edit } from 'lucide-react';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { SavedFilesTable } from './saved-files-table';
import { useToast } from '@/hooks/use-toast';
import { MedicineBillForm, type BillData, numberToWords } from '../data-entry/medicine-bill-form';
import { SavedFilesEditForm } from './saved-files-edit-form';
import type { Template } from '../page-bg/page';


export type SavedFile = {
  id: string;
  serialNumber: number;
  name: string;
  type: 'medicine' | 'item' | 'bill';
  bills?: BillData[]; // For combined bills
  // Legacy properties for single bills
  customerInfo?: any;
  orderItems?: any[];
  headerText?: string;
  totalPayable?: number;
};

const initialFiles: SavedFile[] = [];

const TEMPLATES_STORAGE_KEY = 'billbook-bg-templates';
const ACTIVE_TEMPLATE_STORAGE_KEY = 'billbook-active-bg';

export default function SavedFilesPage() {
  const [files, setFiles] = React.useState<SavedFile[]>([]);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filterType, setFilterType] = React.useState('all');
  const [isSelectMode, setIsSelectMode] = React.useState(false);
  const [selectedFileIds, setSelectedFileIds] = React.useState<Set<string>>(
    new Set()
  );
  const { toast } = useToast();
  const [isInitialized, setIsInitialized] = React.useState(false);
  const [editingFile, setEditingFile] = React.useState<SavedFile | null>(null);
  const [activeTemplate, setActiveTemplate] = React.useState<Template | null>(null);

  React.useEffect(() => {
    try {
      const storedFiles = localStorage.getItem('savedFiles');
      if (storedFiles) {
        const parsedFiles = JSON.parse(storedFiles);
        const reIndexedFiles = parsedFiles.map((file: SavedFile, index: number) => ({
            ...file,
            serialNumber: index + 1,
        }));
        setFiles(reIndexedFiles);
      } else {
        setFiles(initialFiles);
      }

      const activeTemplateId = localStorage.getItem(ACTIVE_TEMPLATE_STORAGE_KEY);
      const allTemplatesStr = localStorage.getItem(TEMPLATES_STORAGE_KEY);
      
      if (activeTemplateId && allTemplatesStr) {
        const allTemplates = JSON.parse(allTemplatesStr) as Template[];
        const foundTemplate = allTemplates.find(t => t.id === activeTemplateId);
        setActiveTemplate(foundTemplate || null);
      } else {
        setActiveTemplate(null);
      }

    } catch (error) {
       console.error("Failed to parse from localStorage", error);
       setFiles(initialFiles);
    }
    setIsInitialized(true);
  }, []);

  React.useEffect(() => {
    if(isInitialized) {
        const reIndexedFiles = files.map((file, index) => ({
            ...file,
            serialNumber: index + 1,
        }));
        localStorage.setItem('savedFiles', JSON.stringify(reIndexedFiles));
    }
  }, [files, isInitialized]);


  const handleFileDelete = (fileId: string) => {
    setFiles(files.filter(f => f.id !== fileId));
    toast({ title: 'File deleted successfully.' });
  };
  
  const generatePrintContentForBills = (billsToPrint: BillData[]) => {
      const backgroundStyle = activeTemplate ? `
        background-image: url(${activeTemplate.dataUrl});
        background-repeat: no-repeat;
        background-position: ${activeTemplate.style?.position?.x || 0}px ${activeTemplate.style?.position?.y || 0}px;
        background-size: ${activeTemplate.style ? `${activeTemplate.style.scale.width * 100}% ${activeTemplate.style.scale.height * 100}%` : 'cover'};
      ` : `
        background-color: white;
      `;
      
      return billsToPrint.map(bill => {
      const isMedicineBill = bill.billType === 'medicine';
      const billHeaders = isMedicineBill 
          ? ['S.#', 'Name of Medicine', 'Company', 'Batch No', 'MFG. Date', 'Exp. Date', 'QTY', 'RATE', 'AMOUNT'] 
          : ['S.#', 'Name of Item', 'Company', 'QTY', 'RATE', 'AMOUNT'];
      const challanHeaders = isMedicineBill
          ? ['S.#', 'Name of Medicine', 'Company', 'Batch No', 'MFG. Date', 'Exp. Date', 'QTY']
          : ['S.#', 'Name of Item', 'Company', 'QTY'];

      return `
        <div class="page-break" style="page-break-after: always; width: 210mm; height: 297mm; overflow: hidden; box-sizing: border-box; position: relative;">
            <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; ${backgroundStyle}"></div>
            <div style="position: relative; z-index: 1; width: 90%; margin: 0 auto; display: flex; flex-direction: column; height: 100%; background-color: transparent;">
                <div style="flex-grow: 1;">
                    <div style="height: 240px;"></div>
                    <div class="text-center font-bold text-xl mb-2 h-auto">${bill.headerText}</div>
                    <h1 class="text-3xl font-bold text-center font-headline">BILL</h1>
                    <div class="border-2 border-l-2 border-r-2 border-b-2 border-black mt-2">
                        <h2 class="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">CUSTOMER INFORMATION</h2>
                        <table class="w-full" style="font-size: 10pt; border-collapse: collapse; border: 2px solid black;">
                            <tbody>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Customer Name:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.customerName}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Invoice/Bill No:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.invoiceNo} ${bill.customerInfo.invoiceYear}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Address:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.address}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Order Date:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.orderDate}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Delivery Date:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.deliveryDate}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Order No:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.orderNo}</td></tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="border-2 border-black mt-8">
                        <h2 class="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">ORDER INFORMATION</h2>
                        <table class="w-full" style="font-size: 10pt; border-collapse: collapse; border: 2px solid black;">
                            <thead><tr class="bg-gray-200">
                                ${billHeaders.map(head => `<th style="border: 2px solid black;" class="p-2 text-sm font-bold text-center">${head}</th>`).join('')}
                            </tr></thead>
                            <tbody>
                                ${bill.orderItems.map((item, i) => `
                                    <tr>
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${i + 1}</td>
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${item.name}</td>
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${item.company}</td>
                                        ${isMedicineBill ? `
                                            <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${item.batchNo}</td>
                                            <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${item.mfgDate}</td>
                                            <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${item.expiryDate}</td>
                                        ` : ''}
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${item.qty}</td>
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-right">${Number(item.rate).toFixed(2)}</td>
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-right">${Number(item.amount).toFixed(2)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div class="mt-8 flex justify-between items-start">
                        <div class="text-left w-2/3">
                            <p class="font-semibold mt-2">Rupees in words:</p>
                            <p class="text-sm font-bold">${numberToWords(bill.totalPayable)}</p>
                        </div>
                        <div class="text-right w-1/3">
                            <div class="font-bold">Total Amount: ${Number(bill.totalPayable).toFixed(2)}/-</div>
                        </div>
                    </div>
                     <div class="mt-24 flex justify-end" style="padding-right: 4.5rem;">
                        <div class="text-center">
                            <p class="font-bold">MAK ENTERPRISES</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="page-break" style="page-break-after: always; width: 210mm; height: 297mm; overflow: hidden; box-sizing: border-box; position: relative;">
            <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; ${backgroundStyle}"></div>
            <div style="position: relative; z-index: 1; width: 90%; margin: 0 auto; display: flex; flex-direction: column; height: 100%; background-color: transparent;">
                <div style="flex-grow: 1;">
                    <div style="height: 240px;"></div>
                    <div class="text-center font-bold text-lg mb-2 h-auto">${bill.headerText}</div>
                    <h1 class="text-3xl font-bold text-center font-headline">DELIVERY CHALLAN</h1>
                    <div class="border-2 border-l-2 border-r-2 border-b-2 border-black mt-2">
                         <h2 class="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">CUSTOMER INFORMATION</h2>
                        <table class="w-full" style="font-size: 10pt; border-collapse: collapse; border: 2px solid black;">
                            <tbody>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Customer Name:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.customerName}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Invoice/Bill No:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.invoiceNo} ${bill.customerInfo.invoiceYear}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Address:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.address}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Order Date:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.orderDate}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Delivery Date:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.deliveryDate}</td></tr>
                                <tr><td style="border: 2px solid black; background-color: transparent;" class="p-2 font-semibold w-1/4">Order No:</td><td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${bill.customerInfo.orderNo}</td></tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="border-2 border-black mt-8">
                        <h2 class="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">ORDER INFORMATION</h2>
                        <table class="w-full" style="font-size: 10pt; border-collapse: collapse; border: 2px solid black;">
                            <thead><tr class="bg-gray-200">
                                ${challanHeaders.map(head => `<th style="border: 2px solid black;" class="p-2 text-sm font-bold text-center">${head}</th>`).join('')}
                            </tr></thead>
                            <tbody>
                                ${bill.orderItems.map((item, i) => `
                                    <tr>
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${i + 1}</td>
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${item.name}</td>
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-left">${item.company}</td>
                                        ${isMedicineBill ? `
                                            <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${item.batchNo}</td>
                                            <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${item.mfgDate}</td>
                                            <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${item.expiryDate}</td>
                                        ` : ''}
                                        <td style="border: 2px solid black; background-color: transparent;" class="p-2 text-center">${item.qty}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div style="padding-top: 12rem; padding-right: 2rem; display: flex; justify-content: flex-end;">
                        <div class="text-center">
                            <p class="font-bold">MAK ENTERPRISES</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      `}).join('');
  };


  const generateAndPrint = (billsToPrint: BillData[], title: string) => {
    if (!billsToPrint || billsToPrint.length === 0) return;

    const content = generatePrintContentForBills(billsToPrint);
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${title}</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              @media print {
                body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                @page { size: A4; margin: 0; }
                .page-break { page-break-after: always; position: relative; }
                .page-break:last-child { page-break-after: auto; }
              }
              body { margin: 0; }
            </style>
          </head>
          <body>
            ${content}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    } else {
      toast({
        variant: 'destructive',
        title: 'Action Failed',
        description: 'Could not open new window. Please disable your pop-up blocker.',
      });
    }
  }

  const getBillsFromFile = (file: SavedFile): BillData[] => {
    if (file.bills && file.bills.length > 0) {
        return file.bills;
    }
    // Handle legacy single-bill files
    if (file.customerInfo && file.orderItems) {
        return [{
            id: file.id,
            billType: file.type === 'bill' ? 'medicine' : file.type, // a bit of a hack
            headerText: file.headerText || '',
            customerInfo: {
                invoiceYear: '',
                ...file.customerInfo
            },
            orderItems: file.orderItems,
            totalPayable: file.totalPayable || 0,
        }];
    }
    return [];
  };

  const handleViewFile = (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if(file) {
      const billsToView = getBillsFromFile(file);
      generateAndPrint(billsToView, `View File: ${file.name}`);
    }
  };

  const handleDownloadFile = (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if(file) {
       const billsToDownload = getBillsFromFile(file);
      generateAndPrint(billsToDownload, `Download File: ${file.name}`);
    }
  };

  const handleEditFile = (fileId: string) => {
    const fileToEdit = files.find(f => f.id === fileId);
    if (fileToEdit) {
      setEditingFile(fileToEdit);
    }
  };

  const handleUpdateFile = (updatedFile: SavedFile) => {
    setFiles(files.map(f => f.id === updatedFile.id ? updatedFile : f));
    setEditingFile(null);
    toast({ title: "File Updated", description: `${updatedFile.name} has been updated successfully.` });
  };
  
  const filteredFiles = files
    .filter(file => {
      if (filterType === 'all') return true;
      if (filterType === 'bill') return file.type === 'bill';
      return file.type === filterType;
    })
    .filter(
      file =>
        file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (getBillsFromFile(file)[0]?.customerInfo?.customerName &&
          getBillsFromFile(file)[0].customerInfo.customerName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const toggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    setSelectedFileIds(new Set());
  };

  const handleSelectAll = () => {
    if (selectedFileIds.size === filteredFiles.length) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(filteredFiles.map(f => f.id)));
    }
  };

  const handleSelectFile = (fileId: string, isSelected: boolean) => {
    const newSelectedIds = new Set(selectedFileIds);
    if (isSelected) {
      newSelectedIds.add(fileId);
    } else {
      newSelectedIds.delete(fileId);
    }
    setSelectedFileIds(newSelectedIds);
  };
  
  const handleDeleteSelected = () => {
    setFiles(files.filter(f => !selectedFileIds.has(f.id)));
    toast({ title: `${selectedFileIds.size} files deleted successfully.`});
    setIsSelectMode(false);
    setSelectedFileIds(new Set());
  }

  const handleDownloadSelected = () => {
     if (selectedFileIds.size === 0) {
      toast({
        variant: 'destructive',
        title: 'No Files Selected',
        description: 'Please select at least one file to download.',
      });
      return;
    }
    const selectedFiles = files.filter(f => selectedFileIds.has(f.id));
    const allBillsToPrint = selectedFiles.flatMap(getBillsFromFile);
    generateAndPrint(allBillsToPrint, 'Selected Files');
  }

  if (!isInitialized) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Saved Files</CardTitle>
          <CardDescription>
            Access your previously saved documents.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or customer..."
                className="pl-8"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex w-full sm:w-auto items-center gap-2">
              <Select onValueChange={setFilterType} defaultValue="all">
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Files</SelectItem>
                  <SelectItem value="bill">Bills</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={toggleSelectMode}
                variant={isSelectMode ? 'secondary' : 'outline'}
              >
                {isSelectMode ? <XCircle className="mr-2 h-4 w-4" /> : null}
                {isSelectMode ? 'Cancel' : 'Select'}
              </Button>
            </div>
          </div>
          
          {isSelectMode && (
            <div className="flex justify-between items-center mb-4 bg-muted/50 p-2 rounded-md">
              <Button onClick={handleSelectAll} variant="outline" disabled={filteredFiles.length === 0}>
                {selectedFileIds.size === filteredFiles.length && filteredFiles.length > 0
                  ? 'Deselect All'
                  : 'Select All'}
              </Button>
              {selectedFileIds.size > 0 && (
                <div className="flex gap-2">
                   <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete ({selectedFileIds.size})
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action will permanently delete {selectedFileIds.size} selected file(s).
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteSelected}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  <Button onClick={handleDownloadSelected}>
                    <FileDown className="mr-2 h-4 w-4" />
                    Download ({selectedFileIds.size})
                  </Button>
                </div>
              )}
            </div>
          )}

          <SavedFilesTable
            files={filteredFiles}
            isSelectMode={isSelectMode}
            selectedFileIds={selectedFileIds}
            onSelectFile={handleSelectFile}
            onDelete={handleFileDelete}
            onView={handleViewFile}
            onDownload={handleDownloadFile}
            onEdit={handleEditFile}
            getBillsFromFile={getBillsFromFile}
          />
        </CardContent>
      </Card>
      
      {editingFile && (
        <Dialog open={!!editingFile} onOpenChange={(open) => !open && setEditingFile(null)}>
          <DialogContent className="max-w-6xl h-[90vh]">
            <DialogHeader>
              <DialogTitle>Edit File: {editingFile.name}</DialogTitle>
            </DialogHeader>
            <SavedFilesEditForm
              file={editingFile}
              onUpdate={handleUpdateFile}
              onCancel={() => setEditingFile(null)}
              getBillsFromFile={getBillsFromFile}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
