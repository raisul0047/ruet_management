import React, { ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';

interface LayoutProps {
  children: ReactNode;
}

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'admin' | 'teacher' | 'student';
  userRole?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="app-layout">
      {children}
      <Toaster position="top-right" />
    </div>
  );
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  userRole
}) => {
  if (requiredRole && userRole !== requiredRole) {
    return <div>Unauthorized</div>;
  }
  return <>{children}</>;
};

export default Layout;
