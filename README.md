# Together - Voice Calling App

A modern voice calling application powered by ElevenLabs ConvAI agents, built with React, TypeScript, and Firebase.

## Project info

**URL**: https://together-io.web.app

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/c89c7094-2179-4bbc-a70e-217e96795a54) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd together

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Firebase (Hosting & Cloud Functions)
- ElevenLabs ConvAI

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/c89c7094-2179-4bbc-a70e-217e96795a54) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

## Firebase Setup

This project uses Firebase for backend services including Cloud Functions.

### Initial Setup

1. **Install Firebase CLI** (if not already installed):
   ```sh
   npm install -g firebase-tools
   ```

2. **Login to Firebase**:
   ```sh
   firebase login
   ```

3. **Initialize Firebase in your project**:
   ```sh
   firebase init
   ```
   - Select your project or create a new one
   - Choose Functions and Hosting
   - Use the existing `functions` directory

4. **Set up environment variables**:
   - Copy `env.example` to `.env.local`
   - Fill in your Firebase project configuration values
   - Set up the following environment variables in your Firebase project:
     - `ELEVEN_SECRET` – API key for ElevenLabs ConvAI

### Firebase Cloud Functions

This project includes a `functions` directory with a Cloud Function named `getSignedUrl`.
The function gets a signed URL from ElevenLabs ConvAI for secure WebSocket connections.

Deploy the function with:

```sh
firebase deploy --only functions
```

### Local Development

To run Firebase Functions locally:

```sh
firebase emulators:start
```

This will start the Firebase emulators on localhost:5001 for Functions and localhost:8080 for Firestore.

## Features

- **Voice Calling Interface**: Phone-like UI with contact photo and call buttons
- **Real-time Conversation**: Powered by ElevenLabs ConvAI agents
- **Speech-to-Speech**: Direct audio streaming without intermediate text
- **Responsive Design**: Works on desktop and mobile devices
- **Debug Mode**: Developer tools for testing and monitoring
