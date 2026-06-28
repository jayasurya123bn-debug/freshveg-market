# FreshVeg Market 🥬🍅

A complete, production-ready website for a premium vegetable market with online selling and billing functionality using Node.js, Express, and Stripe.

## Features
- **Database Backend**: Powered by SQLite for robust order and product management.
- **Admin Control Dashboard**: A dedicated portal (`/admin.html`) to manage inventory and view incoming orders.
- **Flutter Mobile SDK**: Includes a complete Flutter app (`mobile_app/`) with a ready-to-use API Service connecting to the backend.
- **Modern Web UI**: A sleek, dark-mode design with glassmorphism for the web storefront.
- **Shopping Cart & Stripe Checkout**: Real-time cart management system with secure payment processing.

## Local Setup Workflow

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.
- A [Stripe account](https://stripe.com/) to get test API keys.

### 2. Install Dependencies
Open your terminal in the project directory and run:
```bash
npm install
```

### 3. Environment Variables
1. Rename `.env.example` to `.env`.
2. Add your Stripe API Keys (from your Stripe Dashboard -> Developers -> API keys):
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
CLIENT_URL=http://localhost:3000
PORT=3000
```

### 4. Database Setup
The SQLite database (`database.sqlite`) will be automatically created and seeded with default products the first time you start the server!

### 5. Start the Server
Run the following command to start the Express backend:
```bash
npm start
```
(Alternatively, use `npm run dev` if you have `nodemon` installed).

### 6. View the Store and Admin Dashboard
- **Web Store**: Navigate to `http://localhost:3000` to browse products.
- **Admin Dashboard**: Navigate to `http://localhost:3000/admin.html` to manage your products and view live orders.

### 7. Run the Flutter Mobile App
If you have the Flutter SDK installed:
```bash
cd mobile_app
flutter run
```
The mobile app will automatically fetch products from the Node backend and allow you to place orders directly from your phone!

---

## Hosting and Deployment Guide

### Step 1: Initialize Git and push to GitHub
1. Initialize a new Git repository:
   ```bash
   git init
   ```
2. Add all files and commit:
   ```bash
   git add .
   git commit -m "Initial commit: FreshVeg Market"
   ```
3. Create a new repository on [GitHub](https://github.com/new).
4. Link your local repo to GitHub and push:
   ```bash
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

### Step 2: Deploy to Render (Free Tier)
Render is an excellent platform for deploying full-stack Node.js apps.

1. Go to [Render.com](https://render.com/) and sign in with GitHub.
2. Click **New +** and select **Web Service**.
3. Connect the GitHub repository you just created.
4. Configure the Web Service:
   - **Name**: `freshveg-market` (or your preferred name)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add Environment Variables (click "Advanced"):
   - `STRIPE_SECRET_KEY`: Your Stripe secret key
   - `CLIENT_URL`: Your actual render app URL (e.g., `https://freshveg-market.onrender.com`)
6. Click **Create Web Service**. Wait a few minutes, and your site will be live!

*(Alternatively, you can deploy the backend to Render/Heroku and the static `public` folder to Vercel/Netlify, but deploying the whole Express app on Render is the simplest approach for this architecture).*

## AI Generation Workflow
This project was built iteratively using an AI assistant. The workflow involved:
1. **Planning**: A detailed `implementation_plan.md` was created to outline the tech stack (Node+Vanilla CSS+Stripe), UI design constraints, and component structure.
2. **Execution**: The AI created a `task.md` to track progress, set up the base files (`package.json`, `.env.example`), built the backend API, and then coded the frontend with modern aesthetic principles.
3. **Asset Generation**: Product images were generated directly via an AI image generation tool to ensure a premium look without relying on generic placeholders.
4. **Verification**: The code was reviewed for completeness and the AI wrote this README to guide the final human user on deployment.
