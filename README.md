# Aura - Instagram-style Social Media App

A modern, full-featured social media application built with React Native, Expo, Convex, and Clerk authentication.

## Features

### Core Instagram-like Features
- **User Authentication**: Sign up, login, and profile management with Clerk
- **Posts**: Create, view, like, comment, and share posts with images
- **Feed**: Personalized feed showing posts from followed users
- **Follow System**: Follow/unfollow other users
- **Explore**: Search and discover content
- **Bookmarks**: Save posts for later viewing
- **Notifications**: Real-time notifications for interactions

### Creative Features (Beyond Instagram)
- **AI-generated Alt Text**: Automatic accessibility descriptions for images
- **Collaborative Posts**: Multiple authors can contribute to posts
- **Post Edit History**: Track and view post editing history
- **Quiet Mode**: Customizable notification quiet hours
- **Drafts & Scheduled Posts**: Save drafts and schedule posts for later
- **Advanced Settings**: Granular notification and privacy controls

## Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Convex (real-time database and API)
- **Authentication**: Clerk
- **Navigation**: Expo Router
- **UI**: Custom components with React Native
- **State Management**: Convex React hooks
- **Image Handling**: Expo Image Picker

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- Convex account
- Clerk account

## Setup Instructions

### 1. Clone and Install Dependencies

   ```bash
git clone <your-repo-url>
cd aura
   npm install
   ```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
# Clerk Authentication
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here

# Convex Backend
EXPO_PUBLIC_CONVEX_URL=your_convex_url_here

# Clerk Frontend API URL (for Convex auth)
VITE_CLERK_FRONTEND_API_URL=your_clerk_frontend_api_url_here
```

### 3. Clerk Setup

1. Create a Clerk account at [clerk.com](https://clerk.com)
2. Create a new application
3. Copy your publishable key to the `.env` file
4. Configure OAuth providers (Google, etc.) in Clerk dashboard

### 4. Convex Setup

1. Create a Convex account at [convex.dev](https://convex.dev)
2. Create a new project
3. Run `npx convex dev` to deploy your schema and functions
4. Copy your Convex URL to the `.env` file

### 5. Run the Application

```bash
# Start the development server
npm start

# Run on specific platforms
npm run ios
npm run android
npm run web
```

## Project Structure

```
aura/
├── app/                    # Expo Router app directory
│   ├── (auth)/            # Authentication screens
│   │   ├── login.tsx
│   │   └── sign-up.tsx
│   ├── (tabs)/            # Main app tabs
│   │   ├── index.tsx      # Home feed
│   │   ├── create.tsx     # Create post
│   │   ├── bookmarks.tsx  # Saved posts
│   │   ├── notifications.tsx
│   │   └── profile.tsx    # User profile
│   ├── _layout.tsx        # Root layout
│   └── index.tsx          # Entry point
├── convex/                # Backend functions and schema
│   ├── schema.ts          # Database schema
│   ├── users.ts           # User management
│   ├── posts.ts           # Post management
│   ├── likes.ts           # Like system
│   ├── comments.ts        # Comment system
│   ├── follows.ts         # Follow system
│   ├── notifications.ts   # Notification system
│   ├── bookmarks.ts       # Bookmark system
│   └── settings.ts        # User settings
├── constants/             # App constants
│   └── theme.ts           # Color scheme and theme
├── lib/                   # Utility libraries
│   └── convex.ts          # Convex client setup
└── styles/                # Global styles
    └── auth.styles.ts     # Authentication styles
```

## Key Features Implementation

### Authentication Flow
- Clerk handles user authentication
- Automatic user creation in Convex database
- Protected routes and session management

### Real-time Features
- Live feed updates using Convex subscriptions
- Real-time notifications
- Instant like/comment updates

### Image Handling
- Multiple image selection
- Image compression and optimization
- AI-generated alt text for accessibility

## Security Features

- JWT-based authentication with Clerk
- Input validation and sanitization
- Secure image upload handling
- User permission checks for all operations
- Rate limiting on API endpoints

## Performance Optimizations

- Image lazy loading
- Pagination for feeds and lists
- Optimized database queries with indexes
- Efficient state management with Convex
- Memory management for large lists

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request


## Support

For support and questions, please open an issue in the GitHub repository.

---

##Pictures
<img width="729" height="631" alt="Screenshot 2026-07-04 115842" src="https://github.com/user-attachments/assets/5ebcb6d9-712b-4cfb-a934-27591d4074b7" />
<img width="742" height="630" alt="Screenshot 2026-07-04 115833" src="https://github.com/user-attachments/assets/9d2838da-ed08-4229-9582-20499eca06d6" />
<img width="747" height="619" alt="Screenshot 2026-07-04 115825" src="https://github.com/user-attachments/assets/942dd8ea-1077-4790-88e3-fc8ec4896548" />
<img width="749" height="528" alt="Screenshot 2026-07-04 115812" src="https://github.com/user-attachments/assets/ae733f4e-ddb5-4959-8e0d-05d583c2932b" />
<img width="740" height="631" alt="Screenshot 2026-07-04 115800" src="https://github.com/user-attachments/assets/19afb87c-12fe-449a-b547-0f44f5f4e611" />
<img width="747" height="640" alt="Screenshot 2026-07-04 115850" src="https://github.com/user-attachments/assets/3c8d0274-6fb6-485a-b530-91f34e6af0f5" />


**Note**: This is a production-ready MVP with all core features implemented. The app is fully functional and ready for deployment with proper environment configuration.

