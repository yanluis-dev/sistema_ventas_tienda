import React, { useState } from 'react';
import { useOrders, PaymentMethod } from '../contexts/OrdersContext';
import { useProducts } from '../contexts/ProductsContext';
import { Clock, DollarSign, CreditCard, Smartphone, CheckCircle, Printer } from 'lucide-react';

export function CashierView() {
  const { orders, updateOrderStatus } = useOrders();
  const { updateStock } = useProducts();
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');

  const pendingOrders = orders.filter(order => order.status === 'pendiente');
  const processingOrders = orders.filter(order => order.status === 'procesando');

  const handleStartProcessing = (orderId: string) => {
    updateOrderStatus(orderId, 'procesando');
    setSelectedOrder(orderId);
  };

  const handleCompleteOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      // Actualizar stock de productos
      order.items.forEach(item => {
        updateStock(item.product.id, item.quantity);
      });
      
      updateOrderStatus(orderId, 'completado', paymentMethod, 'Cajero Sistema');
      setSelectedOrder(null);
      alert('¡Orden completada exitosamente! Ticket generado.');
    }
  };

  const handlePrintTicket = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const ticketContent = `
      ==========================================
                   VENTASPLUS
      ==========================================
      
      Ticket #: ${order.id}
      Fecha: ${new Date(order.completedAt || order.createdAt).toLocaleDateString()}
      Hora: ${new Date(order.completedAt || order.createdAt).toLocaleTimeString()}
      
      Cliente: ${order.customer.name}
      Email: ${order.customer.email}
      
      ==========================================
      
      PRODUCTOS:
      ----------------------------------------
      ${order.items.map(item => 
        `${item.product.name} x${item.quantity}
         $${item.product.price.toFixed(2)} c/u = $${(item.product.price * item.quantity).toFixed(2)}`
      ).join('\n      ')}
      
      ----------------------------------------
      
      SUBTOTAL: $${order.total.toFixed(2)}
      TOTAL: $${order.total.toFixed(2)}
      
      Método de pago: ${order.paymentMethod?.toUpperCase()}
      Procesado por: ${order.processedBy}
      
      ==========================================
      
      ¡Gracias por su compra!
      Vuelva pronto
      
      ==========================================
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Ticket de Venta - ${order.id}</title>
            <style>
              body { 
                font-family: monospace; 
                white-space: pre-line; 
                margin: 20px;
                font-size: 12px;
              }
            </style>
          </head>
          <body>${ticketContent}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const getPaymentIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'efectivo': return <DollarSign className="w-5 h-5" />;
      case 'tarjeta': return <CreditCard className="w-5 h-5" />;
      case 'transferencia': return <Smartphone className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Panel de Cajero
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gestiona los pedidos y procesa los pagos
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pedidos Pendientes */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Clock className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Pedidos Pendientes ({pendingOrders.length})
            </h2>
          </div>

          <div className="space-y-3">
            {pendingOrders.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                No hay pedidos pendientes
              </p>
            ) : (
              pendingOrders.map(order => (
                <div key={order.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {order.id}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Cliente: {order.customer.name}
                      </p>
                    </div>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {order.items.length} productos • {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                  
                  <button
                    onClick={() => handleStartProcessing(order.id)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors"
                  >
                    Procesar Pedido
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pedidos en Proceso */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              En Proceso ({processingOrders.length})
            </h2>
          </div>

          <div className="space-y-3">
            {processingOrders.map(order => (
              <div key={order.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {order.id}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Cliente: {order.customer.name}
                    </p>
                  </div>
                  <span className="text-lg font-bold text-green-600 dark:text-green-400">
                    ${order.total.toFixed(2)}
                  </span>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Productos:
                  </h4>
                  <div className="space-y-1">
                    {order.items.map(item => (
                      <div key={item.product.id} className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          {item.product.name} x{item.quantity}
                        </span>
                        <span className="text-gray-900 dark:text-white">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Método de Pago:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['efectivo', 'tarjeta', 'transferencia'] as PaymentMethod[]).map(method => (
                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`flex items-center justify-center space-x-1 p-2 rounded-lg border transition-colors ${
                          paymentMethod === method
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                            : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        {getPaymentIcon(method)}
                        <span className="text-xs capitalize">{method}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleCompleteOrder(order.id)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition-colors"
                >
                  Completar Pago
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Órdenes Completadas */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Órdenes Completadas Hoy
        </h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 text-gray-600 dark:text-gray-400">ID</th>
                <th className="text-left py-2 text-gray-600 dark:text-gray-400">Cliente</th>
                <th className="text-left py-2 text-gray-600 dark:text-gray-400">Total</th>
                <th className="text-left py-2 text-gray-600 dark:text-gray-400">Pago</th>
                <th className="text-left py-2 text-gray-600 dark:text-gray-400">Hora</th>
                <th className="text-left py-2 text-gray-600 dark:text-gray-400">Acción</th>
              </tr>
            </thead>
            <tbody>
              {orders.filter(order => order.status === 'completado').map(order => (
                <tr key={order.id} className="border-b border-gray-100 dark:border-gray-700">
                  <td className="py-2 text-gray-900 dark:text-white">{order.id}</td>
                  <td className="py-2 text-gray-600 dark:text-gray-400">{order.customer.name}</td>
                  <td className="py-2 text-gray-900 dark:text-white font-medium">${order.total.toFixed(2)}</td>
                  <td className="py-2">
                    <span className="capitalize text-gray-600 dark:text-gray-400">
                      {order.paymentMethod}
                    </span>
                  </td>
                  <td className="py-2 text-gray-600 dark:text-gray-400">
                    {order.completedAt ? new Date(order.completedAt).toLocaleTimeString() : '-'}
                  </td>
                  <td className="py-2">
                    <button
                      onClick={() => handlePrintTicket(order.id)}
                      className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Imprimir</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}