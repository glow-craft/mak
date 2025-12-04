
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MedicineBillForm, type BillData } from '../data-entry/medicine-bill-form';
import type { SavedFile } from './page';
import { Separator } from '@/components/ui/separator';

type SavedFilesEditFormProps = {
  file: SavedFile;
  onUpdate: (updatedFile: SavedFile) => void;
  onCancel: () => void;
  getBillsFromFile: (file: SavedFile) => BillData[];
};

export function SavedFilesEditForm({ file, onUpdate, onCancel, getBillsFromFile }: SavedFilesEditFormProps) {
  const [bills, setBills] = React.useState<BillData[]>(() => getBillsFromFile(file));

  const handleBillUpdate = (updatedBill: BillData) => {
    setBills(currentBills => currentBills.map(b => (b.id === updatedBill.id ? updatedBill : b)));
  };
  
  const handleSaveChanges = () => {
    const totalPayable = bills.reduce((acc, b) => acc + b.totalPayable, 0);
    const updatedFile: SavedFile = { ...file, bills, totalPayable };
    onUpdate(updatedFile);
  };

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-grow pr-6">
        <div className="space-y-6">
          {bills.map((bill, index) => (
            <div key={bill.id}>
              <h3 className="mb-4 text-lg font-semibold">
                Editing Bill {index + 1} (Invoice: {bill.customerInfo.invoiceNo})
              </h3>
              <MedicineBillForm
                bill={bill}
                onUpdate={handleBillUpdate}
                onSave={() => {}} // Not used in this context
                onCancel={() => {}} // Not used in this context
              />
              {index < bills.length - 1 && <Separator className="my-8" />}
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="flex justify-end gap-2 pt-4 border-t mt-4">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleSaveChanges}>
          Update File
        </Button>
      </div>
    </div>
  );
}
