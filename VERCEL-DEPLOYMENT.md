# Vercel Deployment Guide - SurveyHub

## Step 1: Create MongoDB Atlas Database (Required)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Click "Build a Database" → Choose **FREE** tier
4. Select your region (choose closest to your location)
5. Click "Create Cluster"
6. Wait for cluster to be created

### Setup Database Access
1. Go to **Database Access** (left sidebar)
2. Click **Add New Database User**
3. Create username and password (save these!)
4. Set role to **Read and write to any database**
5. Click **Add User**

### Configure Network Access
1. Go to **Network Access** (left sidebar)
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (for Vercel)
4. Click **Confirm**

### Get Connection String
1. Go to **Database** → Click **Connect**
2. Choose **Connect your application**
3. Copy the connection string
4. Replace `<password>` with your actual password
5. Save this for Vercel environment variables

---

## Step 2: Prepare Your Project

### Update .env for Vercel
```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/surveyhub?retryWrites=true&w=majority
NODE_ENV=production
JWT_SECRET=your-production-secret-key
```

---

## Step 3: Deploy to Vercel

### Option A: Vercel Dashboard (Easiest)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit for Vercel deployment"
   git branch -M main
   git remote add origin https://github.com/yourusername/surveyhub.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to https://vercel.com
   - Click **Add New Project**
   - Import your GitHub repository
   - Click **Import**

3. **Add Environment Variables**
   - In Vercel dashboard, go to **Settings** → **Environment Variables**
   - Add the following:
     - `MONGODB_URI` (your Atlas connection string)
     - `JWT_SECRET` (a secure random string)
     - `NODE_ENV` = `production`
     - Add payment gateway credentials if needed

4. **Deploy**
   - Click **Deploy**
   - Wait for deployment to complete (~2-3 minutes)

### Option B: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Add environment variables
vercel env add MONGODB_URI
vercel env add JWT_SECRET
vercel env add NODE_ENV

# Deploy to production
vercel --prod
```

---

## Step 4: Post-Deployment

### Update CORS Origins
After deployment, update `server.js` CORS configuration to include your Vercel domain:

```javascript
app.use(cors({
    origin: ['https://your-project.vercel.app', 'http://localhost:5500'],
    credentials: true
}));
```

### Test Your Deployment
1. Visit your Vercel URL
2. Test API: `https://your-project.vercel.app/api/health`
3. Test user registration/login
4. Verify database connection

---

## Troubleshooting

### MongoDB Connection Error
- Ensure Network Access allows all IPs (0.0.0.0/0)
- Verify connection string has correct password
- Check MongoDB Atlas is active

### CORS Error
- Add your Vercel domain to CORS origins in `server.js`
- Redeploy after changes

### Build Errors
```bash
# Check logs
vercel logs

# Redeploy
vercel --prod
```

---

## Important Notes

⚠️ **Never commit `.env` file** - It's already in `.gitignore`

⚠️ **Use MongoDB Atlas** - Local MongoDB won't work on Vercel

⚠️ **Set all environment variables** in Vercel dashboard

⚠️ **CORS Configuration** - Update with your production domain

---

## Useful Commands

```bash
# Local testing
npm run dev

# Deploy preview
vercel

# Deploy to production
vercel --prod

# View logs
vercel logs

# Add environment variable
vercel env add VARIABLE_NAME
```

---

## Support

- Vercel Docs: https://vercel.com/docs
- MongoDB Atlas Docs: https://www.mongodb.com/docs/atlas/
- Mongoose Docs: https://mongoosejs.com/docs/
