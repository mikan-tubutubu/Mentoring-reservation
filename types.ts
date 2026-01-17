
export interface Mentor {
  id: string;
  name: string;
  title: string;
  bio: string;
  imageUrl: string;
}

export interface TimeSlot {
  id: string;
  mentorId: string;
  startTime: string; // ISO String
  endTime: string;   // ISO String
  isBooked: boolean;
  bookedBy?: {
    name: string;
    email: string;
    comment: string;
  };
}

export type ViewState = 'HOME' | 'MENTOR_DETAILS' | 'BOOKING' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD' | 'BOOKING_SUCCESS' | 'CANCEL_PAGE';
