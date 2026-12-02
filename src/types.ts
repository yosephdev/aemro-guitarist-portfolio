export type VideoCategory = 'Mezmur' | 'Instrumentals' | 'Sessions';

export interface VideoItem {
  id: string;
  youtubeId: string;
  /** English display title */
  title: string;
  /** Original / Amharic title as published on YouTube */
  amharicTitle?: string;
  category: VideoCategory;
  description?: string;
  /** Length in seconds */
  durationSeconds: number;
  /** ISO date the video was published on YouTube */
  publishedAt: string;
  featured?: boolean;
}

export interface BibleQuote {
  id: string;
  reference: string;
  englishReference: string;
  amharicText: string;
  englishText: string;
  category: 'Music & Praise' | 'Joy in Christ' | 'Boasting in God' | 'Grace & Hope' | 'Thanksgiving';
  amharicCategory: string;
  highlightWord?: string;
}

export interface TimelineMilestone {
  year: string;
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
}

export interface GearItem {
  id: string;
  name: string;
  brand: string;
  category: 'Guitar' | 'Amplifier' | 'Pedalboard' | 'Accessory';
  description: string;
  yearsInUse: number;
  imageSeed: string;
}

export interface ScaleGuide {
  id: string;
  name: string;
  region: string;
  notes: string[];
  description: string;
  frequencies: number[];
}

export interface BookingRequest {
  name: string;
  email: string;
  eventType: 'Live Performance' | 'Private Event' | 'Masterclass / Lesson' | 'Studio Session' | 'Collaboration';
  eventDate: string;
  location: string;
  budgetRange: string;
  message: string;
}
