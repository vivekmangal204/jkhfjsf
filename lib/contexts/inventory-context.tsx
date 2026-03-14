'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import {
  Product,
  Receipt,
  Delivery,
  Transfer,
  Adjustment,
  LedgerEntry,
  DashboardStats,
  StockStatus,
} from '@/lib/types';

interface InventoryContextType {
  products: Product[];
  receipts: Receipt[];
  deliveries: Delivery[];
  transfers: Transfer[];
  adjustments: Adjustment[];
  ledger: LedgerEntry[];
  stats: DashboardStats;
  
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  addReceipt: (receipt: Omit<Receipt, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateReceipt: (id: string, receipt: Partial<Receipt>) => void;
  confirmReceipt: (id: string) => void;
  deleteReceipt: (id: string) => void;
  
  addDelivery: (delivery: Omit<Delivery, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateDelivery: (id: string, delivery: Partial<Delivery>) => void;
  confirmDelivery: (id: string) => void;
  deleteDelivery: (id: string) => void;
  
  addTransfer: (transfer: Omit<Transfer, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateTransfer: (id: string, transfer: Partial<Transfer>) => void;
  confirmTransfer: (id: string) => void;
  deleteTransfer: (id: string) => void;
  
  addAdjustment: (adjustment: Omit<Adjustment, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateAdjustment: (id: string, adjustment: Partial<Adjustment>) => void;
  deleteAdjustment: (id: string) => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

// Mock initial data
const initialProducts: Product[] = [
  {
    id: 'prod-1',
    sku: 'SKU-001',
    name: 'Laptop Computer',
    description: 'High-performance laptop',
    category: 'Electronics',
    unitPrice: 1299.99,
    quantityOnHand: 15,
    reorderLevel: 5,
    status: 'in-stock',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-2',
    sku: 'SKU-002',
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse',
    category: 'Accessories',
    unitPrice: 29.99,
    quantityOnHand: 3,
    reorderLevel: 10,
    status: 'low-stock',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-3',
    sku: 'SKU-003',
    name: 'USB-C Cable',
    description: '2-meter USB-C cable',
    category: 'Accessories',
    unitPrice: 9.99,
    quantityOnHand: 0,
    reorderLevel: 20,
    status: 'out-of-stock',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [adjustments, setAdjustments] = useState<Adjustment[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [initialized, setInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('inventory-data');
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setProducts(data.products || initialProducts);
        setReceipts(data.receipts || []);
        setDeliveries(data.deliveries || []);
        setTransfers(data.transfers || []);
        setAdjustments(data.adjustments || []);
        setLedger(data.ledger || []);
      } catch {
        setProducts(initialProducts);
      }
    } else {
      setProducts(initialProducts);
    }
    setInitialized(true);
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (initialized) {
      localStorage.setItem(
        'inventory-data',
        JSON.stringify({ products, receipts, deliveries, transfers, adjustments, ledger })
      );
    }
  }, [products, receipts, deliveries, transfers, adjustments, ledger, initialized]);

  const getStockStatus = (quantity: number, reorderLevel: number): StockStatus => {
    if (quantity === 0) return 'out-of-stock';
    if (quantity <= reorderLevel) return 'low-stock';
    return 'in-stock';
  };

  const calculateStats = useCallback((): DashboardStats => {
    const lowStockProducts = products.filter((p) => p.status === 'low-stock' || p.status === 'out-of-stock').length;
    const totalInventoryValue = products.reduce((sum, p) => sum + p.quantityOnHand * p.unitPrice, 0);
    const documentsInProgress = [
      ...receipts.filter((r) => r.status !== 'confirmed'),
      ...deliveries.filter((d) => d.status !== 'confirmed'),
      ...transfers.filter((t) => t.status !== 'confirmed'),
    ].length;

    return {
      totalProducts: products.length,
      lowStockProducts,
      totalInventoryValue,
      recentTransactions: ledger.length,
      documentsInProgress,
    };
  }, [products, receipts, deliveries, transfers, ledger]);

  const stats = calculateStats();

  // Product operations
  const addProduct = useCallback(
    (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newProduct: Product = {
        ...product,
        id: `prod-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setProducts((prev) => [...prev, newProduct]);
    },
    []
  );

  const updateProduct = useCallback((id: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updatedFields,
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Receipt operations
  const addReceipt = useCallback(
    (receipt: Omit<Receipt, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newReceipt: Receipt = {
        ...receipt,
        id: `receipt-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setReceipts((prev) => [...prev, newReceipt]);
      return newReceipt.id;
    },
    []
  );

  const updateReceipt = useCallback((id: string, updatedFields: Partial<Receipt>) => {
    setReceipts((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              ...updatedFields,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );
  }, []);

  const confirmReceipt = useCallback((id: string) => {
    setReceipts((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          // Update inventory
          r.items.forEach((item) => {
            setProducts((products) =>
              products.map((p) => {
                if (p.id === item.productId) {
                  const newQuantity = p.quantityOnHand + item.quantity;
                  const newStatus = getStockStatus(newQuantity, p.reorderLevel);
                  return {
                    ...p,
                    quantityOnHand: newQuantity,
                    status: newStatus,
                  };
                }
                return p;
              })
            );
          });
          return { ...r, status: 'confirmed' as const, updatedAt: new Date().toISOString() };
        }
        return r;
      })
    );
  }, []);

  const deleteReceipt = useCallback((id: string) => {
    setReceipts((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // Delivery operations
  const addDelivery = useCallback(
    (delivery: Omit<Delivery, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newDelivery: Delivery = {
        ...delivery,
        id: `delivery-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setDeliveries((prev) => [...prev, newDelivery]);
      return newDelivery.id;
    },
    []
  );

  const updateDelivery = useCallback((id: string, updatedFields: Partial<Delivery>) => {
    setDeliveries((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              ...updatedFields,
              updatedAt: new Date().toISOString(),
            }
          : d
      )
    );
  }, []);

  const confirmDelivery = useCallback((id: string) => {
    setDeliveries((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          d.items.forEach((item) => {
            setProducts((products) =>
              products.map((p) => {
                if (p.id === item.productId) {
                  const newQuantity = Math.max(0, p.quantityOnHand - item.quantity);
                  const newStatus = getStockStatus(newQuantity, p.reorderLevel);
                  return {
                    ...p,
                    quantityOnHand: newQuantity,
                    status: newStatus,
                  };
                }
                return p;
              })
            );
          });
          return { ...d, status: 'confirmed' as const, updatedAt: new Date().toISOString() };
        }
        return d;
      })
    );
  }, []);

  const deleteDelivery = useCallback((id: string) => {
    setDeliveries((prev) => prev.filter((d) => d.id !== id));
  }, []);

  // Transfer operations
  const addTransfer = useCallback(
    (transfer: Omit<Transfer, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newTransfer: Transfer = {
        ...transfer,
        id: `transfer-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTransfers((prev) => [...prev, newTransfer]);
      return newTransfer.id;
    },
    []
  );

  const updateTransfer = useCallback((id: string, updatedFields: Partial<Transfer>) => {
    setTransfers((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updatedFields,
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
  }, []);

  const confirmTransfer = useCallback((id: string) => {
    setTransfers((prev) =>
      prev.map((t) => ({
        ...t,
        status: t.id === id ? ('confirmed' as const) : t.status,
      })
      )
    );
  }, []);

  const deleteTransfer = useCallback((id: string) => {
    setTransfers((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Adjustment operations
  const addAdjustment = useCallback(
    (adjustment: Omit<Adjustment, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newAdjustment: Adjustment = {
        ...adjustment,
        id: `adjustment-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setAdjustments((prev) => [...prev, newAdjustment]);

      // Apply adjustment to inventory
      newAdjustment.items.forEach((item) => {
        setProducts((products) =>
          products.map((p) => {
            if (p.id === item.productId) {
              const quantityChange = adjustment.type === 'increase' ? item.quantity : -item.quantity;
              const newQuantity = Math.max(0, p.quantityOnHand + quantityChange);
              const newStatus = getStockStatus(newQuantity, p.reorderLevel);
              return {
                ...p,
                quantityOnHand: newQuantity,
                status: newStatus,
              };
            }
            return p;
          })
        );
      });

      return newAdjustment.id;
    },
    []
  );

  const updateAdjustment = useCallback((id: string, updatedFields: Partial<Adjustment>) => {
    setAdjustments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              ...updatedFields,
              updatedAt: new Date().toISOString(),
            }
          : a
      )
    );
  }, []);

  const deleteAdjustment = useCallback((id: string) => {
    setAdjustments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return (
    <InventoryContext.Provider
      value={{
        products,
        receipts,
        deliveries,
        transfers,
        adjustments,
        ledger,
        stats,
        addProduct,
        updateProduct,
        deleteProduct,
        addReceipt,
        updateReceipt,
        confirmReceipt,
        deleteReceipt,
        addDelivery,
        updateDelivery,
        confirmDelivery,
        deleteDelivery,
        addTransfer,
        updateTransfer,
        confirmTransfer,
        deleteTransfer,
        addAdjustment,
        updateAdjustment,
        deleteAdjustment,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (undefined === context) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return context;
}
