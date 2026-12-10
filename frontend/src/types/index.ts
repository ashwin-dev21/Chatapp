export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  token: string;
}

export interface ChatMessage {
  _id?: string;
  sender?: string;
  senderName: string;
  content: string;
  createdAt: string;
  isSystem?: boolean;
}

export interface ChatStats {
  totalChats: number;
  totalUsers: number;
}