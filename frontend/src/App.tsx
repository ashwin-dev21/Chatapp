import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthForm } from './components/AuthForm';
import { ChatRoom } from './components/ChatRoom';

const MainContent: React.FC = () => {
  const { user } = useAuth();
  return user ? <ChatRoom /> : <AuthForm />;
};

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}