
export interface Song {
  id: string;
  title: string;
  composer: string;
  category: string;
  description: string;
  fileURL: string;
  thumbnailURL: string;
  storagePath: string; // To delete from storage
  uploaderId: string;
  authorId: string; // To support ownership rules
  createdAt: any; // Firestore Timestamp
}

export interface User {
    id: string;
    uid: string;
    email: string;
    displayName: string;
    createdAt: any; // Firestore Timestamp
    lastLoginAt?: any; // Firestore Timestamp
}

export interface SongRequest {
    id: string;
    title: string;
    composer: string;
    requesterId: string;
    requesterName: string;
    status: 'pending' | 'completed';
    createdAt: any; // Firestore Timestamp
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: any; // Firestore Timestamp
}
    