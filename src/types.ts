export enum CommunicationStyle {
  DIRECT = 'Direct',
  THOUGHTFUL = 'Thoughtful',
  PLAYFUL = 'Playful',
  RESERVED = 'Reserved',
  EXPRESSIVE = 'Expressive'
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  location: string;
  distance: string;
  bio: string;
  avatarUrl: string;
  interests: string[];
  education?: string;
  work?: string;
  isOnline: boolean;
  rate?: number;
  relationshipGoal?: 'Long-term' | 'Short-term' | 'Casual' | 'Marriage' | 'Friendship';
  lifestyle?: string[];
  dealBreakers?: string[];
  status?: 'active' | 'reported' | 'banned';
  height?: string;
  bodyType?: string;
  languagesSpoken?: string[];
  hobbies?: string[];
  coordinates?: { lat: number; lng: number };
  blockedUserIds?: string[];
  tokens?: number;
  matchScore?: number;
  mutualInterests?: string[];
  distanceKm?: string;
  communication_style?: CommunicationStyle;
  isPremium?: boolean;
  videoUrl?: string;
  phoneNumber?: string;
  media?: { type: 'image' | 'video', url: string }[];
}

export interface Product {
  id: string;
  userId: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  createdAt: string;
  sellerName?: string;
  sellerAvatar?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  reactions?: { emoji: string; userId: string }[];
}

export interface Chat {
  id: string;
  user: UserProfile;
  lastMessage: string;
  lastMessageTime: string;
  isUnread: boolean;
  isTyping?: boolean;
}

export interface Transaction {
  id: string;
  type: 'Escrow Release' | 'MoMo Withdrawal' | 'Service Fee' | 'Tip Received';
  amount: number;
  date: string;
  status: 'Success' | 'Pending' | 'Failed';
}

export interface Booking {
  id: string;
  user: UserProfile;
  service: string;
  time: string;
  date: string;
}
