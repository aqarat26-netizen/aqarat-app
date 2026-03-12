# AQARAT — عقارات

## Firebase Config
Already configured in src/App.jsx

## Cloudinary Config  
Cloud: dhdbk57c3 | Preset: aqarat_upload

## Deploy Steps

### 1. GitHub
- Go to github.com → New repository → name: "aqarat-app"
- Upload all these files

### 2. Vercel
- Go to vercel.com → New Project → Import from GitHub
- Framework: Create React App
- Click Deploy ✅

## Firebase Rules (paste in Firebase Console → Firestore → Rules)
```
rules_version = '2';
service cloud.firestore.beta {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid;
    }
    match /posts/{postId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.owner;
    }
  }
}
```
