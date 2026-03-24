import React, { createContext, useContext, useState } from 'react';
import { CartItem } from './CartContext';
import { User } from './AuthContext';

export type OrderStatus = 'pendiente' | 'procesando' | 'completado' | 'cancelado';
export type PaymentMethod = 'efectivo' | 'tarjeta' | 'transferencia';

export interface Order {
  id: string;
  customer: User;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: Date;
  paymentMethod?: PaymentMethod;
  processedBy?: string;
  completedAt?: Date;
}

interface OrdersContextType {
  orders: Order[];
  createOrder: (customer: User, items: CartItem[], total: number) => string;
  updateOrderStatus: (orderId: string, status: OrderStatus, paymentMethod?: PaymentMethod, processedBy?: string) => void;
  getOrdersByStatus: (status: OrderStatus) => Order[];
  getOrderById: (orderId: string) => Order | undefined;
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);

  const createOrder = (customer: User, items: CartItem[], total: number): string => {
    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      customer,
      items: [...items],
      total,
      status: 'pendiente',
      createdAt: new Date()
    };
    
    setOrders(prev => [...prev, newOrder]);
    return newOrder.id;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, paymentMethod?: PaymentMethod, processedBy?: string) => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        const updatedOrder = { 
          ...order, 
          status,
          paymentMethod,
          processedBy
        };
        
        if (status === 'completado') {
          updatedOrder.completedAt = new Date();
        }
        
        return updatedOrder;
      }
      return order;
    }));
  };

  const getOrdersByStatus = (status: OrderStatus) => {
    return orders.filter(order => order.status === status);
  };

  const getOrderById = (orderId: string) => {
    return orders.find(order => order.id === orderId);
  };

  return (
    <OrdersContext.Provider value={{
      orders,
      createOrder,
      updateOrderStatus,
      getOrdersByStatus,
      getOrderById
    }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrdersProvider');
  }
  return context;
}