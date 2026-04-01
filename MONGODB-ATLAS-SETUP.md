# 🚀 MongoDB Atlas Setup Guide (FREE)

## Step-by-Step Setup (5 Minutes)

### Step 1: Create Free Account
1. **Visit:** https://www.mongodb.com/cloud/atlas/register
2. **Sign up** with Google/GitHub or email
3. **No credit card required!** ✅

### Step 2: Create Free Cluster
1. Click **"Build a Database"**
2. Choose **"M0 FREE"** tier
3. Select **AWS** as cloud provider
4. Choose region closest to you (e.g., **Singapore** or **Tokyo** for Asia)
5. Click **"Create Cluster"**
6. Wait 2-3 minutes for cluster to be ready

### Step 3: Create Database User
1. Click **"Database Access"** in left sidebar
2. Click **"+ ADD NEW DATABASE USER"**
3. Choose **"Password"** authentication
4. Enter:
   - **Username:** `surveyhub_admin`
   - **Password:** (create a strong password - save it!)
5. Click **"Add User"**

### Step 4: Whitelist Your IP
1. Click **"Network Access"** in left sidebar
2. Click **"+ ADD IP ADDRESS"**
3. Click **"ALLOW ACCESS FROM ANYWHERE"** (for testing)
   - IP Address: `0.0.0.0/0`
4. Click **"Confirm"**

### Step 5: Get Connection String
1. Click **"Database"** in left sidebar
2. Click **"Connect"** button on your cluster
3. Choose **"Connect your application"**
4. Copy the connection string, it looks like:
   ```
   mongodb+srv://surveyhub_admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. **Replace `<password>`** with your actual password

### Step 6: Update .env File
1. Open: `C:\Users\ahmed\OneDrive\Desktop\project surveys\.env`
2. Find this line:
   ```env
   MONGODB_URI=mongodb://localhost:27017/surveyhub
   ```
3. **Replace with your Atlas connection string:**
   ```env
   MONGODB_URI=mongodb+srv://surveyhub_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/surveyhub?retryWrites=true&w=majority
   ```
4. **Save the file**

### Step 7: Restart Server
```bash
# Kill existing server
taskkill /F /IM node.exe

# Start fresh
npm start
```

### Step 8: Verify Connection
You should see:
```
✅ MongoDB Connected Successfully
🚀 SurveyHub Server running on port 5000
```

---

## ✅ Test It Works!

### Open in Browser:
```
http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "message": "SurveyHub API is running",
  "timestamp": "2026-04-01T...",
  "data": {
    "users": 0,
    "surveys": 0,
    "withdrawals": 0
  }
}
```

---

## 🎯 Then Open Dashboard:

```
http://localhost:5000/dashboard.html
```

**Press F12 → Console**

You should see:
```
✅ Connected to real backend!
```

---

## 🔧 Troubleshooting

### Error: "Bad password"
**Solution:** Make sure password in connection string matches exactly

### Error: "IP not whitelisted"
**Solution:** 
1. Go to Network Access in Atlas
2. Add `0.0.0.0/0`
3. Wait 2 minutes

### Error: "Cluster not found"
**Solution:** Check cluster name in connection string matches your Atlas dashboard

---

## 📊 What You Get:

✅ **Real Database** - All data saved in cloud
✅ **Real Withdrawals** - API calls to backend
✅ **Real Admin Panel** - See all users & withdrawals
✅ **Free Forever** - M0 tier has 512MB storage
✅ **No Installation** - Everything in cloud

---

## 🎉 Next Steps:

1. ✅ Complete Atlas setup (5 min)
2. ✅ Update `.env` file
3. ✅ Restart server
4. ✅ Test dashboard
5. ✅ Real withdrawals enabled!

---

**Need help?** Share a screenshot of your Atlas dashboard and I'll help configure!

**Last Updated:** April 1, 2026
