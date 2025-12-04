
'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2, Save, Eye } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import type { Product } from '../product-list/product-form';
import { cn } from '@/lib/utils';
import type { Template } from '../page-bg/page';


export type OrderItem = {
  id: string;
  name: string;
  batchNo: string;
  mfgDate: string;
  expiryDate: string;
  qty: number;
  rate: number;
  company: string;
  amount: number;
};

export type CustomerInfo = {
    customerName: string;
    invoiceNo: string;
    invoiceYear: string;
    address: string;
    orderDate: string;
    deliveryDate: string;
    orderNo: string;
}

export type BillType = 'medicine' | 'item';

export type BillData = {
  id: string;
  billType: BillType;
  headerText: string;
  customerInfo: CustomerInfo;
  orderItems: OrderItem[];
  totalPayable: number;
};

export const createNewBill = (billType: BillType, lastBill?: BillData, savedCustomerInfo?: CustomerInfo): BillData => {
    let nextInvoiceNo = '';
    const baseCustomerInfo = savedCustomerInfo || lastBill?.customerInfo;

    if (baseCustomerInfo?.invoiceNo) {
        const num = parseInt(baseCustomerInfo.invoiceNo.replace(/\D/g, ''), 10);
        if (!isNaN(num)) {
            nextInvoiceNo = (num + 1).toString();
        }
    }
    
    return {
        id: uuidv4(),
        billType: billType,
        headerText: lastBill?.headerText || 'Medical Superintendent Taluka Hospital Lakhi Ghulam Shah',
        customerInfo: {
            customerName: baseCustomerInfo?.customerName || '',
            invoiceNo: nextInvoiceNo,
            invoiceYear: baseCustomerInfo?.invoiceYear || '2025-26',
            address: baseCustomerInfo?.address || '',
            orderDate: baseCustomerInfo?.orderDate || '',
            deliveryDate: baseCustomerInfo?.deliveryDate || '',
            orderNo: baseCustomerInfo?.orderNo || '',
        },
        orderItems: [
            {
                id: uuidv4(),
                name: '',
                batchNo: '',
                mfgDate: '',
                expiryDate: '',
                qty: 1,
                rate: 0,
                company: '',
                amount: 0,
            },
        ],
        totalPayable: 0,
    };
};

