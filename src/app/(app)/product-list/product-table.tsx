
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
import { Edit, Trash2 } from 'lucide-react';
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
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ProductForm, type Product } from './product-form';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

type ProductTableProps = {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
  isSelectMode: boolean;
  selectedProductIds: Set<string>;
  onSelectProduct: (productId: string, isSelected: boolean) => void;
};

export function ProductTable({
  products,
  onEdit,
  onDelete,
  isSelectMode,
  selectedProductIds,
  onSelectProduct,
}: ProductTableProps) {
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const [isEditOpen, setIsEditOpen] = React.useState(false);

  const handleEditSubmit = (updatedData: Omit<Product, 'id' | 'serialNumber'>) => {
    if (editingProduct) {
        onEdit({ ...editingProduct, ...updatedData });
    }
    setIsEditOpen(false);
    setEditingProduct(null);
  };
  
  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setIsEditOpen(true);
  }

  const closeEditDialog = () => {
    setIsEditOpen(false);
    setEditingProduct(null);
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {isSelectMode && <TableHead className="w-[50px]"></TableHead>}
              <TableHead className="w-[80px]">Serial No</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Batch no</TableHead>
              <TableHead>MFG date</TableHead>
              <TableHead>Expiry date</TableHead>
              <TableHead className="text-right">Rate</TableHead>
              <TableHead className="w-[120px] text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map(product => (
              <TableRow key={product.id} data-state={selectedProductIds.has(product.id) ? "selected" : ""}>
                {isSelectMode && (
                  <TableCell>
                    <Checkbox
                      checked={selectedProductIds.has(product.id)}
                      onCheckedChange={(checked) => onSelectProduct(product.id, !!checked)}
                      aria-label={`Select product ${product.name}`}
                    />
                  </TableCell>
                )}
                <TableCell>{product.serialNumber}</TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell>
                   <Badge variant={product.type === 'medicine' ? 'default' : 'secondary'}>
                    {product.type}
                  </Badge>
                </TableCell>
                <TableCell>{product.company || 'N/A'}</TableCell>
                <TableCell>{(product.type === 'medicine' && product.batchNo) || 'N/A'}</TableCell>
                <TableCell>{(product.type === 'medicine' && product.mfgDate) || 'N/A'}</TableCell>
                <TableCell>{(product.type === 'medicine' && product.expiryDate) || 'N/A'}</TableCell>
                <TableCell className="text-right">{product.rate.toFixed(2)}</TableCell>
                <TableCell className="flex justify-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(product)} disabled={isSelectMode}>
                        <Edit className="h-4 w-4" />
                    </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={isSelectMode}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the
                          product.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(product.id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
       {editingProduct && (
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>
            <ProductForm
              product={editingProduct}
              onSubmit={handleEditSubmit}
              onCancel={closeEditDialog}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
