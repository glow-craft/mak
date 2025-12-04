
'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { MedicineBillForm, createNewBill, type BillData, type BillType, numberToWords } from './medicine-bill-form';
import { useToast } from '@/hooks/use-toast';
import { Trash2, Save, FileDown, XCircle } from 'lucide-react';
import type { SavedFile } from '../saved-files/page';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import type { Template } from '../page-bg/page';


const LATEST_BILL_INFO_STORAGE_KEY = 'latestBillInfo';
const TEMPLATES_STORAGE_KEY = 'billbook-bg-templates';
const ACTIVE_TEMPLATE_STORAGE_KEY = 'billbook-active-bg';

export default function DataEntryPage() {
  const [isDialogOpen, setIsDialogOpen] = React.useState(true);
  const [billType, setBillType] = React.useState<BillType | null>(null);
  const [sessionBills, setSessionBills] = React.useState<BillData[]>([]);
  
  const [currentBill, setCurrentBill] = React.useState<BillData | null>(null);
  
  const [viewingBill, setViewingBill] = React.useState<BillData | null>(null);
  const router = useRouter();
  const { toast } = useToast();
  const [activeTemplate, setActiveTemplate] = React.useState<Template | null>(null);
  const [isSelectMode, setIsSelectMode] = React.useState(false);
  const [selectedBillIds, setSelectedBillIds] = React.useState<Set<string>>(new Set());
  
  React.useEffect(() => {
    try {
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
    }
  }, []);
  
  const initializeBill = (type: BillType) => {
    if (typeof window !== 'undefined') {
        try {
            const savedBillInfoString = localStorage.getItem(LATEST_BILL_INFO_STORAGE_KEY);
            if (savedBillInfoString) {
                const savedBillInfo = JSON.parse(savedBillInfoString);
                return createNewBill(type, savedBillInfo);
            }
        } catch (e) {
            console.error("Failed to parse bill info from localStorage", e);
        }
    }
    return createNewBill(type);
  }

  const handleSelection = (type: BillType) => {
    setBillType(type);
    setCurrentBill(initializeBill(type));
    setIsDialogOpen(false);
  };

  const handleDialogClose = () => {
    if (!billType) {
      router.push('/');
    }
    setIsDialogOpen(false);
  };

  const handleSaveCurrentBill = () => {
    if(!currentBill) return;
    setSessionBills([...sessionBills, currentBill]);
    setCurrentBill(createNewBill(currentBill.billType, currentBill));
    toast({
      title: 'Bill Added',
      description: 'The bill has been added to the current session list.',
    });
  };

  const handleUpdateCurrentBill = (updatedBill: BillData) => {
    setCurrentBill(updatedBill);
    try {
        const infoToSave = {
            customerInfo: updatedBill.customerInfo,
            headerText: updatedBill.headerText,
            billType: updatedBill.billType,
            id: updatedBill.id,
            orderItems: [], 
            totalPayable: 0,
        };
        localStorage.setItem(LATEST_BILL_INFO_STORAGE_KEY, JSON.stringify(infoToSave));
    } catch (e) {
        console.error("Failed to save bill info to localStorage", e);
    }
  };
  
  const handleCancelCurrentBill = () => {
      if(!currentBill) return;
      const lastBillSource = sessionBills.length > 0 ? sessionBills[sessionBills.length - 1] : currentBill;
      setCurrentBill(createNewBill(currentBill.billType, lastBillSource));
  };

  const handleRemoveFromSession = (billId: string) => {
    setSessionBills(sessionBills.filter(b => b.id !== billId));
  };
  
  const handleEditFromSession = (bill: BillData) => {
    setCurrentBill(bill);
    setBillType(bill.billType);
    setSessionBills(sessionBills.filter(b => b.id !== bill.id));
  };

  const handleViewFromSession = (bill: BillData) => {
    setViewingBill(bill);
  };
  
  const generateChallanContent = (bill: BillData, isMedicineBill: boolean) => {
    const challanHeaders = isMedicineBill
        ? ['S.#', 'Name of Medicine', 'Company', 'Batch No', 'MFG. Date', 'Exp. Date', 'QTY']
        : ['S.#', 'Name of Item', 'Company', 'QTY'];

    return `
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
    `;
  }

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
        
        return `
        <div class="page-break" style="page-break-after: always; width: 210mm; height: 297mm; overflow: hidden; box-sizing: border-box; position: relative;">
            <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; ${backgroundStyle}"></div>
            <div style="position: relative; z-index: 1; width: 90%; margin: 0 auto; display: flex; flex-direction: column; height: 100%;">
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
            <div style="position: relative; z-index: 1; width: 90%; margin: 0 auto; display: flex; flex-direction: column; height: 100%;">
                <div style="flex-grow: 1;">
                    ${generateChallanContent(bill, isMedicineBill)}
                </div>
            </div>
        </div>
      `}).join('');
  };

  const generateAndPrint = (billsToPrint: BillData[], title: string) => {
    if (!billsToPrint || billsToPrint.length === 0) {
       toast({
        variant: 'destructive',
        title: 'No Bills to Download',
        description: 'There are no bills to download.',
      });
      return;
    }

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


  const handleSaveToFile = () => {
    if (sessionBills.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Bills to Save',
        description: 'Please add at least one bill to the session before saving.',
      });
      return;
    }

    try {
      const savedFilesString = localStorage.getItem('savedFiles');
      const savedFiles: SavedFile[] = savedFilesString ? JSON.parse(savedFilesString) : [];
      
      const invoiceNumbers = sessionBills.map(b => b.customerInfo.invoiceNo).filter(Boolean);
      const firstInvoice = invoiceNumbers[0];
      const lastInvoice = invoiceNumbers[invoiceNumbers.length - 1];
      
      let fileName = `Bills from ${new Date().toLocaleDateString()}`;
      if(firstInvoice && lastInvoice && firstInvoice !== lastInvoice) {
          fileName = `Bills #${firstInvoice} - #${lastInvoice}`;
      } else if (firstInvoice) {
          fileName = `Bill #${firstInvoice}`;
      }


      const newFile: SavedFile = {
        name: fileName,
        type: 'bill',
        bills: sessionBills,
        id: `combined-${Date.now()}`,
        serialNumber: 0, 
      };

      const updatedFiles = [...savedFiles, newFile];
      localStorage.setItem('savedFiles', JSON.stringify(updatedFiles));

      toast({
        title: 'File Saved',
        description: `${fileName} has been saved with ${sessionBills.length} bills.`,
      });
      
      const lastBillInSession = sessionBills[sessionBills.length - 1];
      if (lastBillInSession) {
        setCurrentBill(createNewBill(lastBillInSession.billType, lastBillInSession));
      }
      setSessionBills([]);

    } catch (error) {
      console.error('Failed to save combined file:', error);
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'There was a problem saving the combined file.',
      });
    }
  };
  
  const toggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    setSelectedBillIds(new Set());
  };

  const handleSelectBill = (billId: string, isSelected: boolean) => {
    const newSelectedIds = new Set(selectedBillIds);
    if (isSelected) {
      newSelectedIds.add(billId);
    } else {
      newSelectedIds.delete(billId);
    }
    setSelectedBillIds(newSelectedIds);
  };
  
  const handleDeleteSelected = () => {
    setSessionBills(sessionBills.filter(b => !selectedBillIds.has(b.id)));
    toast({ title: `${selectedBillIds.size} bills deleted.` });
    setSelectedBillIds(new Set());
    setIsSelectMode(false);
  };

  const handleDownloadSelected = () => {
    const billsToDownload = sessionBills.filter(b => selectedBillIds.has(b.id));
    generateAndPrint(billsToDownload, 'Selected Session Bills');
  };
  
  const handleDownloadAll = () => {
    generateAndPrint(sessionBills, 'All Session Bills');
  };


  const renderContent = () => {
    if (!billType || !currentBill) {
      return (
         <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Data Entry</CardTitle>
              <CardDescription>Create new bills and delivery challans here.</CardDescription>
            </CardHeader>
            <CardContent>
              <p>
                Please select an entry type to begin. If the selection dialog is closed, please go back to the home page and return here to see it again.
              </p>
            </CardContent>
        </Card>
      );
    }
    
    return (
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
           <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle className="font-headline text-2xl">New {billType === 'medicine' ? 'Medicine Bill' : 'Item Bill'} Entry</CardTitle>
                <CardDescription>Fill out the details for the new bill.</CardDescription>
              </CardHeader>
              <CardContent className="p-0 md:p-0">
                  <div className="bg-muted/50 p-4 md:p-8 flex justify-center">
                      <div className="w-[210mm] min-h-[297mm] bg-background shadow-lg">
                         <MedicineBillForm 
                              bill={currentBill}
                              onUpdate={handleUpdateCurrentBill}
                              onSave={handleSaveCurrentBill}
                              onCancel={handleCancelCurrentBill}
                         />
                      </div>
                  </div>
              </CardContent>
          </Card>
        </div>
        <div>
          <Card className="sticky top-24">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Session Bills ({sessionBills.length})</CardTitle>
                  <CardDescription>Bills added in this session.</CardDescription>
                </div>
                 <Button onClick={toggleSelectMode} variant="outline" size="sm" disabled={sessionBills.length === 0}>
                    {isSelectMode ? <XCircle className="mr-2 h-4 w-4" /> : null}
                    {isSelectMode ? 'Cancel' : 'Select'}
                  </Button>
            </CardHeader>
            <CardContent>
              {isSelectMode && selectedBillIds.size > 0 && (
                <div className="flex justify-end gap-2 mb-4">
                  <Button variant="destructive" size="sm" onClick={handleDeleteSelected}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete ({selectedBillIds.size})
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleDownloadSelected}>
                     <FileDown className="mr-2 h-4 w-4" />
                    Download ({selectedBillIds.size})
                  </Button>
                </div>
              )}
              {sessionBills.length > 0 ? (
                <>
                  <ScrollArea className="max-h-96 pr-2">
                    <ul className="space-y-2">
                      {sessionBills.map(bill => (
                        <li key={bill.id} className="flex justify-between items-center bg-muted/50 p-2 rounded-md">
                           {isSelectMode && (
                            <Checkbox
                              checked={selectedBillIds.has(bill.id)}
                              onCheckedChange={(checked) => handleSelectBill(bill.id, !!checked)}
                              className="mr-3"
                            />
                          )}
                          <div className="flex-grow">
                            <p className="font-semibold">{bill.customerInfo.customerName} <span className="text-xs text-muted-foreground">({bill.billType})</span></p>
                            <p className="text-sm text-muted-foreground">Inv #: {bill.customerInfo.invoiceNo}</p>
                          </div>
                          <div className="flex items-center">
                            <Button variant="ghost" size="sm" onClick={() => handleViewFromSession(bill)} disabled={isSelectMode}>View</Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEditFromSession(bill)} disabled={isSelectMode}>Edit</Button>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveFromSession(bill.id)} disabled={isSelectMode}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                  <div className="flex gap-2 w-full mt-4">
                      <Button onClick={handleSaveToFile} className="flex-1">
                        <Save className="mr-2 h-4 w-4" /> Save All to File
                      </Button>
                      <Button onClick={handleDownloadAll} variant="secondary" className="flex-1">
                        <FileDown className="mr-2 h-4 w-4" /> Download All
                      </Button>
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground text-center">No bills added yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && handleDialogClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Entry Type</DialogTitle>
            <DialogDescription>What would you like to create?</DialogDescription>
          </DialogHeader>
          <DialogFooter className='sm:justify-center'>
            <div className="flex gap-4">
              <Button size="lg" onClick={() => handleSelection('medicine')}>Medicine Bill</Button>
              <Button size="lg" onClick={() => handleSelection('item')}>Item Bill</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {viewingBill && (
        <Dialog open={!!viewingBill} onOpenChange={(open) => !open && setViewingBill(null)}>
            <DialogContent className="max-w-6xl">
                <DialogHeader>
                    <DialogTitle>Bill Preview: {viewingBill.customerInfo.customerName}</DialogTitle>
                    <DialogDescription>
                        Invoice No: {viewingBill.customerInfo.invoiceNo} {viewingBill.customerInfo.invoiceYear}
                    </DialogDescription>
                </DialogHeader>
                <style>{`
                  @media screen {
                    .a4-preview-container {
                      display: flex;
                      justify-content: center;
                      gap: 1rem;
                    }
                    .a4-page-preview {
                      width: 210mm;
                      min-height: 297mm;
                      transform-origin: top center;
                      transform: scale(0.4);
                      background: white;
                      page-break-after: always;
                      overflow: hidden;
                      border: 1px solid #ccc;
                    }
                     @media (max-width: 1280px) {
                        .a4-page-preview {
                           transform: scale(0.35);
                        }
                     }
                  }
                `}</style>
                <ScrollArea className="h-[75vh]">
                    <div className="a4-preview-container">
                      {/* Bill Preview */}
                      <div className="a4-page-preview">
                          <div style={{width: '90%', margin: '0 auto'}}>
                            <div style={{height: '240px'}}></div>
                            <div className="text-center font-bold text-xl mb-2 h-auto">
                              {viewingBill.headerText}
                            </div>
                            <h1 className="text-3xl font-bold text-center font-headline">
                              BILL
                            </h1>
                            <div className="border-2 border-l-2 border-r-2 border-b-2 border-black mt-2">
                              <h2 className="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">
                                CUSTOMER INFORMATION
                              </h2>
                              <table className="w-full" style={{borderCollapse: 'collapse', border: '2px solid black'}}>
                                <tbody>
                                    <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Customer Name:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.customerName}</td></tr>
                                    <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Invoice/Bill No:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.invoiceNo} {viewingBill.customerInfo.invoiceYear}</td></tr>
                                    <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Address:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.address}</td></tr>
                                    <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Order Date:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.orderDate}</td></tr>
                                    <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Delivery Date:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.deliveryDate}</td></tr>
                                    <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Order No:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.orderNo}</td></tr>
                                </tbody>
                              </table>
                            </div>
                             <div className="border-2 border-black mt-8">
                               <h2 className="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">ORDER INFORMATION</h2>
                                <table className="w-full" style={{borderCollapse: 'collapse', border: '2px solid black'}}>
                                  <thead><tr className="bg-gray-200">
                                      {(viewingBill.billType === 'medicine' 
                                        ? ['S.#', 'Name', 'Company', 'Batch No', 'MFG. Date', 'Exp. Date', 'QTY', 'RATE', 'AMOUNT']
                                        : ['S.#', 'Name', 'Company', 'QTY', 'RATE', 'AMOUNT']
                                      ).map(head => <th key={head} style="border: 2px solid black;" className="p-2 text-sm font-bold text-center">{head}</th>)}
                                  </tr></thead>
                                  <tbody>
                                    {viewingBill.orderItems.map((item, index) => (
                                        <tr key={item.id}>
                                          <td style="border: 2px solid black;" className="p-2 text-center">{index + 1}</td>
                                          <td style="border: 2px solid black;" className="p-2 text-left">{item.name}</td>
                                          <td style="border: 2px solid black;" className="p-2 text-center">{item.company}</td>
                                           {viewingBill.billType === 'medicine' && (
                                              <>
                                                <td style="border: 2px solid black;" className="p-2 text-center">{item.batchNo}</td>
                                                <td style="border: 2px solid black;" className="p-2 text-center">{item.mfgDate}</td>
                                                <td style="border: 2px solid black;" className="p-2 text-center">{item.expiryDate}</td>
                                              </>
                                           )}
                                          <td style="border: 2px solid black;" className="p-2 text-center">{item.qty}</td>
                                          <td style="border: 2px solid black;" className="p-2 text-right">{Number(item.rate).toFixed(2)}</td>
                                          <td style="border: 2px solid black;" className="p-2 text-right">{Number(item.amount).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                  </tbody>
                                </table>
                            </div>
                            <div className="mt-8 flex justify-between items-start">
                                <div className="text-left w-2/3">
                                    <p className="font-semibold mt-2">Rupees in words:</p>
                                    <p className="text-sm font-bold">{numberToWords(viewingBill.totalPayable)}</p>
                                </div>
                                <div className="text-right w-1/3">
                                    <div className="font-bold">Total Amount: {Number(viewingBill.totalPayable).toFixed(2)}/-</div>
                                </div>
                            </div>
                            <div className="mt-24 flex justify-end" style={{ paddingRight: '4.5rem' }}>
                                <div className="text-center">
                                    <p className="font-bold">MAK ENTERPRISES</p>
                                </div>
                            </div>
                          </div>
                      </div>
                      
                      {/* Challan Preview */}
                      <div className="a4-page-preview">
                        <div style={{width: '90%', margin: '0 auto'}}>
                            <div style={{height: '240px'}}></div>
                            <div className="text-center font-bold text-xl mb-2 h-auto">
                                {viewingBill.headerText}
                            </div>
                            <h1 className="text-3xl font-bold text-center font-headline">DELIVERY CHALLAN</h1>
                            <div className="border-2 border-l-2 border-r-2 border-b-2 border-black mt-2">
                               <h2 className="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">CUSTOMER INFORMATION</h2>
                               <table className="w-full" style={{borderCollapse: 'collapse', border: '2px solid black'}}>
                                    <tbody>
                                        <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Customer Name:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.customerName}</td></tr>
                                        <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Invoice/Bill No:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.invoiceNo} {viewingBill.customerInfo.invoiceYear}</td></tr>
                                        <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Address:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.address}</td></tr>
                                        <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Order Date:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.orderDate}</td></tr>
                                        <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Delivery Date:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.deliveryDate}</td></tr>
                                        <tr><td style="border: 2px solid black;" className="p-2 font-semibold w-1/4">Order No:</td><td style="border: 2px solid black;" className="p-2 text-left">{viewingBill.customerInfo.orderNo}</td></tr>
                                    </tbody>
                               </table>
                            </div>
                            <div className="border-2 border-black mt-8">
                                <h2 className="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">ORDER INFORMATION</h2>
                                <table className="w-full" style={{borderCollapse: 'collapse', border: '2px solid black'}}>
                                    <thead><tr className="bg-gray-200">
                                        {(viewingBill.billType === 'medicine'
                                            ? ['S.#', 'Name', 'Company', 'Batch No', 'MFG. Date', 'Exp. Date', 'QTY']
                                            : ['S.#', 'Name', 'Company', 'QTY']
                                        ).map(head => <th key={head} style={{border: '2px solid black'}} className="p-2 text-sm font-bold text-center">{head}</th>)}
                                    </tr></thead>
                                    <tbody>
                                        {viewingBill.orderItems.map((item, index) => (
                                            <tr key={item.id}>
                                                <td style="border: 2px solid black;" className="p-2 text-center">{index + 1}</td>
                                                <td style="border: 2px solid black;" className="p-2 text-left">{item.name}</td>
                                                <td style="border: 2px solid black;" className="p-2 text-center">{item.company}</td>
                                                {viewingBill.billType === 'medicine' && (
                                                    <>
                                                        <td style="border: 2px solid black;" className="p-2 text-center">{item.batchNo}</td>
                                                        <td style="border: 2px solid black;" className="p-2 text-center">{item.mfgDate}</td>
                                                        <td style="border: 2px solid black;" className="p-2 text-center">{item.expiryDate}</td>
                                                    </>
                                                )}
                                                <td style="border: 2px solid black;" className="p-2 text-center">{item.qty}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div style={{paddingTop: '12rem', paddingRight: '2rem', display: 'flex', justifyContent: 'flex-end'}}>
                                <div className="text-center">
                                    <p className="font-bold">MAK ENTERPRISES</p>
                                </div>
                            </div>
                          </div>
                      </div>
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setViewingBill(null)}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      )}

      {!isDialogOpen && renderContent()}
    </>
  );
}
