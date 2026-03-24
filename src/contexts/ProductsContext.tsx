import React, { createContext, useContext, useState } from 'react';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
}

interface ProductsContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateStock: (id: string, quantity: number) => void;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Laptop HP Pavilion',
    description: 'Laptop gaming de alto rendimiento con procesador Intel i7',
    price: 899.99,
    category: 'Electrónicos',
    image: 'https://images.pexels.com/photos/205421/pexels-photo-205421.jpeg?auto=compress&cs=tinysrgb&w=400',
    stock: 15
  },
  {
    id: '2',
    name: 'iPhone 15 Pro',
    description: 'Smartphone Apple con cámara avanzada y chip A17 Pro',
    price: 1199.99,
    category: 'Electrónicos',
    image: 'https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=400',
    stock: 8
  },
  {
    id: '3',
    name: 'Auriculares Sony WH-1000XM4',
    description: 'Auriculares inalámbricos con cancelación de ruido',
    price: 349.99,
    category: 'Audio',
    image: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=400',
    stock: 25
  },
  {
    id: '4',
    name: 'Tablet Samsung Galaxy Tab S9',
    description: 'Tablet Android con pantalla AMOLED de 11 pulgadas',
    price: 649.99,
    category: 'Electrónicos',
    image: 'https://images.pexels.com/photos/1334597/pexels-photo-1334597.jpeg?auto=compress&cs=tinysrgb&w=400',
    stock: 12
  },
  {
    id: '5',
    name: 'Cafetera Nespresso',
    description: 'Máquina de café espresso automática',
    price: 199.99,
    category: 'Hogar',
    image: 'https://images.pexels.com/photos/324028/pexels-photo-324028.jpeg?auto=compress&cs=tinysrgb&w=400',
    stock: 30
  },
  {
    id: '6',
    name: 'Zapatillas Nike Air Max',
    description: 'Zapatillas deportivas con tecnología Air Max',
    price: 129.99,
    category: 'Deportes',
    image: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=400',
    stock: 45
  }
];

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = {
      ...product,
      id: Date.now().toString()
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (id: string, updatedProduct: Partial<Product>) => {
    setProducts(prev => prev.map(product => 
      product.id === id ? { ...product, ...updatedProduct } : product
    ));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(product => product.id !== id));
  };

  const updateStock = (id: string, quantity: number) => {
    setProducts(prev => prev.map(product => 
      product.id === id ? { ...product, stock: product.stock - quantity } : product
    ));
  };

  return (
    <ProductsContext.Provider value={{
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      updateStock
    }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
}