export const numberToWords = (num: number): string => {
    const a = [
        '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
    ];
    const b = [
        '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];

    if (num === 0) return 'Zero Rupees Only';
    if (!num) return '';


    const inWords = (n: number): string => {
        let str = "";
        if (n > 9999999) {
            str += inWords(Math.floor(n / 10000000)) + " Crore ";
            n %= 10000000;
        }
        if (n > 99999) {
            str += inWords(Math.floor(n / 100000)) + " Lac ";
            n %= 100000;
        }
        if (n > 999) {
            str += inWords(Math.floor(n / 1000)) + " Thousand ";
            n %= 1000;
        }
        if (n > 99) {
            str += inWords(Math.floor(n / 100)) + " Hundred ";
            n %= 100;
        }
        if (n > 19) {
            str += b[Math.floor(n / 10)] + " " + a[n % 10];
        } else {
            str += a[n];
        }
        return str;
    }

    let numberInWords = inWords(Math.floor(num));
    const decimals = Math.round((num % 1) * 100);
    if (decimals > 0) {
        numberInWords += " and " + inWords(decimals) + " Paisa";
    }
    
    return numberInWords.trim().replace(/\s+/g, ' ') + " Rupees Only";
  }

const TEMPLATES_STORAGE_KEY = 'billbook-bg-templates';
const ACTIVE_TEMPLATE_STORAGE_KEY = 'billbook-active-bg';

export function MedicineBillForm({ bill, onUpdate, onSave, onCancel }: { bill: BillData, onUpdate: (updatedBill: BillData) => void, onSave: () => void, onCancel: () => void }) {
  const [showChallan, setShowChallan] = React.useState(false);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [suggestions, setSuggestions] = React.useState<Product[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = React.useState<string | null>(null);
  const [activeTemplate, setActiveTemplate] = React.useState<Template | null>(null);

  React.useEffect(() => {
    try {
      const storedProducts = localStorage.getItem('products');
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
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
    }
  }, []);

  const handleCustomerInfoChange = (
    field: keyof CustomerInfo,
    value: string
  ) => {
    const updatedCustomerInfo = { ...bill.customerInfo, [field]: value };
    onUpdate({ ...bill, customerInfo: updatedCustomerInfo });
  }
  
  const handleAddItem = () => {
    const newId = uuidv4();
    const updatedOrderItems = [
      ...bill.orderItems,
      {
        id: newId,
        name: '',
        batchNo: '',
        mfgDate: '',
        expiryDate: '',
        qty: 1,
        rate: 0,
        company: '',
        amount: 0,
      },
    ];
    const newTotal = updatedOrderItems.reduce((total, item) => total + item.amount, 0);
    onUpdate({ ...bill, orderItems: updatedOrderItems, totalPayable: newTotal });
  };

  const handleRemoveItem = (id: string) => {
    if (bill.orderItems.length > 1) {
      const updatedOrderItems = bill.orderItems.filter((item) => item.id !== id);
      const newTotal = updatedOrderItems.reduce((total, item) => total + item.amount, 0);
      onUpdate({ ...bill, orderItems: updatedOrderItems, totalPayable: newTotal });
    }
  };

  const handleItemChange = (
    id: string,
    field: keyof Omit<OrderItem, 'id' | 'amount'>,
    value: string | number
  ) => {
    
    if (field === 'name') {
        if (typeof value === 'string' && value.length > 0) {
            const productTypeFilter = bill.billType;
            const filteredSuggestions = products.filter(p => p.type === productTypeFilter && p.name.toLowerCase().includes(value.toLowerCase()));
            setSuggestions(filteredSuggestions);
        } else {
            setSuggestions([]);
        }
    }
    
    const updatedItems = bill.orderItems.map((item) => {
      if (item.id === id) {
        const isNumericField = field === 'qty' || field === 'rate';
        const updatedValue = isNumericField ? Number(value) : value;
        const updatedItem = { ...item, [field]: updatedValue };
        
        if (field === 'qty' || field === 'rate') {
          const qty = field === 'qty' ? Number(value) : item.qty;
          const rate = field === 'rate' ? Number(value) : item.rate;
          updatedItem.amount = qty * rate;
        }
        return updatedItem;
      }
      return item;
    });

    const newTotal = updatedItems.reduce((total, item) => total + Number(item.amount), 0);
    onUpdate({ ...bill, orderItems: updatedItems, totalPayable: newTotal });
  };
  
  const handleSuggestionClick = (itemId: string, product: Product) => {
    const updatedItems = bill.orderItems.map((item) => {
      if (item.id === itemId) {
        const updatedItem = { 
            ...item, 
            name: product.name,
            company: product.company || '',
            batchNo: (product.type === 'medicine' && product.batchNo) || '',
            mfgDate: (product.type === 'medicine' && product.mfgDate) || '',
            expiryDate: (product.type === 'medicine' && product.expiryDate) || '',
            rate: product.rate,
            amount: item.qty * product.rate,
        };
        return updatedItem;
      }
      return item;
    });

    const newTotal = updatedItems.reduce((total, item) => total + Number(item.amount), 0);
    onUpdate({ ...bill, orderItems: updatedItems, totalPayable: newTotal });
    
    setSuggestions([]);
    setActiveSuggestionIndex(null);
  };

  const isFormValid = bill.customerInfo.invoiceNo.trim() !== '' && bill.customerInfo.customerName.trim() !== '' && bill.orderItems.every(item => item.name.trim() !== '');

  const showActions = onSave && onCancel;
  
  const backgroundStyle: React.CSSProperties = activeTemplate ? {
    backgroundImage: `url(${activeTemplate.dataUrl})`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: `${activeTemplate.style?.position?.x || 0}px ${activeTemplate.style?.position?.y || 0}px`,
    backgroundSize: activeTemplate.style ? `${activeTemplate.style.scale.width * 100}% ${activeTemplate.style.scale.height * 100}%` : 'cover',
  } : {
    backgroundColor: 'white',
  };

  const isMedicineBill = bill.billType === 'medicine';
  const billHeaders = isMedicineBill 
    ? ['S.#', 'Name of Medicine', 'Company', 'Batch No', 'MFG. Date', 'Exp. Date', 'QTY', 'RATE', 'AMOUNT', ''] 
    : ['S.#', 'Name of Item', 'Company', 'QTY', 'RATE', 'AMOUNT', ''];

  const challanHeaders = isMedicineBill
    ? ['S.#', 'Name of Medicine', 'Company', 'Batch No', 'MFG. Date', 'Exp. Date', 'QTY']
    : ['S.#', 'Name of Item', 'Company', 'QTY'];


  return (
    <div className="pt-8 first:mt-0 first:pt-0 first:border-none">
      {/* Bill Page */}
      <div className="relative h-full" style={backgroundStyle}>
        <div style={{width: '90%', margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column'}}>
            <div style={{height: '280px', flexShrink: 0}}></div>
            <div style={{flexGrow: 1}}>
                <Input
                  value={bill.headerText}
                  onChange={(e) => onUpdate({ ...bill, headerText: e.target.value })}
                  className="text-center font-bold text-xl border-none focus-visible:ring-0 mb-2 h-auto p-0 bg-transparent"
                  spellCheck="true"
                />
                <h1 className="text-3xl font-bold text-center font-headline">
                  BILL
                </h1>
                <div className="border-2 border-l-2 border-r-2 border-b-2 border-black mt-2">
                  <h2 className="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">
                    CUSTOMER INFORMATION
                  </h2>
                  <table className="w-full">
                    <tbody>
                        <tr>
                          <td className="border-2 border-black p-2 font-semibold w-1/4">Customer Name:</td>
                          <td className="border-2 border-black p-0">
                            <Input value={bill.customerInfo.customerName} onChange={(e) => handleCustomerInfoChange('customerName', e.target.value)} className="border-none focus-visible:ring-0 h-full text-left bg-transparent" spellCheck="true" />
                          </td>
                        </tr>
                        <tr>
                          <td className="border-2 border-black p-2 font-semibold w-1/4">Invoice/Bill No:</td>
                          <td className="border-2 border-black p-0">
                            <div className="flex">
                              <Input value={bill.customerInfo.invoiceNo} onChange={(e) => handleCustomerInfoChange('invoiceNo', e.target.value)} className="border-none focus-visible:ring-0 h-full text-left flex-grow-0 w-[250px] bg-transparent" />
                              <Input value={bill.customerInfo.invoiceYear} onChange={(e) => handleCustomerInfoChange('invoiceYear', e.target.value)} className="border-none focus-visible:ring-0 h-full text-left flex-grow bg-transparent" />
                            </div>
                          </td>
                        </tr>
                         <tr>
                          <td className="border-2 border-black p-2 font-semibold w-1/4">Address:</td>
                          <td className="border-2 border-black p-0">
                            <Input value={bill.customerInfo.address} onChange={(e) => handleCustomerInfoChange('address', e.target.value)} className="border-none focus-visible:ring-0 h-full text-left bg-transparent" spellCheck="true" />
                          </td>
                        </tr>
                         <tr>
                          <td className="border-2 border-black p-2 font-semibold w-1/4">Order Date:</td>
                          <td className="border-2 border-black p-0">
                            <Input 
                                value={bill.customerInfo.orderDate} 
                                onChange={(e) => handleCustomerInfoChange('orderDate', e.target.value)} 
                                className="border-none focus-visible:ring-0 h-full text-left bg-transparent"
                                placeholder="YYYY-MM-DD"
                                spellCheck="true"
                            />
                          </td>
                        </tr>
                         <tr>
                          <td className="border-2 border-black p-2 font-semibold w-1/4">Delivery Date:</td>
                          <td className="border-2 border-black p-0">
                            <Input 
                                value={bill.customerInfo.deliveryDate} 
                                onChange={(e) => handleCustomerInfoChange('deliveryDate', e.target.value)} 
                                className="border-none focus-visible:ring-0 h-full text-left bg-transparent"
                                 placeholder="YYYY-MM-DD"
                                 spellCheck="true"
                            />
                          </td>
                        </tr>
                         <tr>
                          <td className="border-2 border-black p-2 font-semibold w-1/4">Order No:</td>
                          <td className="border-2 border-black p-0">
                            <Input value={bill.customerInfo.orderNo} onChange={(e) => handleCustomerInfoChange('orderNo', e.target.value)} className="border-none focus-visible:ring-0 h-full text-left bg-transparent" spellCheck="true" />
                          </td>
                        </tr>
                    </tbody>
                  </table>
                </div>

                <div className="border-2 border-black mt-8">
                   <h2 className="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">
                    ORDER INFORMATION
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-max">
                      <thead >
                        <tr className="bg-gray-200">
                          {billHeaders.map((head) => (
                            <th key={head} className="border-2 border-black p-2 text-sm font-bold text-center">
                              {head}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {bill.orderItems.map((item, index) => (
                          <tr key={item.id}>
                            <td className="border-2 border-black p-2 text-center w-12">{index + 1}</td>
                            <td className="border-2 border-black p-0 relative">
                                <Input 
                                    value={item.name} 
                                    onChange={(e) => handleItemChange(item.id, 'name', e.target.value)} 
                                    onFocus={() => setActiveSuggestionIndex(item.id)}
                                    onBlur={() => setTimeout(() => {
                                        if (activeSuggestionIndex === item.id) {
                                            setActiveSuggestionIndex(null);
                                            setSuggestions([]);
                                        }
                                    }, 200)}
                                    className="border-none h-full focus-visible:ring-0 text-left bg-transparent" 
                                    spellCheck="true"
                                />
                                {activeSuggestionIndex === item.id && suggestions.length > 0 && (
                                    <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-48 overflow-y-auto shadow-lg">
                                        {suggestions.map(suggestion => (
                                            <li 
                                                key={suggestion.id}
                                                className="p-2 hover:bg-gray-100 cursor-pointer"
                                                onMouseDown={() => handleSuggestionClick(item.id, suggestion)}
                                            >
                                                {suggestion.name} ({suggestion.company})
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </td>
                            <td className="border-2 border-black p-0"><Input value={item.company} onChange={(e) => handleItemChange(item.id, 'company', e.target.value)} className="border-none h-full focus-visible:ring-0 text-center bg-transparent" spellCheck="true" /></td>
                            {isMedicineBill && (
                                <>
                                    <td className="border-2 border-black p-0"><Input value={item.batchNo} onChange={(e) => handleItemChange(item.id, 'batchNo', e.target.value)} className="border-none h-full focus-visible:ring-0 text-center bg-transparent" spellCheck="true" /></td>
                                    <td className="border-2 border-black p-0"><Input value={item.mfgDate} onChange={(e) => handleItemChange(item.id, 'mfgDate', e.target.value)} className="border-none h-full focus-visible:ring-0 text-center bg-transparent" spellCheck="true" /></td>
                                    <td className="border-2 border-black p-0"><Input value={item.expiryDate} onChange={(e) => handleItemChange(item.id, 'expiryDate', e.target.value)} className="border-none h-full focus-visible:ring-0 text-center bg-transparent" spellCheck="true" /></td>
                                </>
                            )}
                            <td className="border-2 border-black p-0 w-20"><Input type="number" value={item.qty} onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)} className="border-none h-full focus-visible:ring-0 text-center bg-transparent" /></td>
                            <td className="border-2 border-black p-0 w-24"><Input type="number" value={item.rate} onChange={(e) => handleItemChange(item.id, 'rate', e.target.value)} className="border-none h-full focus-visible:ring-0 text-center bg-transparent" /></td>
                            <td className="border-2 border-black p-2 text-center w-28">{Number(item.amount).toFixed(2)}</td>
                            <td className="border-2 border-black p-1 text-center w-12">
                              <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(item.id)} disabled={bill.orderItems.length <= 1}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex justify-end p-2 border-t-2 border-black">
                    <Button onClick={handleAddItem} size="sm">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Row
                    </Button>
                  </div>
                </div>

                <div className="mt-8 flex justify-between items-start">
                    <div className="text-left w-2/3">
                        <p className="font-semibold mt-2">Rupees in words:</p>
                        <p className="text-sm font-bold">{numberToWords(bill.totalPayable)}</p>
                    </div>
                    <div className="text-right w-1/3">
                        <div className="font-bold">
                        Total Amount: {Number(bill.totalPayable).toFixed(2)}/-
                        </div>
                    </div>
                </div>
                 <div className="mt-20 flex justify-end" style={{ paddingRight: '9rem' }}>
                    <div className="text-center">
                        <p className="font-bold">MAK ENTERPRISES</p>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {showChallan && (
        <div className="max-w-4xl mx-auto bg-white p-8 mt-4">
            <div style={{width: '90%', margin: '0 auto'}}>
                <div style={{height: '280px'}}></div>
                <div className="text-center font-bold text-lg mb-2 h-auto">
                    {bill.headerText}
                </div>
                <h1 className="text-3xl font-bold text-center font-headline">
                    DELIVERY CHALLAN
                </h1>
                <div className="border-2 border-l-2 border-r-2 border-b-2 border-black mt-2">
                    <h2 className="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">
                    CUSTOMER INFORMATION
                    </h2>
                    <table className="w-full">
                    <tbody>
                        <tr>
                            <td className="border-2 border-black p-2 font-semibold w-1/4">Customer Name:</td>
                            <td className="border-2 border-black p-2 text-left">{bill.customerInfo.customerName}</td>
                        </tr>
                        <tr>
                            <td className="border-2 border-black p-2 font-semibold w-1/4">Invoice/Bill No:</td>
                            <td className="border-2 border-black p-2 text-left">{bill.customerInfo.invoiceNo} {bill.customerInfo.invoiceYear}</td>
                        </tr>
                        <tr>
                            <td className="border-2 border-black p-2 font-semibold w-1/4">Address:</td>
                            <td className="border-2 border-black p-2 text-left">{bill.customerInfo.address}</td>
                        </tr>
                        <tr>
                            <td className="border-2 border-black p-2 font-semibold w-1/4">Order Date:</td>
                            <td className="border-2 border-black p-2 text-left">{bill.customerInfo.orderDate}</td>
                        </tr>
                        <tr>
                            <td className="border-2 border-black p-2 font-semibold w-1/4">Delivery Date:</td>
                            <td className="border-2 border-black p-2 text-left">{bill.customerInfo.deliveryDate}</td>
                        </tr>
                        <tr>
                            <td className="border-2 border-black p-2 font-semibold w-1/4">Order No:</td>
                            <td className="border-2 border-black p-2 text-left">{bill.customerInfo.orderNo}</td>
                        </tr>
                    </tbody>
                    </table>
                </div>
                <div className="border-2 border-black mt-8">
                    <h2 className="text-center font-bold bg-gray-200 p-1 border-b-2 border-black">
                    ORDER INFORMATION
                    </h2>
                    <div className="overflow-x-auto">
                    <table className="w-full min-w-max">
                        <thead >
                        <tr className="bg-gray-200">
                            {challanHeaders.map((head) => (
                            <th key={head} className="border-2 border-black p-2 text-sm font-bold text-center">
                                {head}
                            </th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {bill.orderItems.map((item, index) => (
                            <tr key={item.id}>
                                <td className="border-2 border-black p-2 text-center w-12">{index + 1}</td>
                                <td className="border-2 border-black p-2 text-left">{item.name}</td>
                                <td className="border-2 border-black p-2 text-center">{item.company}</td>
                                {isMedicineBill && (
                                    <>
                                        <td className="border-2 border-black p-2 text-center">{item.batchNo}</td>
                                        <td className="border-2 border-black p-2 text-center">{item.mfgDate}</td>
                                        <td className="border-2 border-black p-2 text-center">{item.expiryDate}</td>
                                    </>
                                )}
                                <td className="border-2 border-black p-2 text-center w-20">{item.qty}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    </div>
                </div>
                 <div className="mt-8 flex justify-end items-start" style={{paddingTop: '16rem', paddingRight: '2rem'}}>
                    <div className="text-center">
                        <p className="font-bold">MAK ENTERPRISES</p>
                    </div>
                </div>
            </div>
        </div>
      )}
      {showActions && (
          <div className='flex justify-center gap-4 mt-6'>
              <Button onClick={onSave} disabled={!isFormValid}>
                  <Save className="mr-2 h-4 w-4" /> Save Bill & Add New
              </Button>
              <Button variant="secondary" onClick={() => setShowChallan(!showChallan)}>
                <Eye className="mr-2 h-4 w-4" />
                {showChallan ? 'Hide' : 'Preview'} Delivery Challan
              </Button>
              <Button variant="outline" onClick={onCancel}>
                 Cancel
              </Button>
          </div>
      )}
    </div>
  );
}
