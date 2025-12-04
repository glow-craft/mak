
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const baseProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  rate: z.coerce.number().min(0.01, 'Rate is required'),
  company: z.string().optional(),
});

const productSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('medicine'),
    name: z.string().min(1, 'Name is required'),
    rate: z.coerce.number().min(0.01, 'Rate is required'),
    company: z.string().optional(),
    batchNo: z.string().optional(),
    mfgDate: z.string().optional(),
    expiryDate: z.string().optional(),
  }),
  z.object({
    type: z.literal('item'),
    name: z.string().min(1, 'Name is required'),
    rate: z.coerce.number().min(0.01, 'Rate is required'),
    company: z.string().optional(),
  }),
]);


export type Product = z.infer<typeof productSchema> & { id: string, serialNumber: number };
type ProductFormValues = z.infer<typeof productSchema>;

type ProductFormProps = {
  product?: Product;
  onSubmit: (data: ProductFormValues) => void;
  onCancel: () => void;
};

export function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product ? {
      ...product,
      company: product.company || '',
      batchNo: product.type === 'medicine' ? product.batchNo || '' : undefined,
      mfgDate: product.type === 'medicine' ? product.mfgDate || '' : undefined,
      expiryDate: product.type === 'medicine' ? product.expiryDate || '' : undefined,
    } : {
      type: 'medicine',
      name: '',
      company: '',
      batchNo: '',
      mfgDate: '',
      expiryDate: '',
      rate: 0,
    },
  });

  const productType = form.watch('type');
  
  const handleSubmit = (data: ProductFormValues) => {
    onSubmit({ ...product, ...data });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a product type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="medicine">Medicine</SelectItem>
                  <SelectItem value="item">Item</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="company"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Company</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {productType === 'medicine' && (
          <>
            <FormField
              control={form.control}
              name="batchNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Batch no</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="mfgDate"
              render={({ field }) => (
                <FormItem>
                    <FormLabel>MFG Date</FormLabel>
                    <FormControl>
                        <Input placeholder="Enter MFG date" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="expiryDate"
              render={({ field }) => (
                <FormItem>
                    <FormLabel>Expiry Date</FormLabel>
                    <FormControl>
                        <Input placeholder="Enter expiry date" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}
        <FormField
          control={form.control}
          name="rate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rate</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">{product ? 'Update' : 'Add'}</Button>
        </div>
      </form>
    </Form>
  );
}
