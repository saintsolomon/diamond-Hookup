import { UserProfile, Chat, Transaction, Booking, CommunicationStyle } from './types';

export const MOCK_PROFILES: UserProfile[] = [
  {
    id: '1',
    name: 'Elena',
    age: 24,
    location: 'New York, NY',
    distance: '2 miles away',
    bio: 'Urban photographer and coffee enthusiast. I spend my weekends exploring hidden rooftops or reading in the park. Looking for someone to join me on the next adventure. ☕️📸',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoKmu-N9N_bMze44706NqfRd2WYplSXJgm7noHLB8bDEX1MUjpwmgEPOgT34iPZYOALLcKMH8drRdoR4EJFhTV7f1qdaK8W0A2UdWvB2bz2e2YExWi2wj-lDE3vUYGvRhOIBaBchnjdoYtJB6ntIGQdxEN02_vIjWCiwXVqNo6JcHZk9NR-FOeq0VRWhdwylsmd0lDGdSLgF0ZOiCVaHTNajLoz2ReP9WgG0tR1DHG6EOP6gGf2zSg55W-vwetgirduO13yMwSgw',
    interests: ['Photography', 'Jazz', 'Hiking', 'Art Galleries', 'Yoga'],
    education: 'Columbia University',
    work: 'Creative Director',
    isOnline: true,
    rate: 500,
    relationshipGoal: 'Long-term',
    lifestyle: ['Non-smoker', 'Active', 'Vegan'],
    dealBreakers: ['Smoking', 'Dishonesty'],
    status: 'active',
    height: "5'8\"",
    bodyType: 'Athletic',
    languagesSpoken: ['English', 'French'],
    hobbies: ['Wine Tasting', 'Sailing'],
    coordinates: { lat: 40.7128, lng: -74.0060 },
    tokens: 1250,
    isPremium: false,
    communication_style: CommunicationStyle.DIRECT,
    media: [
      { type: 'image', url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoKmu-N9N_bMze44706NqfRd2WYplSXJgm7noHLB8bDEX1MUjpwmgEPOgT34iPZYOALLcKMH8drRdoR4EJFhTV7f1qdaK8W0A2UdWvB2bz2e2YExWi2wj-lDE3vUYGvRhOIBaBchnjdoYtJB6ntIGQdxEN02_vIjWCiwXVqNo6JcHZk9NR-FOeq0VRWhdwylsmd0lDGdSLgF0ZOiCVaHTNajLoz2ReP9WgG0tR1DHG6EOP6gGf2zSg55W-vwetgirduO13yMwSgw' },
      { type: 'video', url: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-dancing-alone-31508-large.mp4' },
      { type: 'image', url: 'https://picsum.photos/seed/elena3/800/1200' }
    ]
  },
  {
    id: '2',
    name: 'Jessica',
    age: 24,
    location: 'New York, NY',
    distance: '2 miles away',
    bio: "Love hiking, coffee, and finding the best taco spots in town. Swipe right if you're up for an adventure! 🌮✨",
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGsA5LWK9cIa1V8xLFkf8v6ubdiVkreJRKhjE-KhZ0SUbxF1QGw-gTPbHkmpPdvUaBpes4y9uXRFSVAv24JzHDF4K_ixd1mAcZLHAnI5yMvD-GuMN6Qv-qNuKSc4AfkZCK0o-UDtn4J3Wzld5yt8XTWcdBUY2SnI9t0HFP5RUX94Cai-Xb6ZvQOZPnKDPMx2e2FM0_DCEKnTvIACla6DK2JwQ6QAppnIAmd8hi6znKsQjRc39F-M8-3FTDo4H107Yh6F_Mew9k-w',
    interests: ['Hiking', 'Tacos', 'Adventure'],
    isOnline: true,
    relationshipGoal: 'Short-term',
    lifestyle: ['Active', 'Social Drinker'],
    media: [
      { type: 'image', url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGsA5LWK9cIa1V8xLFkf8v6ubdiVkreJRKhjE-KhZ0SUbxF1QGw-gTPbHkmpPdvUaBpes4y9uXRFSVAv24JzHDF4K_ixd1mAcZLHAnI5yMvD-GuMN6Qv-qNuKSc4AfkZCK0o-UDtn4J3Wzld5yt8XTWcdBUY2SnI9t0HFP5RUX94Cai-Xb6ZvQOZPnKDPMx2e2FM0_DCEKnTvIACla6DK2JwQ6QAppnIAmd8hi6znKsQjRc39F-M8-3FTDo4H107Yh6F_Mew9k-w' },
      { type: 'image', url: 'https://picsum.photos/seed/jessica2/800/1200' },
      { type: 'image', url: 'https://picsum.photos/seed/jessica3/800/1200' }
    ],
    dealBreakers: ['Arrogance'],
    status: 'active',
    height: "5'6\"",
    bodyType: 'Slim',
    languagesSpoken: ['English', 'Spanish'],
    hobbies: ['Cooking', 'Dancing'],
    coordinates: { lat: 40.7306, lng: -73.9352 },
    communication_style: CommunicationStyle.PLAYFUL
  },
  {
    id: '3',
    name: 'Alex Johnson',
    age: 28,
    location: 'Brooklyn, NY',
    distance: '0.4m',
    bio: 'Developer and tech enthusiast.',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB0_0uvbctFtWHlb6q6WIYgQSHzsviaIYeqewlFKtaVCOlrgiWBcVsy6GmEu6pv0IcKmhPm_NtM0Bw-HeNsruePzJPVETgO9Zqx83iadr9VHs9CXFOlqdzqJxYXt42wyUiJ3iU6AT_-CnvZuGv1PoklIO4WinOtZV9qZgBzMY0Q0EXqU3-KgbOUQTFtyVvxJdyR4y7Jie8OzAHcEUmybJXAybkViJ0fhGkET6zy02wNeqSZtLl_M4yV-wT3gpJEmjvilEpGievocA',
    interests: ['Coding', 'Tech'],
    isOnline: true,
    relationshipGoal: 'Marriage',
    lifestyle: ['Homebody', 'Tech-focused'],
    dealBreakers: ['Laziness'],
    status: 'active',
    height: "6'0\"",
    bodyType: 'Average',
    languagesSpoken: ['English', 'Mandarin'],
    hobbies: ['Gaming', 'Robotics'],
    coordinates: { lat: 40.6782, lng: -73.9442 }
  },
  {
    id: '4',
    name: 'Sophia',
    age: 26,
    location: 'Manhattan, NY',
    distance: '1.2 miles away',
    bio: 'Fashion designer and art lover. I enjoy gallery openings and late-night jazz clubs.',
    avatarUrl: 'https://picsum.photos/seed/sophia/800/1200',
    interests: ['Fashion', 'Art', 'Jazz'],
    isOnline: false,
    relationshipGoal: 'Casual',
    lifestyle: ['Night Owl', 'Social'],
    dealBreakers: ['Boring'],
    status: 'reported'
  },
  {
    id: '5',
    name: 'Marcus',
    age: 30,
    location: 'Queens, NY',
    distance: '5 miles away',
    bio: 'Fitness trainer and outdoor enthusiast. Let\'s go for a run!',
    avatarUrl: 'https://picsum.photos/seed/marcus/800/1200',
    interests: ['Fitness', 'Running', 'Outdoors'],
    isOnline: true,
    relationshipGoal: 'Long-term',
    lifestyle: ['Early Bird', 'Active'],
    dealBreakers: ['Smoking', 'Inactivity'],
    status: 'banned'
  }
];

export const MOCK_CHATS: Chat[] = [
  {
    id: 'c1',
    user: MOCK_PROFILES[0],
    lastMessage: 'Hey! That café you mentioned was amazing...',
    lastMessageTime: '2m ago',
    isUnread: true
  },
  {
    id: 'c2',
    user: { ...MOCK_PROFILES[1], name: 'Chloe Zhang' },
    lastMessage: 'Typing...',
    lastMessageTime: 'Active Now',
    isUnread: false,
    isTyping: true
  }
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', type: 'Escrow Release', amount: 250, date: 'Today, 2:45 PM', status: 'Success' },
  { id: 't2', type: 'MoMo Withdrawal', amount: -500, date: 'Yesterday, 10:15 AM', status: 'Success' },
  { id: 't3', type: 'Service Fee', amount: 150, date: 'Oct 24, 8:20 PM', status: 'Success' },
  { id: 't4', type: 'Tip Received', amount: 50, date: 'Oct 23, 11:05 PM', status: 'Success' },
  { id: 't5', type: 'Escrow Release', amount: 300, date: 'Oct 22, 4:30 PM', status: 'Success' },
  { id: 't6', type: 'MoMo Withdrawal', amount: -200, date: 'Oct 21, 9:00 AM', status: 'Pending' },
  { id: 't7', type: 'Service Fee', amount: 100, date: 'Oct 20, 2:15 PM', status: 'Success' },
  { id: 't8', type: 'Tip Received', amount: 25, date: 'Oct 19, 10:45 PM', status: 'Success' },
  { id: 't9', type: 'MoMo Withdrawal', amount: -1000, date: 'Oct 18, 11:30 AM', status: 'Failed' },
];

export const MOCK_BOOKINGS: Booking[] = [
  { id: 'b1', user: MOCK_PROFILES[2], service: 'Product Consultation', time: '10:00 AM', date: 'Oct 24' },
  { id: 'b2', user: { ...MOCK_PROFILES[0], name: 'Sarah Miller' }, service: 'Design Review', time: '01:30 PM', date: 'Oct 25' }
];
