export const MOCK_VIDEOS = [
  {
    id: '1',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-tree-with-yellow-flowers-1173-large.mp4',
    thumbnailUrl: 'https://via.placeholder.com/400x800/00F5FF/FFFFFF?text=ImanView+1',
    description: 'Welcome to ImanView! 🇪🇹 This is our first test video. #coding #ethiopia',
    userId: 'u1',
    user: {
      username: 'suleman_dev',
      name: 'Suleman',
      avatar: 'https://ui-avatars.com/api/?name=Suleman&background=00F5FF&color=fff',
    },
    stats: {
      likes: 1250,
      comments: 45,
      shares: 89,
      bookmarks: 200,
      isLiked: false,
      isBookmarked: false,
    },
    music: {
      name: 'Original Sound - Suleman Dev',
      author: 'Suleman',
    }
  },
  {
    id: '2',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-staring-at-the-sunset-on-the-beach-42848-large.mp4',
    thumbnailUrl: 'https://via.placeholder.com/400x800/FF2D55/FFFFFF?text=ImanView+2',
    description: 'Working on the new Web UI for ImanView. What do you think? 💻✨',
    userId: 'u2',
    user: {
      username: 'mjs_software',
      name: 'Mjs Software',
      avatar: 'https://ui-avatars.com/api/?name=Mjs+Software&background=FF2D55&color=fff',
    },
    stats: {
      likes: 850,
      comments: 12,
      shares: 34,
      bookmarks: 56,
      isLiked: true,
      isBookmarked: true,
    },
    music: {
      name: 'Ethiopian Beats - Vol 1',
      author: 'Unknown Artist',
    }
  }
];

export const MOCK_COMMENTS = {
  '1': {
    totalComments: 3,
    comments: [
      {
        id: 'c1',
        user: { username: 'aman_tech', name: 'Aman', avatar: '' },
        content: 'ይህ አፕ በጣም አሪፍ ነው! በጉጉት እንጠብቃለን። 🔥',
        createdAt: new Date().toISOString(),
        likes: 5,
      },
      {
        id: 'c2',
        user: { username: 'helen_g', name: 'Helen', avatar: '' },
        content: 'Web UIው መቼ ነው የሚለቀቀው?',
        createdAt: new Date().toISOString(),
        likes: 2,
      }
    ]
  }
};