# Aura App Deployment Guide

This guide will help you deploy the Aura social media app to production.

## Prerequisites

- Node.js (v18 or higher)
- Expo CLI installed globally (`npm install -g @expo/cli`)
- Convex account
- Clerk account
- EAS CLI for production builds (`npm install -g eas-cli`)

## 1. Environment Setup

### Clerk Configuration

1. Go to [clerk.com](https://clerk.com) and create an account
2. Create a new application
3. Configure OAuth providers (Google, Apple, etc.)
4. Copy your publishable key from the dashboard
5. Set up webhooks for user events if needed

### Convex Configuration

1. Go to [convex.dev](https://convex.dev) and create an account
2. Create a new project
3. Run `npx convex dev` to deploy your schema and functions
4. Copy your Convex URL from the dashboard
5. Set up environment variables in Convex dashboard

### Environment Variables

Create a `.env` file with the following variables:

```env
# Clerk Authentication
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...

# Convex Backend
EXPO_PUBLIC_CONVEX_URL=https://your-project.convex.cloud

# Clerk Frontend API URL (for Convex auth)
VITE_CLERK_FRONTEND_API_URL=https://your-clerk-domain.clerk.accounts.dev
```

## 2. Development Setup

```bash
# Install dependencies
npm install

# Run setup script
npm run setup

# Start development server
npm start
```

## 3. Production Build

### iOS Deployment

1. **Configure app.json for iOS:**
```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.yourcompany.aura",
      "buildNumber": "1.0.0"
    }
  }
}
```

2. **Build for iOS:**
```bash
# Build for App Store
eas build --platform ios --profile production

# Or build locally
expo build:ios
```

3. **Submit to App Store:**
```bash
eas submit --platform ios
```

### Android Deployment

1. **Configure app.json for Android:**
```json
{
  "expo": {
    "android": {
      "package": "com.yourcompany.aura",
      "versionCode": 1
    }
  }
}
```

2. **Build for Android:**
```bash
# Build for Google Play
eas build --platform android --profile production

# Or build locally
expo build:android
```

3. **Submit to Google Play:**
```bash
eas submit --platform android
```

### Web Deployment

1. **Build for web:**
```bash
expo export --platform web
```

2. **Deploy to hosting service:**
   - Vercel: `npx vercel --prod`
   - Netlify: Connect your GitHub repo
   - Firebase Hosting: `firebase deploy`

## 4. Database Setup

### Convex Production

1. **Deploy schema and functions:**
```bash
npx convex deploy --prod
```

2. **Set up indexes for performance:**
   - Users by clerkId
   - Posts by author and createdAt
   - Follows by follower and following
   - Notifications by user and createdAt

3. **Configure backup and monitoring:**
   - Enable Convex backups
   - Set up monitoring alerts
   - Configure rate limiting

## 5. Security Configuration

### Clerk Security

1. **Configure JWT settings:**
   - Set appropriate token expiration
   - Configure refresh token rotation
   - Set up session management

2. **Set up webhooks:**
   - User created/updated events
   - Session events for analytics

3. **Configure CORS:**
   - Add your production domains
   - Restrict API access

### Convex Security

1. **Set up authentication:**
   - Configure Clerk integration
   - Set up user permissions
   - Configure data access rules

2. **Configure rate limiting:**
   - Set up API rate limits
   - Configure per-user limits
   - Set up abuse prevention

## 6. Performance Optimization

### Image Optimization

1. **Configure image resizing:**
   - Set up automatic image compression
   - Configure multiple image sizes
   - Implement lazy loading

2. **CDN Setup:**
   - Configure CloudFront or similar
   - Set up image caching
   - Configure compression

### Database Optimization

1. **Index optimization:**
   - Monitor query performance
   - Add missing indexes
   - Optimize complex queries

2. **Caching strategy:**
   - Implement Redis caching
   - Set up query result caching
   - Configure CDN caching

## 7. Monitoring and Analytics

### Error Tracking

1. **Set up Sentry:**
```bash
npm install @sentry/react-native
```

2. **Configure error reporting:**
   - Set up error boundaries
   - Configure crash reporting
   - Set up performance monitoring

### Analytics

1. **Set up analytics:**
   - Google Analytics
   - Mixpanel
   - Amplitude

2. **Track key metrics:**
   - User engagement
   - Post creation rates
   - Feature usage

## 8. Testing

### Unit Tests

```bash
# Install testing dependencies
npm install --save-dev jest @testing-library/react-native

# Run tests
npm test
```

### E2E Tests

```bash
# Install Detox
npm install --save-dev detox

# Run E2E tests
npm run e2e
```

## 9. CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run lint
      - run: npm test
      - run: npx convex deploy --prod
      - run: eas build --platform all --profile production
```

## 10. Maintenance

### Regular Tasks

1. **Update dependencies:**
```bash
npm update
npx expo install --fix
```

2. **Monitor performance:**
   - Check app performance metrics
   - Monitor database performance
   - Review error logs

3. **Security updates:**
   - Update dependencies regularly
   - Monitor security advisories
   - Apply security patches

### Backup Strategy

1. **Database backups:**
   - Enable Convex automatic backups
   - Set up manual backup schedule
   - Test backup restoration

2. **Code backups:**
   - Use Git for version control
   - Set up remote repositories
   - Configure branch protection

## Troubleshooting

### Common Issues

1. **Build failures:**
   - Check environment variables
   - Verify dependencies
   - Check build logs

2. **Runtime errors:**
   - Check error tracking
   - Review logs
   - Test locally

3. **Performance issues:**
   - Monitor metrics
   - Check database queries
   - Optimize images

## Support

For deployment issues:
- Check Expo documentation
- Review Convex documentation
- Check Clerk documentation
- Open GitHub issues

---

**Note**: This deployment guide covers the essential steps for deploying Aura to production. Adjust the configuration based on your specific requirements and hosting preferences.
