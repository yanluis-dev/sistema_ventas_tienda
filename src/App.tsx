import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProductsProvider } from './contexts/ProductsContext';
import { CartProvider } from './contexts/CartContext';
import { OrdersProvider } from './contexts/OrdersContext';
import { Layout } from './components/Layout';
import { LoginForm } from './components/LoginForm';
import { CustomerView } from './components/CustomerView';
import { CashierView } from './components/CashierView';
import { AdminView } from './components/AdminView';

function AppContent() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  const renderView = () => {
    switch (user?.role) {
      case 'cliente':
        return <CustomerView />;
      case 'cajero':
        return <CashierView />;
      case 'administrador':
        return <AdminView />;
      default:
        return <div>Rol no reconocido</div>;
    }
  };

  return (
    <Layout>
      {renderView()}
    </Layout>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProductsProvider>
          <CartProvider>
            <OrdersProvider>
              <AppContent />
            </OrdersProvider>
          </CartProvider>
        </ProductsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;