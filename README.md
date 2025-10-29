# Email Classifier - Full-Stack Application

A modern web application that allows users to log in using Google OAuth, fetch their Gmail emails, and classify them into different categories using OpenAI GPT-4o.

## Features

- 🔐 **Google OAuth Authentication** - Secure login with Google account
- 📧 **Gmail Integration** - Fetch emails directly from Gmail API
- 🤖 **AI-Powered Classification** - Classify emails using OpenAI GPT-4o with LangChain.js
- 💾 **Local Storage** - Store emails and OpenAI API key in browser's localStorage
- 🎨 **Modern UI** - Built with Next.js and Tailwind CSS
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

## Email Categories

The application classifies emails into the following categories:

- **Important** - Personal or work-related emails requiring immediate attention
- **Promotions** - Sales, discounts, and marketing campaigns
- **Social** - Social networks, friends, and family
- **Marketing** - Marketing emails, newsletters, and notifications
- **Spam** - Unwanted or unsolicited emails
- **General** - Emails that don't fit other categories

## Tech Stack

### Frontend
- **Next.js 14+** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **NextAuth.js** - Authentication library for Google OAuth
- **Google Gmail API** - Fetch emails from Gmail
- **LangChain.js** - Framework for LLM applications
- **OpenAI GPT-4o** - AI model for email classification

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18+ and npm
- A Google Cloud Console account
- An OpenAI API account

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ModernGmailApp
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Gmail API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Select "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google`
     - Add production URL when deploying
   - Copy the Client ID and Client Secret
5. Configure OAuth consent screen:
   - Add test users 
   - Add necessary scopes:
     - `.../auth/userinfo.email`
     - `.../auth/userinfo.profile`
     - `.../auth/gmail.readonly`

### 4. Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your credentials:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here
```

To generate `NEXTAUTH_SECRET`, run:
```bash
openssl rand -base64 32
```

### 5. Get OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key (you'll enter this in the application UI)

### 6. Add Test User

Since Google verification is required:
1. In Google Cloud Console, go to OAuth consent screen
2. Under "Test users", add: **user@gmail.com**
3. You can also add your own email for testing

## Running the Application

### Development Mode

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Build

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run typecheck
```

### Linting

```bash
npm run lint
```

## Usage Guide

### 1. Login
- Visit `http://localhost:3000`
- Click "Login with Google"
- Authenticate with your Google account
- Grant permissions for Gmail access

### 2. Enter OpenAI API Key
- After login, you'll be prompted to enter your OpenAI API key
- The key is stored securely in your browser's localStorage
- Click "Continue"

### 3. Fetch Emails
- You'll be redirected to the emails dashboard
- Select the number of emails you want to fetch (5, 10, 15, 25, or 50)
- Click "Fetch Emails" to load your Gmail emails
- Emails are displayed in the left panel

### 4. Classify Emails
- After fetching emails, click the "Classify" button
- The application will use OpenAI GPT-4o to classify each email
- Classifications appear next to each email with color coding:
  - 🟢 Important (Green)
  - 🟠 Marketing (Orange)
  - 🔴 Spam (Red)
  - 🟣 Promotions (Purple)
  - 🔵 Social (Blue)
  - ⚪ General (Gray)

### 5. View Email Details
- Click on any email in the list to view its full content
- The email details appear in the right panel

### 6. Logout
- Click "Login/Logout" button in the header
- Your emails and API key will be cleared from localStorage

## Project Structure

```
ModernGmailApp/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts       # NextAuth configuration
│   │   │   └── emails/
│   │   │       ├── fetch/
│   │   │       │   └── route.ts       # Fetch emails from Gmail
│   │   │       └── classify/
│   │   │           └── route.ts       # Classify emails with OpenAI
│   │   ├── emails/
│   │   │   └── page.tsx               # Email dashboard page
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Login page
│   │   └── globals.css                # Global styles
│   ├── components/
│   │   └── SessionProvider.tsx        # NextAuth session provider
│   └── types/
│       └── next-auth.d.ts             # NextAuth type definitions
├── .env.example                       # Environment variables template
├── .gitignore                         # Git ignore rules
├── next.config.mjs                    # Next.js configuration
├── package.json                       # Project dependencies
├── postcss.config.mjs                 # PostCSS configuration
├── tailwind.config.ts                 # Tailwind CSS configuration
├── tsconfig.json                      # TypeScript configuration
└── README.md                          # This file
```

## API Endpoints

### Authentication
- `GET/POST /api/auth/[...nextauth]` - NextAuth.js authentication endpoints

### Emails
- `GET /api/emails/fetch?count={number}` - Fetch emails from Gmail
  - Query params: `count` (number of emails to fetch)
  - Returns: Array of email objects

- `POST /api/emails/classify` - Classify emails using OpenAI
  - Body: `{ emails: Email[], apiKey: string }`
  - Returns: Array of classifications

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | Yes |
| `NEXTAUTH_URL` | Application URL | Yes |
| `NEXTAUTH_SECRET` | Secret for NextAuth.js | Yes |

## Security Notes

- OpenAI API key is stored in browser's localStorage (client-side only)
- Never commit `.env` file to version control
- Google OAuth tokens are handled securely by NextAuth.js
- API routes validate authentication before processing requests

## Troubleshooting

### "Access blocked: This app's request is invalid"
- Ensure you've added authorized redirect URIs in Google Cloud Console
- Check that the redirect URI matches exactly: `http://localhost:3000/api/auth/callback/google`

### "Error fetching emails"
- Verify Gmail API is enabled in Google Cloud Console
- Check that OAuth scopes include `gmail.readonly`
- Ensure the test user is added in OAuth consent screen

### "Failed to classify emails"
- Verify your OpenAI API key is valid
- Check that you have sufficient credits in your OpenAI account
- Ensure you're using a model that supports GPT-4o

### TypeScript errors
- Run `npm run typecheck` to identify issues
- Ensure all dependencies are installed: `npm install`

## Performance Considerations

- Emails are fetched and stored in localStorage to minimize API calls
- Classification happens in parallel for faster processing
- Email body content is limited to 1000 characters for efficiency

## Future Enhancements

- [ ] Email search and filtering
- [ ] Bulk operations (delete, archive, mark as read)
- [ ] Custom classification categories
- [ ] Email threading
- [ ] Dark mode support
- [ ] Export classifications to CSV

## Contributing

This is an assignment project. If you have suggestions or find bugs, please feel free to open an issue.


