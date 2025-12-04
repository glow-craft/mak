
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PlusCircle, Search, Trash2, FileDown, XCircle } from 'lucide-react';
import { ProductTable } from './product-table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ProductForm, type Product } from './product-form';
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
import { useToast } from '@/hooks/use-toast';

const initialProducts: Product[] = [
  {
    id: '1',
    serialNumber: 1,
    type: 'medicine',
    name: 'Paracetamol',
    company: 'Cipla',
    batchNo: 'AB123',
    mfgDate: '2023-01-15',
    expiryDate: '2025-01-14',
    rate: 50.0,
  },
  {
    id: '2',
    serialNumber: 2,
    type: 'medicine',
    name: 'Aspirin',
    company: 'Bayer',
    batchNo: 'CD456',
    mfgDate: '2022-11-20',
    expiryDate: '2024-11-19',
    rate: 30.0,
  },
  {
    id: '3',
    serialNumber: 3,
    type: 'item',
    name: 'Syringe',
    company: 'BD',
    rate: 15.0,
  },
];

export default function ProductListPage() {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);
  const [isInitialized, setIsInitialized] = React.useState(false);
  const [isSelectMode, setIsSelectMode] = React.useState(false);
  const [selectedProductIds, setSelectedProductIds] = React.useState<Set<string>>(new Set());
  const { toast } = useToast();

  React.useEffect(() => {
    try {
      const storedProducts = localStorage.getItem('products');
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      } else {
        setProducts(initialProducts);
      }
    } catch (error) {
      console.error("Failed to parse products from localStorage", error);
      setProducts(initialProducts);
    }
    setIsInitialized(true);
  }, []);

  React.useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('products', JSON.stringify(products));
    }
  }, [products, isInitialized]);

  const handleAddProduct = (newProduct: Omit<Product, 'id' | 'serialNumber'>) => {
    const newId = (products.length > 0 ? Math.max(...products.map(p => parseInt(p.id))) : 0) + 1;
    const newSerialNumber = (products.length > 0 ? Math.max(...products.map(p => p.serialNumber)) : 0) + 1;
    setProducts(prevProducts => [...prevProducts, { ...newProduct, id: newId.toString(), serialNumber: newSerialNumber }]);
    setIsAddDialogOpen(false);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts(
      products.map(p => (p.id === updatedProduct.id ? updatedProduct : p))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(products.filter(p => p.id !== productId));
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.company && product.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (product.batchNo && product.batchNo.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  const toggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    setSelectedProductIds(new Set());
  };

  const handleSelectProduct = (productId: string, isSelected: boolean) => {
    const newSelectedIds = new Set(selectedProductIds);
    if (isSelected) {
      newSelectedIds.add(productId);
    } else {
      newSelectedIds.delete(productId);
    }
    setSelectedProductIds(newSelectedIds);
  };

  const handleSelectAll = () => {
    if (selectedProductIds.size === filteredProducts.length) {
      setSelectedProductIds(new Set());
    } else {
      const allProductIds = new Set(filteredProducts.map(p => p.id));
      setSelectedProductIds(allProductIds);
    }
  };

  const handleDeleteSelected = () => {
    setProducts(products.filter(p => !selectedProductIds.has(p.id)));
    setSelectedProductIds(new Set());
    setIsSelectMode(false);
  };
  
  const handlePrintPdf = () => {
    if (selectedProductIds.size === 0) {
      toast({
        variant: 'destructive',
        title: 'No Products Selected',
        description: 'Please select at least one product to print.',
      });
      return;
    }
    const selectedProducts = products.filter(p => selectedProductIds.has(p.id));
    
    const printContent = `
      <html>
        <head>
          <title>Product List</title>
          <style>
            @media print {
              body { font-family: sans-serif; margin: 20px; }
              h1 { text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 12px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; -webkit-print-color-adjust: exact; }
              tr:nth-child(even) { background-color: #f9f9f9; -webkit-print-color-adjust: exact; }
              @page { size: A4; margin: 20mm; }
            }
          </style>
        </head>
        <body>
          <h1>Selected Products</h1>
          <table>
            <thead>
              <tr>
                <th>Serial No</th>
                <th>Name</th>
                <th>Company</th>
                <th>Batch No</th>
                <th>MFG Date</th>
                <th>Expiry Date</th>
                <th>Rate</th>
              </tr>
            </thead>
            <tbody>
              ${selectedProducts.map(p => `
                <tr>
                  <td>${p.serialNumber}</td>
                  <td>${p.name}</td>
                  <td>${p.company || ''}</td>
                  <td>${p.batchNo || ''}</td>
                  <td>${p.mfgDate || ''}</td>
                  <td>${p.expiryDate || ''}</td>
                  <td>${p.rate.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    } else {
      toast({
        variant: 'destructive',
        title: 'Print Failed',
        description: 'Could not open print window. Please disable your pop-up blocker.',
      });
    }
  };


  if (!isInitialized) {
    return <div>Loading...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Product List</CardTitle>
        <CardDescription>Manage your list of products.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search products..." 
              className="pl-8" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={toggleSelectMode} variant={isSelectMode ? "secondary" : "outline"}>
              {isSelectMode ? <XCircle className="mr-2 h-4 w-4" /> : null}
              {isSelectMode ? 'Cancel' : 'Select'}
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Product</DialogTitle>
                </DialogHeader>
                <ProductForm onSubmit={handleAddProduct} onCancel={() => setIsAddDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {isSelectMode && (
          <div className="flex justify-between items-center mb-4">
            <Button onClick={handleSelectAll} variant="outline">
              {selectedProductIds.size === filteredProducts.length ? 'Deselect All' : 'Select All'}
            </Button>
            {selectedProductIds.size > 0 && (
              <div className="flex gap-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Selected ({selectedProductIds.size})
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action will permanently delete {selectedProductIds.size} selected product(s).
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
                <Button onClick={handlePrintPdf}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Download PDF ({selectedProductIds.size})
                </Button>
              </div>
            )}
          </div>
        )}

        <ProductTable
          products={filteredProducts}
          onEdit={handleUpdateProduct}
          onDelete={handleDeleteProduct}
          isSelectMode={isSelectMode}
          selectedProductIds={selectedProductIds}
          onSelectProduct={handleSelectProduct}
        />
      </CardContent>
    </Card>
  );
}
