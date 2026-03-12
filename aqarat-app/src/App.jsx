import { useState, useEffect, useCallback, useRef } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, orderBy, onSnapshot } from "firebase/firestore";
import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";

// ── Firebase Init ──
const firebaseConfig = {
  apiKey: "AIzaSyDBekDfltta5WlUVMDRVouTcYg7YPtNaoE",
  authDomain: "aqarat-93197.firebaseapp.com",
  projectId: "aqarat-93197",
  storageBucket: "aqarat-93197.firebasestorage.app",
  messagingSenderId: "1044360015245",
  appId: "1:1044360015245:web:b3460f9204a95946a221c4"
};
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const storage = getStorage(firebaseApp);

// ── Cloudinary Config ──
const CLOUDINARY_CLOUD = "dhdbk57c3";
const CLOUDINARY_PRESET = "aqarat_upload";
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/upload`;

// ── Upload file to Cloudinary ──
async function uploadToCloudinary(file, onProgress) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_PRESET);
  formData.append("folder", "aqarat");
  
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", CLOUDINARY_URL);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status === 200) {
        const res = JSON.parse(xhr.responseText);
        resolve({ url: res.secure_url, publicId: res.public_id, type: res.resource_type });
      } else reject(new Error("Upload failed"));
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(formData);
  });
}

const LANGUAGES = {
  ku: {
    dir: "rtl",
    appName: "AQARAT",
    appNameAr: "عقارات",
    tagline: "کرین و فرۆشتنی خانوو و شوقە",
    home: "سەرەکی",
    search: "گەڕان",
    addPost: "زیادکردن",
    profile: "پرۆفایل",
    plans: "پلانەکان",
    login: "چوونەژوورەوە",
    register: "تۆمارکردن",
    emailTaken: "ئەم ئیمەیڵە پێشتر بەکارهاتووە",
    phoneTaken: "ئەم ژمارەی تەلەفۆنە پێشتر بەکارهاتووە",
    email: "ئیمەیل",
    password: "وشەی نهێنی",
    firstName: "ناوی یەکەم",
    lastName: "ناوی کۆتایی",
    fullName: "ناوی تەواو",
    phone: "ژمارەی مۆبایل",
    country: "وڵات",
    gender: "ڕەگەز",
    male: "نێر",
    female: "مێ",
    selectCountry: "وڵات هەڵبژێرە",
    iraq: "عێراق",
    turkey: "تورکیا",
    iran: "ئێران",
    syria: "سووریا",
    jordan: "ئوردن",
    kuwait: "کوەیت",
    uae: "ئیمارات",
    saudiArabia: "سعوودیا",
    other: "وڵاتی تر",
    logout: "دەرچوون",
    myListings: "ئاگاداریەکانم",
    myPostsTab: "پۆستەکانم",
    settings: "ڕێکخستنەکان",
    language: "زمان",
    currency: "دراو",
    propertyType: "جۆری خانوو",
    house: "خانوو",
    apartment: "شوقە",
    villa: "ڤیلا",
    land: "زەوی",
    commercial: "بازرگانی",
    forSale: "بۆ فرۆشتن",
    forRent: "بۆ کرێ",
    condition: "بار",
    conditionNew: "نوێ",
    conditionUsed: "بەکارهاتوو",
    facing: "ڕوو",
    north: "باکوور",
    south: "باشوور",
    east: "خۆرهەڵات",
    west: "خۆرئاوا",
    ownershipType: "جۆری خاوەنداریەتی",
    companyContract: "عقدی کۆمپانیا",
    tapu: "طاپۆ",
    form: "فۆرم",
    streetType: "جۆری جادەی کۆڵان",
    price: "نرخ",
    area: "ڕووبەر",
    bedrooms: "ژووری نووستن",
    bathrooms: "حەمام",
    governorate: "پارێزگا",
    city: "شار",
    neighborhood: "گەرەک",
    allGovernorates: "هەموو پارێزگاکان",
    allCities: "هەموو شارەکان",
    allNeighborhoods: "هەموو گەرەکەکان",
    notListed: "تێدا نییە",
    writeNeighborhood: "ناوی گەرەکەکە بنووسە",
    location: "شوێن",
    description: "وەسف",
    buildingDetails: "وردەکاری بینا (ئیختیاری)",
    buildingName: "ناوی عیمارە / خانوو",
    floor: "نهۆم",
    apartmentNumber: "ژمارەی شوقە",
    contactPhone: "ژمارەی پەیوەندی",
    phoneLockedNote: "ژمارەی تەلەفۆن لە ئەکاونتەکەتەوە بەکاردێت و ناگۆڕدرێت",
    optional: "ئیختیاری",
    uploadPhotos: "وێنە دابنێ",
    uploadVideo: "ڤیدیۆ دابنێ",
    videoUploaded: "ڤیدیۆ ئەپلۆدکرا",
    addVideo: "ڤیدیۆ زیاد بکە",
    videoOnly: "تەنها بۆ عقارات",
    removeVideo: "ڤیدیۆ بسڕەوە",
    videoFormat: "MP4, MOV",
    videoLimit: "ڤیدیۆ",
    videoPlanStandard: "٢ ڤیدیۆ — پلانی ستاندارد",
    videoPlanPro: "١ ڤیدیۆ — پلانی پرۆ",
    videoPlanAgencyPro: "٤ ڤیدیۆ — پلانی پێشکەوتووی عقارات",
    videoPlanCompany: "٥ ڤیدیۆ — پلانی کۆمپانیا",
    videoLimitReached: "گەیشتیت بە سنووری ڤیدیۆ لەم پلانەدا",
    upgradeForMore: "پلان بگۆڕە بۆ ڤیدیۆی زیاتر",
    minPhotos: "کەمترین ٦ وێنە پێویستە",
    photosCount: "وێنە",
    removePhoto: "سڕینەوە",
    addMorePhotos: "وێنەی زیاتر",
    publish: "بڵاوکردنەوە",
    title: "ناونیشان",
    selectPostPlan: "پلان هەڵبژێرە بۆ ئەم پۆستە",
    fillAllFields: "تکایە هەموو بەشە پێویستەکان پڕ بکەرەوە",
    freePlanLabel: "فری — بەبێ پارەدان",
    boostPlanLabel: "بووست — پۆستەکەت بەرز بکەرەوە",
    changePlan: "گۆڕینی پلان",
    planSelected: "پلانی هەڵبژێردراو",
    freePlan: "پلانی فری",
    boostPlan: "پلانی بووست",
    proPlan: "پلانی پرۆ",
    proPlanDesc: "هەتا ١٠ پۆست + ٢ بووست بۆ ٣ ڕۆژ",
    proPlanLabel: "پێشکەوتوو — هەتا ١٠ پۆست لە مانگێکدا",
    proPlanPrice: "٢٠,٠٠٠ دینار / مانگ",
    proPlanFeature1: "هەتا ١٠ پۆست",
    proPlanFeature2: "٢ بووست بۆ ٣ ڕۆژ",
    proPlanFeature3: "ماوە: ٣٠ ڕۆژ",
    proPlanExpired: "پلانی پرۆ بەسەرچووە، تکایە پلانێکی تازە هەڵبژێرە",
    proBoostsRemaining: "بووستی ماوە",
    freePlanDesc: "٢ پۆست — ٢٠ ڕۆژ",
    freePlanFeatures: "تەنها زانیاری و وێنە",
    boost3Days: "٣ ڕۆژ",
    boost15Days: "٧ ڕۆژ",
    boost20Days: "٢٠ ڕۆژ",
    boost1Month: "١ مانگ",
    postsRemaining: "پۆستی ماوە",
    postExpiry: "ماوەی بەسەرچوون",
    daysRemaining: "ڕۆژ ماوە",
    expired: "بەسەرچووە",
    active: "چالاک",
    hidden: "شاردراوە",
    renewPost: "تازەکردنەوە",
    renewRequiresBoost: "بۆ تازەکردنەوەی پۆست پلانی بووست پێویستە",
    renewPostTitle: "تازەکردنەوەی پۆست",
    renewPostDesc: "پلانێک هەڵبژێرە بۆ تازەکردنەوەی ئەم پۆستە",
    renewAsFree: "تازەکردنەوە بە فری (٢١ ڕۆژ)",
    renewAsBoost: "تازەکردنەوە بە بووست",
    freeRenewNote: "تەنها ١ پۆستی فری ڕێگەپێدراوە، ئەگەر پۆستی فری چالاکت هەبێت پێویستە یەکەم بسڕیتەوە",
    deletePost: "سڕینەوەی پۆست",
    deletePostConfirm: "دڵنیایت لە سڕینەوەی ئەم پۆستە؟",
    freePostNote: "پۆستی فری تەنها بۆ ٢٠ ڕۆژ چالاکە",
    mustDeleteFirst: "پێویستە پۆستی فری سڕیتەوە بۆ دانانی پۆستی تازە",
    verified: "ڤێریفای کراوە",
    notVerified: "ڤێریفای نەکراوە",
    verifyAccount: "ڤێریفای بکە",
    verifyDesc: "بۆ دانانی خانوو پێویستە ئەکاونتەکەت ڤێریفای بکەیت",
    uploadID: "ناسنامە دابنێ",
    verifying: "چاوەڕوان بە...",
    verificationSent: "داواکاری ڤێریفای نێردرا",
    sqm: "م²",
    dinar: "دینار",
    dollar: "دۆلار",
    featured: "تایبەت",
    newest: "نوێترین",
    allTypes: "هەموو",
    allLocations: "هەموو شوێنەکان",
    erbil: "هەولێر",
    sulaymaniyah: "سلێمانی",
    duhok: "دهۆک",
    kirkuk: "کەرکووک",
    baghdad: "بەغداد",
    basra: "بەسرە",
    filter: "فلتەر",
    sortBy: "ڕیزکردن بەپێی",
    results: "ئەنجام",
    noResults: "هیچ ئەنجامێک نەدۆزرایەوە",
    contactSeller: "پەیوەندی بکە",
    call: "پەیوەندی",
    share: "شەیر بکە",
    shareOn: "شەیر بکە لە",
    notifications: "ئاگاداریەکان",
    noNotifications: "هیچ ئاگاداریەک نییە",
    notifPlanExpiring: "پلانەکەت نزیکە بەسەربچێت",
    notifPostExpired: "پۆستەکەت بەسەرچوو",
    notifApproved: "ئەکاونتەکەت ئەپرووڤکرا",
    notifNewMessage: "نامەیەکی نوێت هەیە",
    notifWelcome: "بەخێربێیت بۆ عقارات!",
    minutesAgo: "خولەک لەمەوبەر",
    hoursAgo: "کاتژمێر لەمەوبەر",
    daysAgoLabel: "ڕۆژ لەمەوبەر",
    report: "ڕاپۆرت",
    reportPost: "ڕاپۆرتکردنی پۆست",
    reportReason: "هۆکاری ڕاپۆرت",
    reportFake: "زانیاری ساختە",
    reportWrongPrice: "نرخی هەڵە",
    reportDuplicate: "دووبارە",
    reportScam: "فێڵ",
    reportOther: "هۆکاری تر",
    reportDetails: "وردەکاری زیاتر (ئیختیاری)",
    submitReport: "ناردنی ڕاپۆرت",
    reportSuccess: "ڕاپۆرت نێردرا، سوپاس!",
    compare: "بەراوردکردن",
    compareProperties: "بەراوردکردنی مولکەکان",
    addToCompare: "زیادکردن بۆ بەراورد",
    removeFromCompare: "لابردن لە بەراورد",
    compareNow: "بەراورد بکە",
    compareEmpty: "مولک هەڵبژێرە بۆ بەراوردکردن",
    compareMax: "زۆرترین ٣ مولک بەراورد دەکرێت",
    sellerProfile: "پرۆفایلی فرۆشیار",
    allListings: "هەموو پۆستەکان",
    rating: "هەڵسەنگاندن",
    writeReview: "هەڵسەنگاندن بنووسە",
    submitReview: "ناردنی هەڵسەنگاندن",
    reviewPlaceholder: "بۆچوونت دەربارەی ئەم فرۆشیارە بنووسە...",
    memberSince: "ئەندام لە",
    totalPosts: "کۆی پۆست",
    advancedSearch: "گەڕانی پێشکەوتوو",
    filters: "فلتەرەکان",
    priceRange: "بواری نرخ",
    priceFrom: "لە",
    priceTo: "بۆ",
    areaRange: "بواری ڕووبەر",
    areaFrom: "لە (م²)",
    areaTo: "بۆ (م²)",
    bedroomsFilter: "ژووری نووستن",
    bathroomsFilter: "حەمام",
    anyCount: "هەمووی",
    applyFilters: "فلتەرەکان جێبەجێ بکە",
    resetFilters: "پاککردنەوەی فلتەر",
    activeFilters: "فلتەری چالاک",
    monthlyPlan: "مانگانە",
    freeTrial: "فری ترەیل",
    freeTrialDesc: "١ مانگ بەخۆڕایی تاقیبکەرەوە",
    freeTrialOnce: "تەنها یەک جار",
    freeTrialActive: "فری ترەیل چالاکە",
    freeTrialExpired: "فری ترەیل بەسەرچوو",
    startFreeTrial: "فری ترەیل دەست پێ بکە",
    freeTrialUsed: "فری ترەیلت بەکارهێناوە",
    sold: "فرۆشراوە",
    stillAvailable: "بەردەوامبە",
    soldTag: "فرۆشراوە ✓",
    soldHidden: "ئەم پۆستە ئیتر نابینرێت چونکە فرۆشراوە",
    markAsSold: "فرۆشراوە؟",
    projectCount: "پرۆژە",
    manageProjects: "دەستکاری پرۆژەکان",
    noProjects: "هیچ پرۆژەیەک نییە",
    editProject: "دەستکاری",
    deleteProject: "سڕینەوە",
    message: "نامە",
    share: "هاوبەشکردن",
    save: "پاشەکەوتکردن",
    saved: "پاشەکەوت کرا",
    details: "وردەکاری",
    selectPlan: "پلان هەڵبژێرە",
    locationMap: "شوێن لەسەر نەخشە",
    tapToSetLocation: "کلیک بکە بۆ دیاریکردنی شوێن",
    locationSet: "شوێن دیاریکرا",
    changeLocation: "شوێن بگۆڕە",
    currentPlan: "پلانی ئێستا",
    upgrade: "نوێکردنەوە",
    payNow: "پارەدان",
    amenities: "تایبەتمەندیەکان",
    parking: "پارکینگ",
    garden: "باخچە",
    elevator: "ئاسانسێر",
    security: "پاسەوانی",
    pool: "مەلەوانگە",
    centralAC: "کولەری ناوەندی",
    furnished: "کەلوپەل",
    balcony: "بەلکۆنە",
    welcome: "بەخێربێیت لە AQARAT",
    welcomeDesc: "باشترین شوێن بۆ کرین و فرۆشتنی خانوو و شوقە",
    searchPlaceholder: "گەڕان بکە...",
    popular: "باوترین",
    recentListings: "نوێترین ئاگاداریەکان",
    viewAll: "هەمووی",
    loginRequired: "پێویستە بچیتە ژوورەوە",
    verificationRequired: "ڤێریفای پێویستە",
    postLimitReached: "سنووری پۆست تەواو بووە",
    boostRequired: "پلانی بووست پێویستە",
    success: "سەرکەوتوو بوو",
    error: "هەڵە",
    cancel: "پاشگەزبوونەوە",
    confirm: "دڵنیابوونەوە",
    IQD: "د.ع",
    USD: "$",
    // Business accounts
    accountType: "جۆری ئەکاونت",
    personalAccount: "ئەکاونتی کەسی",
    businessAccount: "ئەکاونتی بزنس",
    agencyAccount: "عقارات",
    companyAccount: "کۆمپانیا",
    agencyName: "ناوی ئاجێنسی",
    companyName: "ناوی کۆمپانیا",
    street: "جادە",
    agencyLicense: "ئیجازەی عقارات",
    companyLicense: "ئیجازەی کۆمپانیا",
    uploadLicense: "ئیجازە ئەپلۆد بکە",
    uploadLogo: "لۆگۆ ئەپلۆد بکە",
    website: "وێبسایت (ئیختیاری)",
    companyDesc: "وەسفی کۆمپانیا (ئیختیاری)",
    establishedYear: "ساڵی دامەزراندن",
    numEmployees: "ژمارەی کارمەند",
    instagram: "ئینستاگرام",
    facebook: "فەیسبووک",
    tiktok: "تیکتۆک",
    youtube: "یوتیوب",
    socialMedia: "تۆرە کۆمەڵایەتیەکان",
    companyInfo: "زانیاریەکان",
    pendingApproval: "چاوەڕوانی ئەپرووڤی ئەدمین",
    pendingApprovalDesc: "ئەکاونتەکەت ناردرا بۆ پشکنین. ئەدمین ئەپرووڤی دەکات.",
    agencyStandardPlan: "پلانی ستاندارد",
    agencyProPlan: "پلانی پرۆ",
    agencyStdPosts: "١٥ پۆست",
    agencyStdBoost: "پۆستی بێسنوور",
    agencyProPosts: "پۆستی بێسنوور",
    agencyProBoost: "٧ بووست بۆ ٣ ڕۆژ",
    companyPlan: "پلانی کۆمپانیا",
    companyPlanDesc: "بێسنوور",
    companyPlanPrice: "٢٠٠,٠٠٠",
    projectName: "ناوی پرۆژە",
    projectAddress: "ناونیشانی پرۆژە",
    projectServices: "خزمەتگوزاریەکان",
    projectMeasurements: "پێوانەکان بە وردی",
    totalBuildings: "سەرجەم ژمارەی عیمارە و خانوو",
    projectPhotos: "وێنەی پرۆژە",
    startingPrice: "نرخ دەست پێدەکات لە",
    addProject: "پرۆژەی تازە",
    projects: "پرۆژەکان",
    servicesList: "باخچە، دایەنگە، مەلەوانگە، نەخۆشخانە، مزگەوت، هۆڵی لەش جوانی، کافتریا",
    monthly: "مانگانە",
    businessPlanExpired: "پلانی بزنسەکەت بەسەرچووە",
    businessPlanExpiredDesc: "هەموو پۆستەکانت شاردراون. پلانەکەت تازە بکەرەوە بۆ ئەوەی دووبارە دیاربن.",
    renewBusinessPlan: "تازەکردنەوەی پلان",
    allPostsHidden: "هەموو پۆستەکان شاردراون",
    agencies: "عقارات",
    companies: "کۆمپانیاکان",
    companiesAndAgencies: "عقارات",
    viewProfile: "پرۆفایل ببینە",
    postsCount: "پۆست",
    projectsCount: "پرۆژە",
    newProjects: "پرۆژە نوێ",
    topListings: "پارێزگاکان",
    priceFilter: "فلتەری نرخ",
    under100m: "~ ١٠٠ ملیۆن",
    to300m: "٣٠٠ ملیۆن",
    to600m: "٦٠٠ ملیۆن",
    above600m: "+٦٠٠ ملیۆن",
    allPrices: "هەموو",
    seeAll: "هەمووی",
    paymentMethod: "شێوازی پارەدان",
    selectPaymentMethod: "شێوازی پارەدان هەڵبژێرە",
    fastPay: "فاست پەی",
    zainCash: "زین کاش",
    qiCard: "کی کارد",
    cashOnDelivery: "پارەدانی ڕاستەوخۆ",
    cashOnDeliveryDesc: "سەردانی ئۆفیسی عقارات",
    confirmPayment: "پشتڕاستکردنەوەی پارەدان",
    paymentSuccess: "پارەدان سەرکەوتوو بوو!",
    processing: "چاوەڕوانی پەسەندکردن...",
    planName: "ناوی پلان",
    planAmount: "بڕی پارە",
    uploadReceipt: "ئەپلۆدی سکرینی پارەدان",
    uploadReceiptWarning: "گرنگ: تکایە سکرینی پارەدانەکە ئەپلۆد بکە",
    receiptUploaded: "سکرین ئەپلۆدکرا",
    chooseFile: "فایل هەڵبژێرە",
    receiptRequired: "ئەپلۆدی سکرین پێویستە",
  },
  ar: {
    dir: "rtl",
    appName: "AQARAT",
    appNameAr: "عقارات",
    tagline: "بيع وشراء العقارات",
    home: "الرئيسية",
    search: "بحث",
    addPost: "إضافة",
    profile: "الملف الشخصي",
    plans: "الخطط",
    login: "تسجيل الدخول",
    register: "تسجيل",
    emailTaken: "هذا البريد مستخدم مسبقاً",
    phoneTaken: "رقم الهاتف مستخدم مسبقاً",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    firstName: "الاسم الأول",
    lastName: "اسم العائلة",
    fullName: "الاسم الكامل",
    phone: "رقم الهاتف",
    country: "البلد",
    gender: "الجنس",
    male: "ذكر",
    female: "أنثى",
    selectCountry: "اختر البلد",
    iraq: "العراق",
    turkey: "تركيا",
    iran: "إيران",
    syria: "سوريا",
    jordan: "الأردن",
    kuwait: "الكويت",
    uae: "الإمارات",
    saudiArabia: "السعودية",
    other: "بلد آخر",
    logout: "تسجيل الخروج",
    myListings: "إعلاناتي",
    myPostsTab: "إعلاناتي",
    settings: "الإعدادات",
    language: "اللغة",
    currency: "العملة",
    propertyType: "نوع العقار",
    house: "منزل",
    apartment: "شقة",
    villa: "فيلا",
    land: "أرض",
    commercial: "تجاري",
    forSale: "للبيع",
    forRent: "للإيجار",
    condition: "الحالة",
    conditionNew: "جديد",
    conditionUsed: "مستعمل",
    facing: "الواجهة",
    north: "شمال",
    south: "جنوب",
    east: "شرق",
    west: "غرب",
    ownershipType: "نوع الملكية",
    companyContract: "عقد شركة",
    tapu: "طابو",
    form: "فورم",
    streetType: "نوع الشارع",
    price: "السعر",
    area: "المساحة",
    bedrooms: "غرف النوم",
    bathrooms: "الحمامات",
    governorate: "المحافظة",
    city: "المدينة",
    neighborhood: "الحي",
    allGovernorates: "جميع المحافظات",
    allCities: "جميع المدن",
    allNeighborhoods: "جميع الأحياء",
    notListed: "غير مدرج",
    writeNeighborhood: "اكتب اسم الحي",
    location: "الموقع",
    description: "الوصف",
    buildingDetails: "تفاصيل المبنى (اختياري)",
    buildingName: "اسم العمارة / المنزل",
    floor: "الطابق",
    apartmentNumber: "رقم الشقة",
    contactPhone: "رقم التواصل",
    phoneLockedNote: "يتم استخدام رقم هاتفك من حسابك ولا يمكن تغييره",
    optional: "اختياري",
    uploadPhotos: "رفع الصور",
    uploadVideo: "رفع فيديو",
    videoUploaded: "تم رفع الفيديو",
    addVideo: "إضافة فيديو",
    videoOnly: "فقط للوكالات والشركات",
    removeVideo: "حذف الفيديو",
    videoFormat: "MP4, MOV",
    videoLimit: "فيديو",
    videoPlanStandard: "٢ فيديو — خطة ستاندارد",
    videoPlanPro: "١ فيديو — خطة برو",
    videoPlanAgencyPro: "٥ فيديو — خطة برو وكالة",
    videoPlanCompany: "٥ فيديو — خطة شركة",
    videoLimitReached: "وصلت للحد الأقصى من الفيديو في هذه الخطة",
    upgradeForMore: "قم بترقية الخطة لمزيد من الفيديو",
    minPhotos: "مطلوب ٦ صور على الأقل",
    photosCount: "صورة",
    removePhoto: "حذف",
    addMorePhotos: "صور إضافية",
    publish: "نشر",
    title: "العنوان",
    selectPostPlan: "اختر خطة لهذا المنشور",
    fillAllFields: "يرجى ملء جميع الحقول المطلوبة",
    freePlanLabel: "مجاني — بدون دفع",
    boostPlanLabel: "بوست — ارفع منشورك",
    changePlan: "تغيير الخطة",
    planSelected: "الخطة المختارة",
    freePlan: "الخطة المجانية",
    boostPlan: "خطة البوست",
    proPlan: "خطة البرو",
    proPlanDesc: "حتى ١٠ منشورات + ٢ بوست لمدة ٣ أيام",
    proPlanLabel: "متقدم — حتى ١٠ منشورات في الشهر",
    proPlanPrice: "٢٠,٠٠٠ دينار / شهر",
    proPlanFeature1: "حتى ١٠ منشورات",
    proPlanFeature2: "٢ بوست لمدة ٣ أيام",
    proPlanFeature3: "المدة: ٣٠ يوم",
    proPlanExpired: "خطة البرو انتهت، يرجى اختيار خطة جديدة",
    proBoostsRemaining: "بوست متبقي",
    freePlanDesc: "٢ منشور — ٢٠ يوم",
    freePlanFeatures: "معلومات وصور فقط",
    boost3Days: "٣ أيام",
    boost15Days: "٧ أيام",
    boost20Days: "٢٠ يوم",
    boost1Month: "شهر واحد",
    postsRemaining: "المنشورات المتبقية",
    postExpiry: "تاريخ الانتهاء",
    daysRemaining: "يوم متبقي",
    expired: "منتهي",
    active: "نشط",
    hidden: "مخفي",
    renewPost: "تجديد",
    renewRequiresBoost: "لتجديد المنشور يجب اختيار خطة البوست",
    renewPostTitle: "تجديد المنشور",
    renewPostDesc: "اختر خطة لتجديد هذا المنشور",
    renewAsFree: "تجديد مجاني (٢١ يوم)",
    renewAsBoost: "تجديد بالبوست",
    freeRenewNote: "يُسمح بمنشور مجاني واحد فقط، إذا كان لديك منشور مجاني نشط يجب حذفه أولاً",
    deletePost: "حذف المنشور",
    deletePostConfirm: "هل أنت متأكد من حذف هذا المنشور؟",
    freePostNote: "المنشور المجاني نشط لمدة ٢٠ يوم فقط",
    mustDeleteFirst: "يجب حذف المنشور المجاني لنشر منشور جديد",
    verified: "موثق",
    notVerified: "غير موثق",
    verifyAccount: "توثيق الحساب",
    verifyDesc: "يجب توثيق حسابك لنشر العقارات",
    uploadID: "رفع الهوية",
    verifying: "جاري التحقق...",
    verificationSent: "تم إرسال طلب التوثيق",
    sqm: "م²",
    dinar: "دينار",
    dollar: "دولار",
    featured: "مميز",
    newest: "الأحدث",
    allTypes: "الكل",
    allLocations: "جميع المواقع",
    erbil: "أربيل",
    sulaymaniyah: "السليمانية",
    duhok: "دهوك",
    kirkuk: "كركوك",
    baghdad: "بغداد",
    basra: "البصرة",
    filter: "تصفية",
    sortBy: "ترتيب حسب",
    results: "نتائج",
    noResults: "لا توجد نتائج",
    contactSeller: "اتصل بالبائع",
    call: "اتصال",
    share: "مشاركة",
    shareOn: "مشاركة على",
    notifications: "الإشعارات",
    noNotifications: "لا توجد إشعارات",
    notifPlanExpiring: "خطتك على وشك الانتهاء",
    notifPostExpired: "انتهى إعلانك",
    notifApproved: "تمت الموافقة على حسابك",
    notifNewMessage: "لديك رسالة جديدة",
    notifWelcome: "مرحباً بك في عقارات!",
    minutesAgo: "دقائق مضت",
    hoursAgo: "ساعات مضت",
    daysAgoLabel: "أيام مضت",
    report: "إبلاغ",
    reportPost: "الإبلاغ عن الإعلان",
    reportReason: "سبب الإبلاغ",
    reportFake: "معلومات مزيفة",
    reportWrongPrice: "سعر خاطئ",
    reportDuplicate: "مكرر",
    reportScam: "احتيال",
    reportOther: "سبب آخر",
    reportDetails: "تفاصيل إضافية (اختياري)",
    submitReport: "إرسال الإبلاغ",
    reportSuccess: "تم الإبلاغ، شكراً!",
    compare: "مقارنة",
    compareProperties: "مقارنة العقارات",
    addToCompare: "أضف للمقارنة",
    removeFromCompare: "إزالة من المقارنة",
    compareNow: "قارن الآن",
    compareEmpty: "اختر عقارات للمقارنة",
    compareMax: "يمكن مقارنة ٣ عقارات كحد أقصى",
    sellerProfile: "ملف البائع",
    allListings: "جميع الإعلانات",
    rating: "التقييم",
    writeReview: "اكتب تقييم",
    submitReview: "إرسال التقييم",
    reviewPlaceholder: "اكتب رأيك عن هذا البائع...",
    memberSince: "عضو منذ",
    totalPosts: "مجموع الإعلانات",
    advancedSearch: "بحث متقدم",
    filters: "الفلاتر",
    priceRange: "نطاق السعر",
    priceFrom: "من",
    priceTo: "إلى",
    areaRange: "نطاق المساحة",
    areaFrom: "من (م²)",
    areaTo: "إلى (م²)",
    bedroomsFilter: "غرف النوم",
    bathroomsFilter: "الحمامات",
    anyCount: "الكل",
    applyFilters: "تطبيق الفلاتر",
    resetFilters: "مسح الفلاتر",
    activeFilters: "فلاتر نشطة",
    monthlyPlan: "شهرياً",
    freeTrial: "تجربة مجانية",
    freeTrialDesc: "شهر واحد مجاني للتجربة",
    freeTrialOnce: "مرة واحدة فقط",
    freeTrialActive: "التجربة المجانية نشطة",
    freeTrialExpired: "انتهت التجربة المجانية",
    startFreeTrial: "ابدأ التجربة المجانية",
    freeTrialUsed: "تم استخدام التجربة المجانية",
    sold: "تم البيع",
    stillAvailable: "لا يزال متاحاً",
    soldTag: "تم البيع ✓",
    soldHidden: "هذا الإعلان لم يعد مرئياً لأنه تم بيعه",
    markAsSold: "تم البيع؟",
    projectCount: "مشروع",
    manageProjects: "إدارة المشاريع",
    noProjects: "لا توجد مشاريع",
    editProject: "تعديل",
    deleteProject: "حذف",
    message: "رسالة",
    share: "مشاركة",
    save: "حفظ",
    saved: "تم الحفظ",
    details: "التفاصيل",
    selectPlan: "اختر خطة",
    locationMap: "الموقع على الخريطة",
    tapToSetLocation: "انقر لتحديد الموقع",
    locationSet: "تم تحديد الموقع",
    changeLocation: "تغيير الموقع",
    currentPlan: "الخطة الحالية",
    upgrade: "ترقية",
    payNow: "ادفع الآن",
    amenities: "المرافق",
    parking: "موقف سيارات",
    garden: "حديقة",
    elevator: "مصعد",
    security: "حراسة",
    pool: "مسبح",
    centralAC: "تكييف مركزي",
    furnished: "مفروش",
    balcony: "شرفة",
    welcome: "مرحباً في AQARAT",
    welcomeDesc: "أفضل مكان لبيع وشراء العقارات",
    searchPlaceholder: "ابحث هنا...",
    popular: "الأكثر شيوعاً",
    recentListings: "أحدث الإعلانات",
    viewAll: "عرض الكل",
    loginRequired: "يجب تسجيل الدخول",
    verificationRequired: "التوثيق مطلوب",
    postLimitReached: "تم الوصول لحد المنشورات",
    boostRequired: "خطة البوست مطلوبة",
    success: "تم بنجاح",
    error: "خطأ",
    cancel: "إلغاء",
    confirm: "تأكيد",
    IQD: "د.ع",
    USD: "$",
    accountType: "نوع الحساب",
    personalAccount: "حساب شخصي",
    businessAccount: "حساب تجاري",
    agencyAccount: "وكالة",
    companyAccount: "شركة",
    agencyName: "اسم الوكالة",
    companyName: "اسم الشركة",
    street: "شارع",
    agencyLicense: "ترخيص الوكالة",
    companyLicense: "ترخيص الشركة",
    uploadLicense: "رفع الترخيص",
    uploadLogo: "رفع الشعار",
    website: "الموقع الإلكتروني (اختياري)",
    pendingApproval: "بانتظار موافقة الإدارة",
    pendingApprovalDesc: "تم إرسال حسابك للمراجعة. سيتم الموافقة عليه قريباً.",
    agencyStandardPlan: "الخطة القياسية",
    agencyProPlan: "خطة البرو",
    agencyStdPosts: "١٥ منشور",
    agencyStdBoost: "٢ بوست لمدة ٧ أيام",
    agencyProPosts: "منشورات غير محدودة",
    agencyProBoost: "٧ بوست لمدة ٣ أيام",
    companyPlan: "خطة الشركة",
    companyPlanDesc: "غير محدود",
    companyPlanPrice: "٢٠٠,٠٠٠",
    projectName: "اسم المشروع",
    projectAddress: "عنوان المشروع",
    projectServices: "الخدمات",
    projectMeasurements: "القياسات بالتفصيل",
    totalBuildings: "إجمالي عدد المباني والوحدات",
    projectPhotos: "صور المشروع",
    startingPrice: "السعر يبدأ من",
    addProject: "مشروع جديد",
    projects: "المشاريع",
    servicesList: "حديقة، صالة رياضية، مسبح، مستشفى، مسجد، صالون، كافتيريا",
    monthly: "شهرياً",
    businessPlanExpired: "خطة عملك انتهت",
    businessPlanExpiredDesc: "جميع منشوراتك مخفية. جدد خطتك لإظهارها مرة أخرى.",
    renewBusinessPlan: "تجديد الخطة",
    allPostsHidden: "جميع المنشورات مخفية",
    agencies: "الوكالات",
    companies: "الشركات",
    companiesAndAgencies: "الشركات والوكالات",
    viewProfile: "عرض الملف",
    postsCount: "منشور",
    projectsCount: "مشروع",
    newProjects: "مشاريع جديدة",
    topListings: "المحافظات",
    priceFilter: "فلتر السعر",
    under100m: "~ ١٠٠ مليون",
    to300m: "٣٠٠ مليون",
    to600m: "٦٠٠ مليون",
    above600m: "+٦٠٠ مليون",
    allPrices: "الكل",
    seeAll: "المزيد",
    paymentMethod: "طريقة الدفع",
    selectPaymentMethod: "اختر طريقة الدفع",
    fastPay: "فاست باي",
    zainCash: "زين كاش",
    qiCard: "كي كارد",
    cashOnDelivery: "الدفع المباشر",
    cashOnDeliveryDesc: "زيارة مكتب عقارات",
    confirmPayment: "تأكيد الدفع",
    paymentSuccess: "تم الدفع بنجاح!",
    processing: "انتظار الموافقة...",
    planName: "اسم الخطة",
    planAmount: "المبلغ",
    uploadReceipt: "رفع لقطة الدفع",
    uploadReceiptWarning: "مهم: يرجى رفع لقطة شاشة الدفع",
    receiptUploaded: "تم رفع اللقطة",
    chooseFile: "اختر ملف",
    receiptRequired: "رفع اللقطة مطلوب",
  },
  en: {
    dir: "ltr",
    appName: "AQARAT",
    appNameAr: "عقارات",
    tagline: "Buy & Sell Properties",
    home: "Home",
    search: "Search",
    addPost: "Post",
    profile: "Profile",
    plans: "Plans",
    login: "Login",
    register: "Register",
    emailTaken: "This email is already in use",
    phoneTaken: "This phone number is already in use",
    email: "Email",
    password: "Password",
    firstName: "First Name",
    lastName: "Last Name",
    fullName: "Full Name",
    phone: "Phone Number",
    country: "Country",
    gender: "Gender",
    male: "Male",
    female: "Female",
    selectCountry: "Select Country",
    iraq: "Iraq",
    turkey: "Turkey",
    iran: "Iran",
    syria: "Syria",
    jordan: "Jordan",
    kuwait: "Kuwait",
    uae: "UAE",
    saudiArabia: "Saudi Arabia",
    other: "Other",
    logout: "Logout",
    myListings: "My Listings",
    myPostsTab: "My Posts",
    settings: "Settings",
    language: "Language",
    currency: "Currency",
    propertyType: "Property Type",
    house: "House",
    apartment: "Apartment",
    villa: "Villa",
    land: "Land",
    commercial: "Commercial",
    forSale: "For Sale",
    forRent: "For Rent",
    condition: "Condition",
    conditionNew: "New",
    conditionUsed: "Used",
    facing: "Facing",
    north: "North",
    south: "South",
    east: "East",
    west: "West",
    ownershipType: "Ownership Type",
    companyContract: "Company Contract",
    tapu: "Tapu",
    form: "Form",
    streetType: "Street Type",
    price: "Price",
    area: "Area",
    bedrooms: "Bedrooms",
    bathrooms: "Bathrooms",
    governorate: "Governorate",
    city: "City",
    neighborhood: "Neighborhood",
    allGovernorates: "All Governorates",
    allCities: "All Cities",
    allNeighborhoods: "All Neighborhoods",
    notListed: "Not Listed",
    writeNeighborhood: "Write neighborhood name",
    location: "Location",
    description: "Description",
    buildingDetails: "Building Details (Optional)",
    buildingName: "Building / House Name",
    floor: "Floor",
    apartmentNumber: "Apartment Number",
    contactPhone: "Contact Phone",
    phoneLockedNote: "Your phone number from your account is used and cannot be changed",
    optional: "Optional",
    uploadPhotos: "Upload Photos",
    uploadVideo: "Upload Video",
    videoUploaded: "Video uploaded",
    addVideo: "Add Video",
    videoOnly: "Only for agencies & companies",
    removeVideo: "Remove video",
    videoFormat: "MP4, MOV",
    videoLimit: "video",
    videoPlanStandard: "2 videos — Standard plan",
    videoPlanPro: "1 video — Pro plan",
    videoPlanAgencyPro: "5 videos — Agency Pro plan",
    videoPlanCompany: "5 videos — Company plan",
    videoLimitReached: "Video limit reached for this plan",
    upgradeForMore: "Upgrade plan for more videos",
    minPhotos: "Minimum 6 photos required",
    photosCount: "photos",
    removePhoto: "Remove",
    addMorePhotos: "Add more photos",
    publish: "Publish",
    title: "Title",
    selectPostPlan: "Select a plan for this post",
    fillAllFields: "Please fill all required fields",
    freePlanLabel: "Free — No payment",
    boostPlanLabel: "Boost — Promote your post",
    changePlan: "Change Plan",
    planSelected: "Selected Plan",
    freePlan: "Free Plan",
    boostPlan: "Boost Plan",
    proPlan: "Pro Plan",
    proPlanDesc: "Up to 10 posts + 2 boosts for 3 days",
    proPlanLabel: "Advanced — up to 10 posts per month",
    proPlanPrice: "20,000 IQD / month",
    proPlanFeature1: "Up to 10 posts",
    proPlanFeature2: "2 boosts for 3 days",
    proPlanFeature3: "Duration: 30 days",
    proPlanExpired: "Pro plan expired, please select a new plan",
    proBoostsRemaining: "Boosts remaining",
    freePlanDesc: "2 posts — 20 days",
    freePlanFeatures: "Info & photos only",
    boost3Days: "3 Days",
    boost15Days: "7 Days",
    boost20Days: "20 Days",
    boost1Month: "1 Month",
    postsRemaining: "Posts Remaining",
    postExpiry: "Expiry Date",
    daysRemaining: "days left",
    expired: "Expired",
    active: "Active",
    hidden: "Hidden",
    renewPost: "Renew",
    renewRequiresBoost: "Boost plan required to renew post",
    renewPostTitle: "Renew Post",
    renewPostDesc: "Select a plan to renew this post",
    renewAsFree: "Renew as Free (21 days)",
    renewAsBoost: "Renew with Boost",
    freeRenewNote: "Only 1 free post allowed. If you have an active free post, delete it first",
    deletePost: "Delete Post",
    deletePostConfirm: "Are you sure you want to delete this post?",
    freePostNote: "Free posts are active for 21 days only",
    mustDeleteFirst: "Delete your free post first to create a new one",
    verified: "Verified",
    notVerified: "Not Verified",
    verifyAccount: "Verify Account",
    verifyDesc: "Verify your account to list properties",
    uploadID: "Upload ID",
    verifying: "Verifying...",
    verificationSent: "Verification request sent",
    sqm: "m²",
    dinar: "Dinar",
    dollar: "Dollar",
    featured: "Featured",
    newest: "Newest",
    allTypes: "All",
    allLocations: "All Locations",
    erbil: "Erbil",
    sulaymaniyah: "Sulaymaniyah",
    duhok: "Duhok",
    kirkuk: "Kirkuk",
    baghdad: "Baghdad",
    basra: "Basra",
    filter: "Filter",
    sortBy: "Sort By",
    results: "Results",
    noResults: "No results found",
    contactSeller: "Contact Seller",
    call: "Call",
    share: "Share",
    shareOn: "Share on",
    notifications: "Notifications",
    noNotifications: "No notifications",
    notifPlanExpiring: "Your plan is about to expire",
    notifPostExpired: "Your post has expired",
    notifApproved: "Your account has been approved",
    notifNewMessage: "You have a new message",
    notifWelcome: "Welcome to AQARAT!",
    minutesAgo: "minutes ago",
    hoursAgo: "hours ago",
    daysAgoLabel: "days ago",
    report: "Report",
    reportPost: "Report Post",
    reportReason: "Report reason",
    reportFake: "Fake information",
    reportWrongPrice: "Wrong price",
    reportDuplicate: "Duplicate",
    reportScam: "Scam",
    reportOther: "Other",
    reportDetails: "Additional details (optional)",
    submitReport: "Submit Report",
    reportSuccess: "Report submitted, thanks!",
    compare: "Compare",
    compareProperties: "Compare Properties",
    addToCompare: "Add to Compare",
    removeFromCompare: "Remove from Compare",
    compareNow: "Compare Now",
    compareEmpty: "Select properties to compare",
    compareMax: "Maximum 3 properties can be compared",
    sellerProfile: "Seller Profile",
    allListings: "All Listings",
    rating: "Rating",
    writeReview: "Write Review",
    submitReview: "Submit Review",
    reviewPlaceholder: "Write your review about this seller...",
    memberSince: "Member since",
    totalPosts: "Total posts",
    advancedSearch: "Advanced Search",
    filters: "Filters",
    priceRange: "Price Range",
    priceFrom: "From",
    priceTo: "To",
    areaRange: "Area Range",
    areaFrom: "From (m²)",
    areaTo: "To (m²)",
    bedroomsFilter: "Bedrooms",
    bathroomsFilter: "Bathrooms",
    anyCount: "Any",
    applyFilters: "Apply Filters",
    resetFilters: "Reset Filters",
    activeFilters: "Active filters",
    monthlyPlan: "Monthly",
    freeTrial: "Free Trial",
    freeTrialDesc: "1 month free trial",
    freeTrialOnce: "One time only",
    freeTrialActive: "Free trial active",
    freeTrialExpired: "Free trial expired",
    startFreeTrial: "Start Free Trial",
    freeTrialUsed: "Free trial already used",
    sold: "Sold",
    stillAvailable: "Still Available",
    soldTag: "Sold ✓",
    soldHidden: "This post is no longer visible because it was sold",
    markAsSold: "Sold?",
    projectCount: "projects",
    manageProjects: "Manage Projects",
    noProjects: "No projects yet",
    editProject: "Edit",
    deleteProject: "Delete",
    message: "Message",
    share: "Share",
    save: "Save",
    saved: "Saved",
    details: "Details",
    selectPlan: "Select Plan",
    locationMap: "Location on Map",
    tapToSetLocation: "Tap to set location",
    locationSet: "Location set",
    changeLocation: "Change location",
    currentPlan: "Current Plan",
    upgrade: "Upgrade",
    payNow: "Pay Now",
    amenities: "Amenities",
    parking: "Parking",
    garden: "Garden",
    elevator: "Elevator",
    security: "Security",
    pool: "Pool",
    centralAC: "Central AC",
    furnished: "Furnished",
    balcony: "Balcony",
    welcome: "Welcome to AQARAT",
    welcomeDesc: "Best place to buy & sell properties",
    searchPlaceholder: "Search...",
    popular: "Popular",
    recentListings: "Recent Listings",
    viewAll: "View All",
    loginRequired: "Login required",
    verificationRequired: "Verification required",
    postLimitReached: "Post limit reached",
    boostRequired: "Boost plan required",
    success: "Success",
    error: "Error",
    cancel: "Cancel",
    confirm: "Confirm",
    IQD: "IQD",
    USD: "$",
    accountType: "Account Type",
    personalAccount: "Personal Account",
    businessAccount: "Business Account",
    agencyAccount: "Agency",
    companyAccount: "Company",
    agencyName: "Agency Name",
    companyName: "Company Name",
    street: "Street",
    agencyLicense: "Agency License",
    companyLicense: "Company License",
    uploadLicense: "Upload License",
    uploadLogo: "Upload Logo",
    website: "Website (Optional)",
    pendingApproval: "Pending Admin Approval",
    pendingApprovalDesc: "Your account has been submitted for review. Admin will approve it soon.",
    agencyStandardPlan: "Standard Plan",
    agencyProPlan: "Pro Plan",
    agencyStdPosts: "15 posts",
    agencyStdBoost: "2 boosts for 7 days",
    agencyProPosts: "Unlimited posts",
    agencyProBoost: "7 boosts for 3 days",
    companyPlan: "Company Plan",
    companyPlanDesc: "Unlimited",
    companyPlanPrice: "200,000",
    projectName: "Project Name",
    projectAddress: "Project Address",
    projectServices: "Services",
    projectMeasurements: "Detailed Measurements",
    totalBuildings: "Total Buildings & Units",
    projectPhotos: "Project Photos",
    startingPrice: "Starting Price",
    addProject: "New Project",
    projects: "Projects",
    servicesList: "Garden, Gym, Pool, Hospital, Mosque, Salon, Cafeteria",
    monthly: "Monthly",
    businessPlanExpired: "Your business plan has expired",
    businessPlanExpiredDesc: "All your posts are hidden. Renew your plan to make them visible again.",
    renewBusinessPlan: "Renew Plan",
    allPostsHidden: "All posts hidden",
    agencies: "Agencies",
    companies: "Companies",
    companiesAndAgencies: "Companies & Agencies",
    viewProfile: "View Profile",
    postsCount: "posts",
    projectsCount: "projects",
    newProjects: "New Projects",
    topListings: "Governorates",
    priceFilter: "Price Filter",
    under100m: "~100M",
    to300m: "300M",
    to600m: "600M",
    above600m: "600M+",
    allPrices: "All",
    seeAll: "More",
    paymentMethod: "Payment Method",
    selectPaymentMethod: "Select payment method",
    fastPay: "FastPay",
    zainCash: "Zain Cash",
    qiCard: "Qi Card",
    cashOnDelivery: "Cash Payment",
    cashOnDeliveryDesc: "Visit AQARAT office",
    confirmPayment: "Confirm Payment",
    paymentSuccess: "Payment successful!",
    processing: "Processing...",
    planName: "Plan",
    planAmount: "Amount",
    uploadReceipt: "Upload Payment Screenshot",
    uploadReceiptWarning: "Important: Please upload the payment screenshot",
    receiptUploaded: "Screenshot uploaded",
    chooseFile: "Choose File",
    receiptRequired: "Screenshot upload required",
  },
};

// Hierarchical location data: Governorate > City > Neighborhood
const LOCATIONS = {
  erbil: {
    ku: "هەولێر", ar: "أربيل", en: "Erbil",
    cities: {
      erbil_city: {
        ku: "شاری هەولێر", ar: "مدينة أربيل", en: "Erbil City",
        neighborhoods: {
          ankawa: { ku: "عەینکاوە", ar: "عنكاوة", en: "Ankawa" },
          dreamCity: { ku: "دریم سیتی", ar: "دريم سيتي", en: "Dream City" },
          iskan: { ku: "ئیسکان", ar: "إسكان", en: "Iskan" },
          rozhHalat: { ku: "ڕۆژهەڵات", ar: "روژهلات", en: "Rozh Halat" },
          badawa: { ku: "بادەوا", ar: "بادوا", en: "Badawa" },
          naz: { ku: "ناز سیتی", ar: "ناز سيتي", en: "Naz City" },
          empire: { ku: "ئەمپایەر", ar: "إمباير", en: "Empire" },
          italianaVillage: { ku: "گوندی ئیتالی", ar: "القرية الإيطالية", en: "Italiana Village" },
          zanko: { ku: "زانکۆ", ar: "زانكو", en: "Zanko" },
          minaretPark: { ku: "مەنارە پارک", ar: "منارة بارك", en: "Minaret Park" },
        },
      },
      shaqlawa: {
        ku: "شەقڵاوە", ar: "شقلاوة", en: "Shaqlawa",
        neighborhoods: {
          center: { ku: "ناوەندی شار", ar: "وسط المدينة", en: "City Center" },
          resort: { ku: "شوێنی پشوودان", ar: "منطقة الاستجمام", en: "Resort Area" },
        },
      },
      soran: {
        ku: "سۆران", ar: "سوران", en: "Soran",
        neighborhoods: {
          center: { ku: "ناوەندی شار", ar: "وسط المدينة", en: "City Center" },
        },
      },
    },
  },
  sulaymaniyah: {
    ku: "سلێمانی", ar: "السليمانية", en: "Sulaymaniyah",
    cities: {
      sulaymaniyah_city: {
        ku: "شاری سلێمانی", ar: "مدينة السليمانية", en: "Sulaymaniyah City",
        neighborhoods: {
          raparin: { ku: "ڕاپەڕین", ar: "رابرين", en: "Raparin" },
          salim: { ku: "سالم", ar: "سالم", en: "Salim" },
          bakhtiari: { ku: "بەختیاری", ar: "بختياري", en: "Bakhtiari" },
          sulaymaniah_new: { ku: "سلێمانی نوێ", ar: "السليمانية الجديدة", en: "New Sulaymaniyah" },
          goizha: { ku: "گۆیژە", ar: "كويزة", en: "Goizha" },
          german: { ku: "گەرمیان", ar: "جرمن", en: "German Village" },
        },
      },
      halabja: {
        ku: "هەڵەبجە", ar: "حلبجة", en: "Halabja",
        neighborhoods: {
          center: { ku: "ناوەندی شار", ar: "وسط المدينة", en: "City Center" },
        },
      },
      ranya: {
        ku: "ڕانیە", ar: "رانية", en: "Ranya",
        neighborhoods: {
          center: { ku: "ناوەندی شار", ar: "وسط المدينة", en: "City Center" },
        },
      },
    },
  },
  duhok: {
    ku: "دهۆک", ar: "دهوك", en: "Duhok",
    cities: {
      duhok_city: {
        ku: "شاری دهۆک", ar: "مدينة دهوك", en: "Duhok City",
        neighborhoods: {
          malta: { ku: "ماڵتا", ar: "مالطا", en: "Malta" },
          masike: { ku: "ماسیکە", ar: "ماسيكة", en: "Masike" },
          shindokha: { ku: "شەندووخا", ar: "شندوخا", en: "Shindokha" },
          avaroCity: { ku: "ئاڤارۆ سیتی", ar: "أفارو سيتي", en: "Avaro City" },
        },
      },
      zakho: {
        ku: "زاخۆ", ar: "زاخو", en: "Zakho",
        neighborhoods: {
          center: { ku: "ناوەندی شار", ar: "وسط المدينة", en: "City Center" },
          newZakho: { ku: "زاخۆی نوێ", ar: "زاخو الجديدة", en: "New Zakho" },
        },
      },
    },
  },
  kirkuk: {
    ku: "کەرکووک", ar: "كركوك", en: "Kirkuk",
    cities: {
      kirkuk_city: {
        ku: "شاری کەرکووک", ar: "مدينة كركوك", en: "Kirkuk City",
        neighborhoods: {
          shorja: { ku: "شۆرجا", ar: "شورجة", en: "Shorja" },
          rahimawa: { ku: "ڕەحیماوا", ar: "رحيماوة", en: "Rahimawa" },
          arafa: { ku: "عەرەفە", ar: "عرفة", en: "Arafa" },
        },
      },
    },
  },
  baghdad: {
    ku: "بەغداد", ar: "بغداد", en: "Baghdad",
    cities: {
      baghdad_city: {
        ku: "شاری بەغداد", ar: "مدينة بغداد", en: "Baghdad City",
        neighborhoods: {
          mansour: { ku: "مەنسوور", ar: "المنصور", en: "Mansour" },
          karrada: { ku: "کەڕادە", ar: "الكرادة", en: "Karrada" },
          jadiriya: { ku: "جادریە", ar: "الجادرية", en: "Jadiriya" },
          zayona: { ku: "زەیوونە", ar: "زيونة", en: "Zayona" },
          harithiya: { ku: "حاریسیە", ar: "الحارثية", en: "Harithiya" },
        },
      },
    },
  },
  basra: {
    ku: "بەسرە", ar: "البصرة", en: "Basra",
    cities: {
      basra_city: {
        ku: "شاری بەسرە", ar: "مدينة البصرة", en: "Basra City",
        neighborhoods: {
          ashar: { ku: "عەشار", ar: "العشار", en: "Ashar" },
          jubailah: { ku: "جوبەیلە", ar: "الجبيلة", en: "Jubailah" },
          tannuma: { ku: "تەنوومە", ar: "التنومة", en: "Tannuma" },
        },
      },
    },
  },
};

// All Iraq governorates for registration
const IRAQ_GOVERNORATES = [
  { key: "erbil", ku: "هەولێر", ar: "أربيل", en: "Erbil" },
  { key: "sulaymaniyah", ku: "سلێمانی", ar: "السليمانية", en: "Sulaymaniyah" },
  { key: "duhok", ku: "دهۆک", ar: "دهوك", en: "Duhok" },
  { key: "halabja", ku: "هەڵەبجە", ar: "حلبجة", en: "Halabja" },
  { key: "kirkuk", ku: "کەرکووک", ar: "كركوك", en: "Kirkuk" },
  { key: "baghdad", ku: "بەغداد", ar: "بغداد", en: "Baghdad" },
  { key: "basra", ku: "بەسرە", ar: "البصرة", en: "Basra" },
  { key: "nineveh", ku: "نەینەوا", ar: "نينوى", en: "Nineveh" },
  { key: "anbar", ku: "ئەنبار", ar: "الأنبار", en: "Anbar" },
  { key: "najaf", ku: "نەجەف", ar: "النجف", en: "Najaf" },
  { key: "karbala", ku: "کەربەلا", ar: "كربلاء", en: "Karbala" },
  { key: "wasit", ku: "واسیت", ar: "واسط", en: "Wasit" },
  { key: "babil", ku: "بابل", ar: "بابل", en: "Babil" },
  { key: "diyala", ku: "دیالە", ar: "ديالى", en: "Diyala" },
  { key: "maysan", ku: "مەیسان", ar: "ميسان", en: "Maysan" },
  { key: "dhiqar", ku: "زیقار", ar: "ذي قار", en: "Dhi Qar" },
  { key: "muthanna", ku: "موسەنا", ar: "المثنى", en: "Muthanna" },
  { key: "qadisiyah", ku: "قادسییە", ar: "القادسية", en: "Qadisiyah" },
  { key: "saladin", ku: "سەلاحەددین", ar: "صلاح الدين", en: "Saladin" },
];

// Helper to get location name by language
const getLocName = (obj, lang) => obj ? obj[lang] || obj.en : "";

const SAMPLE_PROPERTIES = [
  {
    id: 1,
    type: "apartment",
    purpose: "sale",
    condition: "new",
    titleKu: "شوقەیەکی ٣ ژوورە لە هەولێر",
    titleAr: "شقة ٣ غرف في أربيل",
    titleEn: "3-Bedroom Apartment in Erbil",
    priceIQD: 180000000,
    priceUSD: 138000,
    area: 165,
    bedrooms: 3,
    bathrooms: 2,
    governorate: "erbil",
    city: "erbil_city",
    neighborhood: "dreamCity",
    amenities: ["parking", "elevator", "centralAC", "balcony"],
    images: ["🏢"],
    boosted: true,
    boostExpiry: "2026-03-15",
    owner: "Ahmed",
    phone: "+964 750 123 4567",
    verified: true,
    date: "2026-02-28",
    views: 1250,
    agencyId: 101,
  },
  {
    id: 2,
    type: "house",
    purpose: "sale",
    condition: "used",
    titleKu: "خانووێکی ٢٥٠ م٢ لە سلێمانی",
    titleAr: "منزل ٢٥٠ م٢ في السليمانية",
    titleEn: "250m² House in Sulaymaniyah",
    priceIQD: 350000000,
    priceUSD: 268000,
    area: 250,
    bedrooms: 4,
    bathrooms: 3,
    governorate: "sulaymaniyah",
    city: "sulaymaniyah_city",
    neighborhood: "raparin",
    amenities: ["parking", "garden", "security", "furnished"],
    images: ["🏠"],
    boosted: true,
    boostExpiry: "2026-03-20",
    owner: "Karwan",
    phone: "+964 770 987 6543",
    verified: true,
    date: "2026-02-25",
    views: 3420,
    agencyId: 102,
  },
  {
    id: 3,
    type: "villa",
    purpose: "sale",
    condition: "new",
    titleKu: "ڤیلایەکی لوکس لە دهۆک",
    titleAr: "فيلا فاخرة في دهوك",
    titleEn: "Luxury Villa in Duhok",
    priceIQD: 750000000,
    priceUSD: 575000,
    area: 400,
    bedrooms: 5,
    bathrooms: 4,
    governorate: "duhok",
    city: "duhok_city",
    neighborhood: "malta",
    amenities: ["parking", "garden", "pool", "security", "centralAC", "balcony"],
    images: ["🏡"],
    boosted: false,
    owner: "Dilshad",
    phone: "+964 751 555 7890",
    verified: true,
    date: "2026-02-20",
    views: 890,
  },
  {
    id: 4,
    type: "apartment",
    titleAr: "شقة غرفتين للإيجار في أربيل",
    titleEn: "2-Bedroom Apartment for Rent in Erbil",
    priceIQD: 800000,
    priceUSD: 615,
    area: 120,
    bedrooms: 2,
    bathrooms: 1,
    governorate: "erbil",
    city: "erbil_city",
    neighborhood: "ankawa",
    amenities: ["elevator", "centralAC", "furnished"],
    images: ["🏬"],
    boosted: false,
    owner: "Sara",
    phone: "+964 750 222 3333",
    verified: true,
    date: "2026-02-18",
    views: 2100,
    agencyId: 101,
  },
  {
    id: 5,
    type: "land",
    titleAr: "أرض ٦٠٠م٢ في كركوك",
    titleEn: "600m² Land in Kirkuk",
    priceIQD: 200000000,
    priceUSD: 153000,
    area: 600,
    bedrooms: 0,
    bathrooms: 0,
    governorate: "kirkuk",
    city: "kirkuk_city",
    neighborhood: "shorja",
    amenities: [],
    images: ["🏗️"],
    boosted: false,
    owner: "Omar",
    phone: "+964 771 444 5555",
    verified: true,
    date: "2026-02-15",
    views: 450,
  },
  {
    id: 6,
    type: "commercial",
    purpose: "rent",
    condition: "used",
    titleKu: "دوکانێکی بازرگانی لە بەغداد",
    titleAr: "محل تجاري في بغداد",
    titleEn: "Commercial Shop in Baghdad",
    priceIQD: 1500000,
    priceUSD: 1150,
    area: 80,
    bedrooms: 0,
    bathrooms: 1,
    governorate: "baghdad",
    city: "baghdad_city",
    neighborhood: "mansour",
    amenities: ["parking", "security"],
    images: ["🏪"],
    boosted: true,
    boostExpiry: "2026-03-10",
    owner: "Ali",
    phone: "+964 780 666 7777",
    verified: true,
    date: "2026-02-27",
    views: 670,
    agencyId: 104,
  },
  // === Test: 10 posts for ئاجێنسی سلێمانی (agency2) ===
  // 3 posts without project
  {
    id: 101, type: "apartment", purpose: "sale", condition: "new",
    titleKu: "شوقەیەکی ٢ ژوورە لە سلێمانی", titleAr: "شقة غرفتين في السليمانية", titleEn: "2-BR Apartment in Sulaymaniyah",
    priceIQD: 120000000, priceUSD: 92000, area: 130, bedrooms: 2, bathrooms: 1,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "bakhtiari",
    amenities: ["parking", "elevator"], images: ["🏢"], boosted: false,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-01", views: 520, agencyId: 102, branchId: "b1", staffId: "s2", staffName: "هاوڕێ",
  },
  {
    id: 102, type: "house", purpose: "sale", condition: "used",
    titleKu: "خانووێکی ١٨٠ م٢ لە سلێمانی", titleAr: "منزل ١٨٠م٢ في السليمانية", titleEn: "180m² House in Sulaymaniyah",
    priceIQD: 280000000, priceUSD: 215000, area: 180, bedrooms: 3, bathrooms: 2,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "raparin",
    amenities: ["parking", "garden", "balcony"], images: ["🏠"], boosted: true,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-02", views: 890, agencyId: 102, branchId: "b1", staffId: "s1", staffName: "توانا",
    sold: true, soldAt: new Date().toISOString(),
  },
  {
    id: 103, type: "land", purpose: "sale",
    titleKu: "زەوییەکی ٤٠٠م٢ لە سلێمانی", titleAr: "أرض ٤٠٠م٢ في السليمانية", titleEn: "400m² Land in Sulaymaniyah",
    priceIQD: 200000000, priceUSD: 153000, area: 400, bedrooms: 0, bathrooms: 0,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "bakhtiari",
    amenities: [], images: ["🏗️"], boosted: false,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-03", views: 310, agencyId: 102, branchId: "b1", staffId: "s3", staffName: "شادیە",
  },
  // 3 posts — پرۆژەی Golden Heights
  {
    id: 104, type: "apartment", purpose: "sale", condition: "new",
    titleKu: "شوقەی A1 — Golden Heights", titleAr: "شقة A1 — Golden Heights", titleEn: "Unit A1 — Golden Heights",
    priceIQD: 150000000, priceUSD: 115000, area: 140, bedrooms: 2, bathrooms: 1,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "raparin",
    amenities: ["parking", "elevator", "security", "pool"], images: ["🏢"], boosted: true,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-04", views: 1100, agencyId: 102,
    projectName: "Golden Heights", projectId: "gh1",
    branchId: "b1", branchName: "لقی سەرەکی — سلێمانی", staffId: "s1", staffName: "توانا",
  },
  {
    id: 105, type: "apartment", purpose: "sale", condition: "new",
    titleKu: "شوقەی B3 — Golden Heights", titleAr: "شقة B3 — Golden Heights", titleEn: "Unit B3 — Golden Heights",
    priceIQD: 180000000, priceUSD: 138000, area: 165, bedrooms: 3, bathrooms: 2,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "raparin",
    amenities: ["parking", "elevator", "security", "pool", "centralAC"], images: ["🏢"], boosted: false,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-04", views: 780, agencyId: 102, branchId: "b1", staffId: "s1", staffName: "توانا",
    projectName: "Golden Heights", projectId: "gh1",
    sold: true, soldAt: new Date().toISOString(),
  },
  {
    id: 106, type: "apartment", purpose: "sale", condition: "new",
    titleKu: "شوقەی C5 — Golden Heights", titleAr: "شقة C5 — Golden Heights", titleEn: "Unit C5 — Golden Heights",
    priceIQD: 220000000, priceUSD: 169000, area: 200, bedrooms: 3, bathrooms: 2,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "raparin",
    amenities: ["parking", "elevator", "security", "pool", "centralAC", "furnished"], images: ["🏢"], boosted: false,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-05", views: 650, agencyId: 102, branchId: "b1", staffId: "s2", staffName: "هاوڕێ",
    projectName: "Golden Heights", projectId: "gh1",
  },
  // 4 posts — پرۆژەی Park View Towers
  {
    id: 107, type: "apartment", purpose: "sale", condition: "new",
    titleKu: "شوقەی ١٠١ — Park View", titleAr: "شقة ١٠١ — Park View", titleEn: "Unit 101 — Park View",
    priceIQD: 130000000, priceUSD: 100000, area: 120, bedrooms: 2, bathrooms: 1,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "bakhtiari",
    amenities: ["parking", "elevator", "garden"], images: ["🏬"], boosted: false,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-06", views: 430, agencyId: 102, branchId: "b2", staffId: "s2", staffName: "هاوڕێ",
    projectName: "Park View Towers", projectId: "pv1", branchId: "b2", branchName: "لقی هەولێر", staffId: "s2", staffName: "هاوڕێ",
  },
  {
    id: 108, type: "apartment", purpose: "sale", condition: "new",
    titleKu: "شوقەی ٢٠٣ — Park View", titleAr: "شقة ٢٠٣ — Park View", titleEn: "Unit 203 — Park View",
    priceIQD: 160000000, priceUSD: 123000, area: 150, bedrooms: 3, bathrooms: 2,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "bakhtiari",
    amenities: ["parking", "elevator", "garden", "balcony"], images: ["🏬"], boosted: true,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-06", views: 720, agencyId: 102, branchId: "b2", staffId: "s1", staffName: "توانا",
    projectName: "Park View Towers", projectId: "pv1",
  },
  {
    id: 109, type: "villa", purpose: "sale", condition: "new",
    titleKu: "ڤیلای V1 — Park View", titleAr: "فيلا V1 — Park View", titleEn: "Villa V1 — Park View",
    priceIQD: 450000000, priceUSD: 345000, area: 300, bedrooms: 4, bathrooms: 3,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "bakhtiari",
    amenities: ["parking", "garden", "pool", "security"], images: ["🏡"], boosted: false,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-07", views: 960, agencyId: 102, branchId: "b2", staffId: "s3", staffName: "شادیە",
    projectName: "Park View Towers", projectId: "pv1",
  },
  {
    id: 110, type: "house", purpose: "sale", condition: "new",
    titleKu: "خانووی H2 — Park View", titleAr: "منزل H2 — Park View", titleEn: "House H2 — Park View",
    priceIQD: 350000000, priceUSD: 268000, area: 250, bedrooms: 4, bathrooms: 2,
    governorate: "sulaymaniyah", city: "sulaymaniyah_city", neighborhood: "bakhtiari",
    amenities: ["parking", "garden", "security", "centralAC"], images: ["🏠"], boosted: false,
    owner: "عقاراتی سلێمانی", phone: "+964 770 333 4444", verified: true,
    date: "2026-03-07", views: 550, agencyId: 102, branchId: "b2", staffId: "s1", staffName: "توانا",
    projectName: "Park View Towers", projectId: "pv1",
  },
  // === Posts for ئاجێنسی هەولێر (agency1, agencyId 101) staff ===
  { id: 201, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقەی ٣ ژوورە — ئەنکاوە", titleEn: "3-BR Apt Ankawa", priceIQD: 195000000, priceUSD: 148000, area: 170, bedrooms: 3, bathrooms: 2, governorate: "erbil", city: "erbil_city", neighborhood: "ankawa", amenities: ["parking", "elevator"], images: ["🏢"], boosted: false, owner: "عقاراتی هەولێر", phone: "+964 750 111 2222", verified: true, date: "2026-03-01", views: 410, agencyId: 101, staffId: "a1s1", staffName: "ئارام" },
  { id: 202, type: "house", purpose: "sale", condition: "new", titleKu: "خانوو — دریم سیتی", titleEn: "House Dream City", priceIQD: 320000000, priceUSD: 244000, area: 280, bedrooms: 4, bathrooms: 3, governorate: "erbil", city: "erbil_city", neighborhood: "dreamCity", amenities: ["garden", "parking"], images: ["🏠"], boosted: false, owner: "عقاراتی هەولێر", phone: "+964 750 111 2222", verified: true, date: "2026-03-02", views: 680, agencyId: 101, staffId: "a1s1", staffName: "ئارام" },
  { id: 203, type: "apartment", purpose: "rent", condition: "used", titleKu: "شوقە بۆ کرێ — ناز سیتی", titleEn: "Apt for rent Naz City", priceIQD: 1500000, area: 110, bedrooms: 2, bathrooms: 1, governorate: "erbil", city: "erbil_city", neighborhood: "naz", amenities: ["parking"], images: ["🏘️"], boosted: false, owner: "عقاراتی هەولێر", phone: "+964 750 111 2222", verified: true, date: "2026-03-03", views: 290, agencyId: 101, staffId: "a1s1", staffName: "ئارام" },
  { id: 204, type: "villa", purpose: "sale", condition: "new", titleKu: "ڤیلا — ئێمپایەر", titleEn: "Villa Empire", priceIQD: 580000000, priceUSD: 442000, area: 400, bedrooms: 5, bathrooms: 4, governorate: "erbil", city: "erbil_city", neighborhood: "empire", amenities: ["pool", "garden", "parking"], images: ["🏡"], boosted: true, boostExpiry: "2026-03-20", owner: "عقاراتی هەولێر", phone: "+964 750 111 2222", verified: true, date: "2026-03-04", views: 920, agencyId: 101, staffId: "a1s1", staffName: "ئارام" },
  { id: 205, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقە — زانکۆ", titleEn: "Apt Zanko", priceIQD: 145000000, priceUSD: 110000, area: 140, bedrooms: 2, bathrooms: 2, governorate: "erbil", city: "erbil_city", neighborhood: "zanko", amenities: ["elevator", "parking"], images: ["🏢"], boosted: false, owner: "عقاراتی هەولێر", phone: "+964 750 111 2222", verified: true, date: "2026-03-05", views: 340, agencyId: 101, staffId: "a1s2", staffName: "هێمن" },
  { id: 206, type: "land", purpose: "sale", condition: "new", titleKu: "زەوی — شەقڵاوە", titleEn: "Land Shaqlawa", priceIQD: 260000000, priceUSD: 198000, area: 600, governorate: "erbil", city: "shaqlawa", neighborhood: "center", images: ["🌿"], boosted: false, owner: "عقاراتی هەولێر", phone: "+964 750 111 2222", verified: true, date: "2026-03-05", views: 510, agencyId: 101, staffId: "a1s2", staffName: "هێمن" },
  { id: 207, type: "apartment", purpose: "rent", condition: "used", titleKu: "شوقەی ١ ژوورە — ئیسکان", titleEn: "1-BR Iskan", priceIQD: 900000, area: 75, bedrooms: 1, bathrooms: 1, governorate: "erbil", city: "erbil_city", neighborhood: "iskan", amenities: ["parking"], images: ["🏢"], boosted: false, owner: "عقاراتی هەولێر", phone: "+964 750 111 2222", verified: true, date: "2026-03-06", views: 180, agencyId: 101, staffId: "a1s2", staffName: "هێمن" },

  // === Posts for ئاجێنسی کرکووک (agency3) ===
  { id: 301, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقەی ٣ ژوورە — ئاتاتورک", titleEn: "3-BR Apt Ataturk", priceIQD: 160000000, priceUSD: 122000, area: 155, bedrooms: 3, bathrooms: 2, governorate: "kirkuk", city: "kirkuk_city", neighborhood: "center", amenities: ["parking", "elevator"], images: ["🏢"], boosted: true, boostExpiry: "2026-03-25", owner: "عقاراتی کرکووک", phone: "+964 750 200 3333", verified: true, date: "2026-03-01", views: 830, agencyId: 103, staffId: "k1", staffName: "ئاکۆ" },
  { id: 302, type: "house", purpose: "sale", condition: "new", titleKu: "خانووی ٤ ژوورە — کرکووک", titleEn: "4-BR House Kirkuk", priceIQD: 280000000, priceUSD: 213000, area: 250, bedrooms: 4, bathrooms: 3, governorate: "kirkuk", city: "kirkuk_city", neighborhood: "center", amenities: ["garden", "parking"], images: ["🏠"], boosted: false, owner: "عقاراتی کرکووک", phone: "+964 750 200 3333", verified: true, date: "2026-03-02", views: 540, agencyId: 103, staffId: "k1", staffName: "ئاکۆ" },
  { id: 303, type: "apartment", purpose: "rent", condition: "used", titleKu: "شوقە بۆ کرێ — کرکووک", titleEn: "Apt Rent Kirkuk", priceIQD: 1200000, area: 100, bedrooms: 2, bathrooms: 1, governorate: "kirkuk", city: "kirkuk_city", neighborhood: "center", amenities: ["parking"], images: ["🏘️"], boosted: false, owner: "عقاراتی کرکووک", phone: "+964 750 200 3333", verified: true, date: "2026-03-03", views: 310, agencyId: 103, staffId: "k2", staffName: "بینا" },
  { id: 304, type: "land", purpose: "sale", condition: "new", titleKu: "زەوی بازرگانی — دبیس", titleEn: "Commercial Land Dibis", priceIQD: 450000000, priceUSD: 343000, area: 1200, governorate: "kirkuk", city: "kirkuk_city", neighborhood: "dibis", images: ["🌍"], boosted: false, owner: "عقاراتی کرکووک", phone: "+964 750 200 3333", verified: true, date: "2026-03-04", views: 720, agencyId: 103, staffId: "k2", staffName: "بینا" },
  { id: 305, type: "villa", purpose: "sale", condition: "new", titleKu: "ڤیلای لوکس — کرکووک", titleEn: "Luxury Villa Kirkuk", priceIQD: 520000000, priceUSD: 396000, area: 380, bedrooms: 5, bathrooms: 4, governorate: "kirkuk", city: "kirkuk_city", neighborhood: "center", amenities: ["pool", "garden", "parking", "security"], images: ["🏡"], boosted: true, boostExpiry: "2026-03-28", owner: "عقاراتی کرکووک", phone: "+964 750 200 3333", verified: true, date: "2026-03-05", views: 1100, agencyId: 103, staffId: "k3", staffName: "ڕاژان" },
  { id: 306, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقەی نوێ — کرکووک", titleEn: "New Apt Kirkuk", priceIQD: 175000000, priceUSD: 133000, area: 130, bedrooms: 2, bathrooms: 2, governorate: "kirkuk", city: "kirkuk_city", neighborhood: "center", amenities: ["elevator", "parking"], images: ["🏢"], boosted: false, owner: "عقاراتی کرکووک", phone: "+964 750 200 3333", verified: true, date: "2026-03-06", views: 260, agencyId: 103, staffId: "k4", staffName: "سالار" },
  { id: 307, type: "house", purpose: "rent", condition: "used", titleKu: "خانوو بۆ کرێ — دبیس", titleEn: "House Rent Dibis", priceIQD: 2500000, area: 190, bedrooms: 3, bathrooms: 2, governorate: "kirkuk", city: "kirkuk_city", neighborhood: "dibis", amenities: ["garden"], images: ["🏠"], boosted: false, owner: "عقاراتی کرکووک", phone: "+964 750 200 4444", verified: true, date: "2026-03-07", views: 140, agencyId: 103, staffId: "k4", staffName: "سالار" },

  // === Posts for ئاجێنسی دهۆک (agency4) ===
  { id: 401, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقەی ٢ ژوورە — کارۆخی", titleEn: "2-BR Apt Karukhi", priceIQD: 130000000, priceUSD: 99000, area: 120, bedrooms: 2, bathrooms: 1, governorate: "duhok", city: "duhok_city", neighborhood: "center", amenities: ["parking", "elevator"], images: ["🏢"], boosted: true, boostExpiry: "2026-03-22", owner: "عقاراتی دهۆک", phone: "+964 751 400 1111", verified: true, date: "2026-03-01", views: 490, agencyId: 104, staffId: "d1", staffName: "شەهاب" },
  { id: 402, type: "villa", purpose: "sale", condition: "new", titleKu: "ڤیلا — مازی گرت", titleEn: "Villa Mazi Girt", priceIQD: 420000000, priceUSD: 320000, area: 350, bedrooms: 4, bathrooms: 3, governorate: "duhok", city: "duhok_city", neighborhood: "center", amenities: ["garden", "parking", "pool"], images: ["🏡"], boosted: false, owner: "عقاراتی دهۆک", phone: "+964 751 400 1111", verified: true, date: "2026-03-02", views: 760, agencyId: 104, staffId: "d1", staffName: "شەهاب" },
  { id: 403, type: "apartment", purpose: "rent", condition: "used", titleKu: "شوقە بۆ کرێ — دهۆک", titleEn: "Apt Rent Duhok", priceIQD: 1100000, area: 90, bedrooms: 2, bathrooms: 1, governorate: "duhok", city: "duhok_city", neighborhood: "center", amenities: [], images: ["🏘️"], boosted: false, owner: "عقاراتی دهۆک", phone: "+964 751 400 1111", verified: true, date: "2026-03-03", views: 210, agencyId: 104, staffId: "d2", staffName: "رووناک" },
  { id: 404, type: "land", purpose: "sale", condition: "new", titleKu: "زەوی مەسکونی — دهۆک", titleEn: "Residential Land Duhok", priceIQD: 200000000, priceUSD: 152000, area: 500, governorate: "duhok", city: "duhok_city", neighborhood: "center", images: ["🌿"], boosted: false, owner: "عقاراتی دهۆک", phone: "+964 751 400 1111", verified: true, date: "2026-03-04", views: 380, agencyId: 104, staffId: "d2", staffName: "رووناک" },
  { id: 405, type: "house", purpose: "sale", condition: "new", titleKu: "خانووی نوێ — زاخۆ", titleEn: "New House Zakho", priceIQD: 240000000, priceUSD: 183000, area: 220, bedrooms: 4, bathrooms: 2, governorate: "duhok", city: "zakho", neighborhood: "center", amenities: ["garden", "parking"], images: ["🏠"], boosted: false, owner: "عقاراتی دهۆک", phone: "+964 751 400 1111", verified: true, date: "2026-03-05", views: 450, agencyId: 104, staffId: "d3", staffName: "کەیوان" },
  { id: 406, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقەی ٣ ژوورە — دهۆک نوێ", titleEn: "3-BR New Duhok", priceIQD: 165000000, priceUSD: 126000, area: 150, bedrooms: 3, bathrooms: 2, governorate: "duhok", city: "duhok_city", neighborhood: "center", amenities: ["elevator", "parking", "security"], images: ["🏢"], boosted: true, boostExpiry: "2026-03-30", owner: "عقاراتی دهۆک", phone: "+964 751 400 1111", verified: true, date: "2026-03-06", views: 590, agencyId: 104, staffId: "d4", staffName: "ئەڤین" },
  { id: 407, type: "house", purpose: "rent", condition: "used", titleKu: "خانوو بۆ کرێ — دهۆک", titleEn: "House Rent Duhok", priceIQD: 2000000, area: 160, bedrooms: 3, bathrooms: 2, governorate: "duhok", city: "duhok_city", neighborhood: "center", amenities: ["garden"], images: ["🏠"], boosted: false, owner: "عقاراتی دهۆک", phone: "+964 751 400 1111", verified: true, date: "2026-03-07", views: 175, agencyId: 104, staffId: "d4", staffName: "ئەڤین" },

  // === Posts for ئاجێنسی هەولێری نوێ (agency5) ===
  { id: 501, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقەی لوکس — ئەنکاوا", titleEn: "Luxury Apt Ankawa", priceIQD: 250000000, priceUSD: 190000, area: 200, bedrooms: 3, bathrooms: 3, governorate: "erbil", city: "erbil_city", neighborhood: "ankawa", amenities: ["pool", "gym", "parking", "elevator", "security"], images: ["🏢"], boosted: true, boostExpiry: "2026-04-01", owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 1111", verified: true, date: "2026-03-01", views: 1450, agencyId: 105, staffId: "n1", staffName: "ئاڤان" },
  { id: 502, type: "villa", purpose: "sale", condition: "new", titleKu: "ڤیلا — ئیتالی ڤیلەیج", titleEn: "Villa Italian Village", priceIQD: 750000000, priceUSD: 572000, area: 500, bedrooms: 5, bathrooms: 5, governorate: "erbil", city: "erbil_city", neighborhood: "empire", amenities: ["pool", "garden", "parking", "security", "gym"], images: ["🏡"], boosted: true, boostExpiry: "2026-04-05", owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 1111", verified: true, date: "2026-03-01", views: 2100, agencyId: 105, staffId: "n1", staffName: "ئاڤان" },
  { id: 503, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقە — ئازادی", titleEn: "Apt Azadi Complex", priceIQD: 180000000, priceUSD: 137000, area: 160, bedrooms: 3, bathrooms: 2, governorate: "erbil", city: "erbil_city", neighborhood: "azadi", amenities: ["parking", "elevator", "gym"], images: ["🏢"], boosted: false, owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 1111", verified: true, date: "2026-03-02", views: 680, agencyId: 105, staffId: "n2", staffName: "لوقمان" },
  { id: 504, type: "house", purpose: "sale", condition: "new", titleKu: "خانووی نوێ — ئەنکاوا", titleEn: "New House Ankawa", priceIQD: 390000000, priceUSD: 297000, area: 300, bedrooms: 4, bathrooms: 3, governorate: "erbil", city: "erbil_city", neighborhood: "ankawa", amenities: ["garden", "parking", "security"], images: ["🏠"], boosted: false, owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 1111", verified: true, date: "2026-03-03", views: 870, agencyId: 105, staffId: "n2", staffName: "لوقمان" },
  { id: 505, type: "apartment", purpose: "rent", condition: "used", titleKu: "شوقە کرێ — ئازادی", titleEn: "Apt Rent Azadi", priceIQD: 1800000, area: 130, bedrooms: 2, bathrooms: 2, governorate: "erbil", city: "erbil_city", neighborhood: "azadi", amenities: ["parking", "elevator"], images: ["🏘️"], boosted: false, owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 2222", verified: true, date: "2026-03-04", views: 340, agencyId: 105, staffId: "n3", staffName: "دیلان" },
  { id: 506, type: "villa", purpose: "rent", condition: "used", titleKu: "ڤیلا بۆ کرێ — ئەنکاوا", titleEn: "Villa Rent Ankawa", priceIQD: 5000000, area: 350, bedrooms: 4, bathrooms: 3, governorate: "erbil", city: "erbil_city", neighborhood: "ankawa", amenities: ["garden", "parking", "pool"], images: ["🏡"], boosted: false, owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 2222", verified: true, date: "2026-03-05", views: 620, agencyId: 105, staffId: "n3", staffName: "دیلان" },
  { id: 507, type: "land", purpose: "sale", condition: "new", titleKu: "زەوی — ئەنکاوا نوێ", titleEn: "Land New Ankawa", priceIQD: 340000000, priceUSD: 259000, area: 800, governorate: "erbil", city: "erbil_city", neighborhood: "ankawa", images: ["🌿"], boosted: true, boostExpiry: "2026-03-28", owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 3333", verified: true, date: "2026-03-06", views: 950, agencyId: 105, staffId: "n4", staffName: "کوردۆ" },
  { id: 508, type: "apartment", purpose: "sale", condition: "new", titleKu: "شوقەی ٢ ژوورە — ئازادی", titleEn: "2-BR Azadi", priceIQD: 140000000, priceUSD: 107000, area: 115, bedrooms: 2, bathrooms: 1, governorate: "erbil", city: "erbil_city", neighborhood: "azadi", amenities: ["elevator", "parking"], images: ["🏢"], boosted: false, owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 3333", verified: true, date: "2026-03-07", views: 290, agencyId: 105, staffId: "n5", staffName: "زریان" },
  { id: 509, type: "house", purpose: "sale", condition: "new", titleKu: "خانووی گچک — ئیتالی", titleEn: "Small House Italian Village", priceIQD: 310000000, priceUSD: 236000, area: 220, bedrooms: 3, bathrooms: 2, governorate: "erbil", city: "erbil_city", neighborhood: "empire", amenities: ["garden", "parking", "security"], images: ["🏠"], boosted: false, owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 3333", verified: true, date: "2026-03-08", views: 415, agencyId: 105, staffId: "n6", staffName: "شیلان" },
  { id: 510, type: "apartment", purpose: "rent", condition: "new", titleKu: "شوقەی نوێ بۆ کرێ — ئەنکاوا", titleEn: "New Apt Rent Ankawa", priceIQD: 2200000, area: 145, bedrooms: 2, bathrooms: 2, governorate: "erbil", city: "erbil_city", neighborhood: "ankawa", amenities: ["parking", "elevator", "gym"], images: ["🏢"], boosted: false, owner: "عقاراتی هەولێری نوێ", phone: "+964 750 600 1111", verified: true, date: "2026-03-09", views: 180, agencyId: 105, staffId: "n6", staffName: "شیلان" },
];

// Sample agencies & companies for ads
const EXTRA_BUSINESSES = [
  {
    id: "agency3", type: "agency", name: { ku: "عقاراتی کرکووک", ar: "وكالة كركوك", en: "Kirkuk Agency" },
    governorate: "kirkuk", logo: "🏡", posts: 18, totalViews: 4120, planActive: true,
    address: { ku: "کرکووک — شەقامی ئاتاتورک", ar: "كركوك — شارع أتاتورك", en: "Kirkuk — Ataturk St" },
    phone: "+964 750 200 3333",
    website: "https://kirkuk-agency.com",
    establishedYear: "2014",
    numEmployees: "١٠-٢٠",
    description: { ku: "عقاراتی کرکووک یەکێکە لە پێشەنگترین کۆمپانیاکانی مولک لە کرکووک. تیمێکی شارەزاو پیشەیی هەیە کە هەموو جۆرێک لە مولک دابین دەکات.", ar: "وكالة كركوك من أرسخ وكالات العقارات في المدينة.", en: "Kirkuk Agency is a leading real estate agency serving buyers and sellers across Kirkuk." },
    social: { instagram: "kirkuk.agency", facebook: "KirkukAgencyIQ", tiktok: "kirkukagency", youtube: "" },
    branches: [
      { id: "kb1", name: { ku: "لقی سەرەکی — کرکووک", en: "Main — Kirkuk" }, address: { ku: "شەقامی ئاتاتورک", en: "Ataturk St" }, phone: "+964 750 200 3333" },
      { id: "kb2", name: { ku: "لقی دبیس", en: "Dibis Branch" }, address: { ku: "دبیس — بازاری سەرەکی", en: "Dibis Main Market" }, phone: "+964 750 200 4444" },
    ],
    staff: [
      { id: "k1", name: "ئاکۆ", role: { ku: "بەڕێوەبەر", en: "Manager" }, avatar: "👨‍💼", properties: 210, phone: "+964 750 200 1111", branchId: "kb1", agencyId: "agency3", agencyName: { ku: "عقاراتی کرکووک", en: "Kirkuk Aqarat" } },
      { id: "k2", name: "بینا", role: { ku: "راوێژکار", en: "Advisor" }, avatar: "👩‍💼", properties: 143, phone: "+964 750 200 2222", branchId: "kb1", agencyId: "agency3", agencyName: { ku: "عقاراتی کرکووک", en: "Kirkuk Aqarat" } },
      { id: "k3", name: "ڕاژان", role: { ku: "راوێژکارە", en: "Advisor" }, avatar: "👩‍💻", properties: 97, phone: "+964 750 200 5555", branchId: "kb1", agencyId: "agency3", agencyName: { ku: "عقاراتی کرکووک", en: "Kirkuk Aqarat" } },
      { id: "k4", name: "سالار", role: { ku: "راوێژکار", en: "Advisor" }, avatar: "👨‍💻", properties: 68, phone: "+964 750 200 6666", branchId: "kb2", agencyId: "agency3", agencyName: { ku: "عقاراتی کرکووک", en: "Kirkuk Aqarat" } },
    ],
  },
  {
    id: "agency4", type: "agency", name: { ku: "عقاراتی دهۆک", ar: "وكالة دهوك", en: "Duhok Agency" },
    governorate: "duhok", logo: "🏘️", posts: 14, totalViews: 6780, planActive: true,
    address: { ku: "دهۆک — کارۆخی", ar: "دهوك — كاروخي", en: "Duhok — Karukhi" },
    phone: "+964 751 400 1111",
    website: "https://duhok-realestate.com",
    establishedYear: "2017",
    numEmployees: "٥-١٠",
    description: { ku: "عقاراتی دهۆک متمانەی خۆی لە بازاری مولکی دهۆک دروست کردووە. لە ساڵی ٢٠١٧ دامەزراوە و بە ئامانجی خزمەتکردنی باشتر بە خۆجێیەکانی دهۆک.", ar: "وكالة دهوك تخدم سوق العقارات في المحافظة منذ 2017.", en: "Duhok Agency has built a strong reputation in the local market since 2017." },
    social: { instagram: "duhok.agency", facebook: "DuhokAgencyOfficial", tiktok: "", youtube: "DuhokAgency" },
    branches: [
      { id: "db1", name: { ku: "لقی سەرەکی — دهۆک", en: "Main — Duhok" }, address: { ku: "کارۆخی — نزیک پارک", en: "Karukhi near Park" }, phone: "+964 751 400 1111" },
    ],
    staff: [
      { id: "d1", name: "شەهاب", role: { ku: "بەڕێوەبەر", en: "Manager" }, avatar: "👨‍💼", properties: 156, phone: "+964 751 400 2222", branchId: "db1", agencyId: "agency4", agencyName: { ku: "عقاراتی دهۆک", en: "Duhok Aqarat" } },
      { id: "d2", name: "رووناک", role: { ku: "راوێژکارە", en: "Advisor" }, avatar: "👩‍💼", properties: 88, phone: "+964 751 400 3333", branchId: "db1", agencyId: "agency4", agencyName: { ku: "عقاراتی دهۆک", en: "Duhok Aqarat" } },
      { id: "d3", name: "کەیوان", role: { ku: "راوێژکار", en: "Advisor" }, avatar: "👨‍💻", properties: 71, phone: "+964 751 400 4444", branchId: "db1", agencyId: "agency4", agencyName: { ku: "عقاراتی دهۆک", en: "Duhok Aqarat" } },
      { id: "d4", name: "ئەڤین", role: { ku: "راوێژکارە", en: "Advisor" }, avatar: "👩‍💻", properties: 44, phone: "+964 751 400 5555", branchId: "db1", agencyId: "agency4", agencyName: { ku: "عقاراتی دهۆک", en: "Duhok Aqarat" } },
    ],
  },
  {
    id: "agency5", type: "agency", name: { ku: "عقاراتی هەولێری نوێ", ar: "وكالة أربيل الجديدة", en: "New Erbil Agency" },
    governorate: "erbil", logo: "🌆", posts: 22, totalViews: 8900, planActive: true,
    address: { ku: "هەولێر — ئەنکاوا", ar: "أربيل — عينكاوا", en: "Erbil — Ankawa" },
    phone: "+964 750 600 1111",
    website: "https://newerbil-agency.iq",
    establishedYear: "2019",
    numEmployees: "٢٠-٥٠",
    description: { ku: "عقاراتی هەولێری نوێ یەکێکە لە خێراترین کۆمپانیاکانی مولک لە هەولێر. تیمی گەنج و بەتوانایان بۆ خزمەتکردنت ئامادەن. بە تەکنەلۆژیای نوێ و مەتۆدێکی ئاسانتر مولک دادەنێت.", ar: "وكالة أربيل الجديدة من أسرع الوكالات نمواً في أربيل.", en: "New Erbil Agency is one of the fastest growing real estate agencies in Erbil, combining technology with local expertise." },
    social: { instagram: "newerbil_agency", facebook: "NewErbilAgency", tiktok: "newerbil", youtube: "NewErbilAgency" },
    branches: [
      { id: "nb1", name: { ku: "لقی ئەنکاوا", en: "Ankawa Branch" }, address: { ku: "ئەنکاوا — شەقامی سەرەکی", en: "Ankawa Main St" }, phone: "+964 750 600 1111" },
      { id: "nb2", name: { ku: "لقی ئازادی", en: "Azadi Branch" }, address: { ku: "کۆمەڵگای ئازادی", en: "Azadi Complex" }, phone: "+964 750 600 2222" },
      { id: "nb3", name: { ku: "لقی ئیتالی ڤیلەیج", en: "Italian Village Branch" }, address: { ku: "ئیتالی ڤیلەیج", en: "Italian Village" }, phone: "+964 750 600 3333" },
    ],
    staff: [
      { id: "n1", name: "ئاڤان", role: { ku: "بەڕێوەبەر", en: "Manager" }, avatar: "👩‍💼", properties: 310, phone: "+964 750 600 4444", branchId: "nb1", agencyId: "agency5", agencyName: { ku: "عقاراتی هەولێری نوێ", en: "New Erbil Aqarat" } },
      { id: "n2", name: "لوقمان", role: { ku: "راوێژکار", en: "Advisor" }, avatar: "👨‍💼", properties: 187, phone: "+964 750 600 5555", branchId: "nb1", agencyId: "agency5", agencyName: { ku: "عقاراتی هەولێری نوێ", en: "New Erbil Aqarat" } },
      { id: "n3", name: "دیلان", role: { ku: "راوێژکارە", en: "Advisor" }, avatar: "👩‍💻", properties: 142, phone: "+964 750 600 6666", branchId: "nb2", agencyId: "agency5", agencyName: { ku: "عقاراتی هەولێری نوێ", en: "New Erbil Aqarat" } },
      { id: "n4", name: "کوردۆ", role: { ku: "راوێژکار", en: "Advisor" }, avatar: "👨‍💻", properties: 98, phone: "+964 750 600 7777", branchId: "nb2", agencyId: "agency5", agencyName: { ku: "عقاراتی هەولێری نوێ", en: "New Erbil Aqarat" } },
      { id: "n5", name: "زریان", role: { ku: "راوێژکارە", en: "Advisor" }, avatar: "👩‍💼", properties: 76, phone: "+964 750 600 8888", branchId: "nb3", agencyId: "agency5", agencyName: { ku: "عقاراتی هەولێری نوێ", en: "New Erbil Aqarat" } },
      { id: "n6", name: "شیلان", role: { ku: "راوێژکارە", en: "Advisor" }, avatar: "👩‍💼", properties: 54, phone: "+964 750 600 9999", branchId: "nb3", agencyId: "agency5", agencyName: { ku: "عقاراتی هەولێری نوێ", en: "New Erbil Aqarat" } },
    ],
  },
];

const SAMPLE_BUSINESSES = [
  {
    id: "agency1", type: "agency", name: { ku: "عقاراتی هەولێر", ar: "وكالة أربيل", en: "Erbil Agency" },
    governorate: "erbil", logo: "🏠", posts: 12, totalViews: 3350, planActive: true,
    address: { ku: "هەولێر — ١٠٠ مەتری", ar: "أربيل — شارع ١٠٠ متر", en: "Erbil — 100m Street" },
    phone: "+964 750 111 2222",
    website: "https://erbil-agency.com",
    establishedYear: "2016",
    numEmployees: "٥-١٠",
    description: { ku: "عقاراتی هەولێر یەکێکە لە باوەڕپێکراوترین کۆمپانیاکانی مولکوملک لە هەولێر. تیمی پیشەیی و شارەزامان ئامادەن بۆ یارمەتیدانت لە کڕین، فرۆشتن و کرێدانی مولک.", ar: "وكالة أربيل من أكثر الوكالات العقارية موثوقية في أربيل.", en: "Erbil Agency is one of the most trusted real estate agencies in Erbil, with a professional team ready to assist in buying, selling and renting." },
    social: { instagram: "erbil.agency", facebook: "ErbilAgencyIQ", tiktok: "", youtube: "" },
    staff: [
      { id: "a1s1", name: "ئارام", role: { ku: "بەڕێوەبەر", en: "Manager" }, avatar: "👨‍💼", properties: 98, phone: "+964 750 100 1111", branchId: null, agencyId: "agency1", agencyName: { ku: "عقاراتی هەولێر", en: "Erbil Aqarat" } },
      { id: "a1s2", name: "هێمن", role: { ku: "راوێژکار", en: "Advisor" }, avatar: "👨‍💻", properties: 74, phone: "+964 750 100 2222", branchId: null, agencyId: "agency1", agencyName: { ku: "عقاراتی هەولێر", en: "Erbil Aqarat" } },
    ],
  },
  {
    id: "agency2", type: "agency", name: { ku: "عقاراتی سلێمانی", ar: "وكالة السليمانية", en: "Sulaymaniyah Agency" },
    governorate: "sulaymaniyah", logo: "🏘️", posts: 10, totalViews: 9330, planActive: true,
    address: { ku: "سلێمانی — سالم ستریت", ar: "السليمانية — شارع سالم", en: "Sulaymaniyah — Salem St" },
    phone: "+964 770 333 4444",
    website: "https://sulaymaniyah-agency.iq",
    establishedYear: "2012",
    numEmployees: "١٠-٢٠",
    description: { ku: "عقاراتی سلێمانی لەسەر بازاری مولکی سلێمانی شارەزایی زۆری هەیە. لە ساڵی ٢٠١٢ دامەزراوە و بەشداری چالاکانەی لە بازاری مولکی ناوچەکەدا کردووە.", ar: "وكالة السليمانية لديها خبرة واسعة في سوق العقارات بالسليمانية منذ عام 2012.", en: "Sulaymaniyah Agency has deep expertise in the local real estate market since 2012." },
    social: { instagram: "sulaymaniyah_agency", facebook: "SulaymaniyahAgency", tiktok: "sulagency", youtube: "" },
    branches: [
      { id: "b1", name: { ku: "لقی سەرەکی — سلێمانی", en: "Main — Sulaymaniyah" }, address: { ku: "سالم ستریت", en: "Salem St" }, phone: "+964 770 333 4444" },
      { id: "b2", name: { ku: "لقی هەولێر", en: "Erbil Branch" }, address: { ku: "١٠٠ مەتری", en: "100m St" }, phone: "+964 750 111 2222" },
    ],
    staff: [
      { id: "s1", name: "توانا", role: { ku: "بەڕێوەبەر", en: "Manager" }, avatar: "👨‍💼", properties: 124, phone: "+964 770 333 4444", branchId: "b1", agencyId: "agency2", agencyName: { ku: "عقاراتی سلێمانی", en: "Sulaymaniyah Aqarat" } },
      { id: "s2", name: "هاوڕێ", role: { ku: "راوێژکار", en: "Advisor" }, avatar: "👨‍💻", properties: 86, phone: "+964 770 333 5555", branchId: "b1", agencyId: "agency2", agencyName: { ku: "عقاراتی سلێمانی", en: "Sulaymaniyah Aqarat" } },
      { id: "s3", name: "شادیە", role: { ku: "راوێژکارە", en: "Advisor" }, avatar: "👩‍💼", properties: 52, phone: "+964 750 111 6666", branchId: "b2", agencyId: "agency2", agencyName: { ku: "عقاراتی سلێمانی", en: "Sulaymaniyah Aqarat" } },
    ],
  },
  {
    id: "comp1", type: "company", name: { ku: "کۆمپانیای دامۆ", ar: "شركة دامو", en: "Damo Company" },
    governorate: "erbil", logo: "🏗️", projects: 3, totalViews: 5200, planActive: true,
    address: { ku: "هەولێر — گوڵان", ar: "أربيل — جولان", en: "Erbil — Gulan" },
    phone: "+964 750 555 6666",
    website: "https://damocompany.iq",
    establishedYear: "2010",
    numEmployees: "٥٠-١٠٠",
    description: { ku: "کۆمپانیای دامۆ یەکێکە لە پێشەنگترین کۆمپانیاکانی بینا و نیشتەجێبوون لە هەرێمی کوردستان. لە سەرەتای دامەزرانمانەوە، ئامانجمان ئەوە بووە کە گەشەپێدانی بالای کواڵیتی بۆ خانەوادەکانی کوردستان بدەین.", ar: "شركة دامو من الشركات الرائدة في مجال التطوير العقاري في إقليم كردستان.", en: "Damo Company is one of the leading real estate development companies in Kurdistan Region, committed to delivering high-quality residential projects." },
    social: { instagram: "damo.company", facebook: "DamoCompanyIQ", tiktok: "damocompany", youtube: "" },
  },
  {
    id: "comp2", type: "company", name: { ku: "کۆمپانیای ئاشتی", ar: "شركة آشتي", en: "Ashti Company" },
    governorate: "sulaymaniyah", logo: "🏢", projects: 2, totalViews: 2800, planActive: true,
    address: { ku: "سلێمانی — باخی شاری", ar: "السليمانية — باخ شاري", en: "Sulaymaniyah — Bakhi Shari" },
    phone: "+964 770 777 8888",
    website: "https://ashticompany.com",
    establishedYear: "2015",
    numEmployees: "٢٠-٥٠",
    description: { ku: "کۆمپانیای ئاشتی بۆ پرۆژەکانی نیشتەجێبوونی نوێ و لوکسی لە سلێمانی دروستی دەکات. دیزاینی ئەمریکی و یۆروپی لە پرۆژەکانی تێدایە.", ar: "شركة آشتي متخصصة في مشاريع السكن الفاخر في السليمانية.", en: "Ashti Company specializes in modern and luxury residential projects in Sulaymaniyah." },
    social: { instagram: "ashti.company", facebook: "AshtiCompanySulaymaniyah", tiktok: "", youtube: "AshtiCompany" },
  },
  {
    id: "comp3", type: "company", name: { ku: "کۆمپانیای نەوڕۆز", ar: "شركة نوروز", en: "Nawroz Company" },
    governorate: "duhok", logo: "🏙️", projects: 1, totalViews: 1500, planActive: true,
    address: { ku: "دهۆک — ماسیکی", ar: "دهوك — ماسيكي", en: "Duhok — Masike" },
    phone: "+964 751 999 0000",
    website: "",
    establishedYear: "2018",
    numEmployees: "١٠-٢٠",
    description: { ku: "کۆمپانیای نەوڕۆز بۆ دروستکردنی خانووبەرەی کواڵیتی بۆ خانەوادەی دهۆکییەکان تایبەت دەکرێت. پرۆژەکانی لە شوێنی باشی شار و خزمەتگوزاریەکانی باش هەیە.", ar: "شركة نوروز تبني مساكن عالية الجودة في دهوك.", en: "Nawroz Company builds quality residential units in Duhok for local families." },
    social: { instagram: "nawroz.company.duhok", facebook: "", tiktok: "", youtube: "" },
  },
  ...EXTRA_BUSINESSES,
];

// ── FEATURED PROJECTS SLIDER — Admin-controlled only ──
// Admin adds slides via Admin Panel → Featured Projects
// Each slide: { id, image (emoji or URL), title, subtitle, projectId, bgColor }
let FEATURED_SLIDES = [
  { id: "fs1", image: "🏙️", title: "White Towers", subtitle: "سلێمانی — ٢٤٠ یەکە", projectId: "proj1", bgColor: "#1a3a5c" },
  { id: "fs2", image: "🏗️", title: "Titanic Towers", subtitle: "هەولێر — ١٨٠ یەکە", projectId: "proj2", bgColor: "#2d4a1e" },
  { id: "fs3", image: "🌆", title: "Golden Hills", subtitle: "هەولێر — ڤیلا لوکس", projectId: "proj4", bgColor: "#4a2d0a" },
  { id: "fs4", image: "🏢", title: "Sky Garden", subtitle: "سلێمانی — ٣٢٠ یەکە", projectId: "proj5", bgColor: "#1a2a4a" },
  { id: "fs5", image: "🌇", title: "Dream City", subtitle: "دهۆک — ٢٠٠ یەکە", projectId: "proj6", bgColor: "#3a1a4a" },
];

// Admin bridge: sync slides from admin panel
if (typeof window !== "undefined") {
  window.__AQARAT_GET_SLIDES = () => FEATURED_SLIDES;
  window.__AQARAT_SET_SLIDES = (slides) => { FEATURED_SLIDES = slides; };
}

// Sample projects for the "New Projects" section

const SAMPLE_PROJECTS = [
  {
    id: "proj1", name: "White Towers", nameKu: "وایت تاورس", company: "Damo Company", companyId: "comp1",
    companyLogo: "🏢", governorate: "sulaymaniyah", city: "sulaymaniyah_city",
    address: "شەقامی سەرەکی، تەنیشت مۆڵی سلێمانی",
    image: "🏙️",
    images: ["🏙️", "🏢", "🏗️"],
    priceMin: 125000, priceMax: 165000, currency: "USD",
    services: ["pool", "garden", "parking", "elevator", "security", "internet", "electricity24", "generator", "centralAC", "gym"],
    units: 240, availableUnits: 2,
    status: "completed",
    description: "پرۆژەی وایت تاورس یەکێکە لە باشترین پرۆژەکانی نیشتەجێبوون لە سلێمانی. ئەم پرۆژەیە بە بینای دوو بەرز دروست کراوە و هەموو خزمەتگوزاریەکانی نوێی تێدایە. بینایەکان لە قەڵای شار و شوێنی کیشی سلێمانی نزیکن.",
    types: [
      { id: "t1", type: "apartment", nameKu: "شووقەی ئاساییە", area: 120, bedrooms: 2, bathrooms: 2, balconies: 1, price: 125000, floorPlan: null },
      { id: "t2", type: "apartment", nameKu: "شووقەی ڕوکن", area: 180, bedrooms: 3, bathrooms: 3, balconies: 2, price: 165000, floorPlan: null },
    ],
    paymentMethods: {
      cash: true, cashPrice: 125000,
      installment: true, downPayment: 30000,
      installmentPlans: [
        { months: 36, monthly: 2916 },
        { months: 60, monthly: 1583 },
      ],
      bank: true,
    },
    contactPhone: "+9647701234567",
    mapLat: 35.5641, mapLng: 45.4382,
  },
  {
    id: "proj2", name: "Titanic Towers", nameKu: "تایتانیک تاورز", company: "Ashti Company", companyId: "comp2",
    companyLogo: "🏗️", governorate: "sulaymaniyah", city: "sulaymaniyah_city",
    address: "گەڕەکی ئازادی، نزیک پارکی گەشتوگوزار",
    image: "🏢",
    images: ["🏢", "🏗️", "🏘️"],
    priceMin: 95000, priceMax: 180000, currency: "USD",
    services: ["pool", "garden", "security", "centralAC", "elevator", "parking", "gym", "kidsPlayroom", "generator"],
    units: 180, availableUnits: 45,
    status: "under_construction",
    description: "تایتانیک تاورز پرۆژەیەکی نوێیە کە لە قەڵای سلێمانی دروست دەکرێت. بە دیزاینی ئەمریکی و خزمەتگوزاریەکانی پێشکەوتوو. پرۆژەکە لە 2026 تەواو دەبێت.",
    types: [
      { id: "t1", type: "apartment", nameKu: "شووقەی جۆری A", area: 100, bedrooms: 2, bathrooms: 1, balconies: 1, price: 95000, floorPlan: null },
      { id: "t2", type: "apartment", nameKu: "شووقەی جۆری B", area: 150, bedrooms: 3, bathrooms: 2, balconies: 2, price: 140000, floorPlan: null },
      { id: "t3", type: "villa", nameKu: "ڤیلای ڕوکن", area: 220, bedrooms: 4, bathrooms: 3, balconies: 2, price: 180000, floorPlan: null },
    ],
    paymentMethods: {
      cash: true, cashPrice: 95000,
      installment: true, downPayment: 25000,
      installmentPlans: [
        { months: 24, monthly: 2916 },
        { months: 48, monthly: 1458 },
        { months: 72, monthly: 972 },
      ],
      bank: false,
    },
    contactPhone: "+9647501234567",
    mapLat: 35.5689, mapLng: 45.4320,
  },
  {
    id: "proj3", name: "Nawroz Heights", nameKu: "نەورۆز هایتس", company: "Nawroz Company", companyId: "comp3",
    companyLogo: "🌅", governorate: "duhok", city: "duhok_city",
    address: "گەڕەکی باحێزا، نزیک زانکۆی دهۆک",
    image: "🏗️",
    images: ["🏗️", "🏘️"],
    priceMin: 85000, priceMax: 150000, currency: "USD",
    services: ["parking", "garden", "elevator", "security", "internet", "water24"],
    units: 120, availableUnits: 80,
    status: "under_construction",
    description: "نەورۆز هایتس پرۆژەیەکی نیشتەجێبوونییە لە دهۆک. بە دیزاینی کلاسیکی و شوێنێکی سەرسوور.",
    types: [
      { id: "t1", type: "apartment", nameKu: "شووقەی گچک", area: 90, bedrooms: 2, bathrooms: 1, balconies: 1, price: 85000, floorPlan: null },
      { id: "t2", type: "apartment", nameKu: "شووقەی گەورە", area: 140, bedrooms: 3, bathrooms: 2, balconies: 1, price: 150000, floorPlan: null },
    ],
    paymentMethods: {
      cash: true, cashPrice: 85000,
      installment: true, downPayment: 20000,
      installmentPlans: [{ months: 48, monthly: 1354 }],
      bank: true,
    },
    contactPhone: "+9647401234567",
    mapLat: 36.8640, mapLng: 42.9826,
  },
  {
    id: "proj4", name: "Dream City", nameKu: "دریم سیتی", company: "Dream Group",
    companyLogo: "✨", governorate: "erbil", city: "erbil_city",
    address: "شەقامی ئینقلاب، نزیک مۆڵی ئەربیل",
    image: "✨",
    images: ["✨", "🏡", "🌟"],
    priceMin: 150000, priceMax: 350000, currency: "USD",
    services: ["pool", "garden", "parking", "security", "elevator", "centralAC", "gym", "kidsPlayroom", "solar", "internet", "electricity24"],
    units: 500, availableUnits: 120,
    status: "completed",
    description: "دریم سیتی گەورەترین و باشترین پرۆژەی نیشتەجێبوون لە هەرێمی کوردستانە. ئەم پرۆژەیە هەموو تاسیلاتەکانی ژیانی مۆدێرنی تێدایە و شوێنێکی تایبەتیی هەیە بۆ هەر خانەوادەیەک.",
    types: [
      { id: "t1", type: "apartment", nameKu: "شووقەی ستاندارد", area: 130, bedrooms: 2, bathrooms: 2, balconies: 1, price: 150000, floorPlan: null },
      { id: "t2", type: "apartment", nameKu: "شووقەی پریمیوم", area: 200, bedrooms: 3, bathrooms: 3, balconies: 2, price: 230000, floorPlan: null },
      { id: "t3", type: "villa", nameKu: "ڤیلای لوکس", area: 350, bedrooms: 5, bathrooms: 4, balconies: 3, price: 350000, floorPlan: null },
    ],
    paymentMethods: {
      cash: true, cashPrice: 150000,
      installment: true, downPayment: 40000,
      installmentPlans: [
        { months: 36, monthly: 3055 },
        { months: 60, monthly: 1833 },
        { months: 84, monthly: 1309 },
      ],
      bank: true,
    },
    contactPhone: "+9647601234567",
    mapLat: 36.1901, mapLng: 44.0091,
  },
  {
    id: "proj4", name: "Golden Hills", nameKu: "گۆڵدن هیلز", company: "Damo Company", companyId: "comp1",
    companyLogo: "🏗️", governorate: "erbil", city: "erbil_city",
    address: "کۆمەڵگای ئازادی، نزیک پارکی ئازادی",
    image: "🏡", images: ["🏡", "🌿", "🏊"],
    priceMin: 200000, priceMax: 450000, currency: "USD",
    services: ["pool", "garden", "parking", "elevator", "security", "internet", "electricity24", "generator", "centralAC", "gym", "kidsPlayroom"],
    units: 80, availableUnits: 35,
    status: "under_construction",
    description: "گۆڵدن هیلز پرۆژەیەکی ڤیلای لوکسییە لە هەولێر. هەر ڤیلایەک بە باخچەی تایبەت، پووڵ، و پارکینگی دوو ئۆتۆمبێل دروست کراوە. ئامادەبوون لە کۆتایی ٢٠٢٦.",
    types: [
      { id: "t1", type: "villa", nameKu: "ڤیلای ٣ ژووره", area: 250, bedrooms: 3, bathrooms: 3, balconies: 2, price: 200000, floorPlan: null },
      { id: "t2", type: "villa", nameKu: "ڤیلای ٤ ژووره", area: 350, bedrooms: 4, bathrooms: 4, balconies: 3, price: 320000, floorPlan: null },
      { id: "t3", type: "villa", nameKu: "ڤیلای لوکس ٥ ژووره", area: 500, bedrooms: 5, bathrooms: 5, balconies: 4, price: 450000, floorPlan: null },
    ],
    paymentMethods: {
      cash: true, cashPrice: 200000,
      installment: true, downPayment: 60000,
      installmentPlans: [
        { months: 24, monthly: 5833 },
        { months: 48, monthly: 2916 },
        { months: 60, monthly: 2333 },
      ],
      bank: true,
    },
    contactPhone: "+9647501111222",
    mapLat: 36.1975, mapLng: 44.0050,
  },
  {
    id: "proj5", name: "Sky Garden Residences", nameKu: "سکای گاردن", company: "Ashti Company", companyId: "comp2",
    companyLogo: "🏢", governorate: "sulaymaniyah", city: "sulaymaniyah_city",
    address: "گەڕەکی بەختیاری، نزیک مۆڵی فامیلی",
    image: "🏢", images: ["🏢", "🌆", "🏗️", "🌳"],
    priceMin: 80000, priceMax: 160000, currency: "USD",
    services: ["pool", "garden", "parking", "elevator", "security", "internet", "gym", "kidsPlayroom", "generator", "centralAC"],
    units: 320, availableUnits: 110,
    status: "under_construction",
    description: "سکای گاردن پرۆژەیەکی گەورەیە کە لە ٤ بینای بەرز پێکدێت. هەر شووقەیەک بە دیزاینی نوێ و منظەرەی شاری سلێمانی دروست کراوە. پرۆژەکە لە ٢٠٢٧ تەواو دەبێت.",
    types: [
      { id: "t1", type: "apartment", nameKu: "شووقەی ١ ژووره", area: 75, bedrooms: 1, bathrooms: 1, balconies: 1, price: 80000, floorPlan: null },
      { id: "t2", type: "apartment", nameKu: "شووقەی ٢ ژووره", area: 110, bedrooms: 2, bathrooms: 2, balconies: 1, price: 110000, floorPlan: null },
      { id: "t3", type: "apartment", nameKu: "شووقەی ٣ ژووره پرێمیەم", area: 160, bedrooms: 3, bathrooms: 2, balconies: 2, price: 160000, floorPlan: null },
    ],
    paymentMethods: {
      cash: true, cashPrice: 80000,
      installment: true, downPayment: 20000,
      installmentPlans: [
        { months: 36, monthly: 1666 },
        { months: 60, monthly: 999 },
        { months: 84, monthly: 714 },
        { months: 120, monthly: 499 },
      ],
      bank: true,
    },
    contactPhone: "+9647701112233",
    mapLat: 35.5720, mapLng: 45.4350,
  },
  {
    id: "proj6", name: "Dream City", nameKu: "دریم سیتی", company: "Nawroz Company", companyId: "comp3",
    companyLogo: "🌅", governorate: "duhok", city: "duhok_city",
    address: "زاخۆ ستریت، تەنیشت زانکۆی دینییەکان",
    image: "🌇", images: ["🌇", "🏘️", "🌿", "🏡"],
    priceMin: 65000, priceMax: 120000, currency: "USD",
    services: ["parking", "garden", "security", "internet", "water24", "electricity24", "generator"],
    units: 200, availableUnits: 145,
    status: "under_construction",
    description: "دریم سیتی پرۆژەیەکی نیشتەجێبوونی بەرفراوانییە لە دهۆک. ئامانجی ئەمە دابینکردنی خانووبەرەی کواڵیتی و بە نرخی گونجاو بۆ خانەوادەی دهۆکییەکانە.",
    types: [
      { id: "t1", type: "apartment", nameKu: "شووقەی گچک", area: 85, bedrooms: 2, bathrooms: 1, balconies: 1, price: 65000, floorPlan: null },
      { id: "t2", type: "apartment", nameKu: "شووقەی مامناوەند", area: 120, bedrooms: 3, bathrooms: 2, balconies: 1, price: 90000, floorPlan: null },
      { id: "t3", type: "house", nameKu: "خانووی تایبەت", area: 180, bedrooms: 4, bathrooms: 2, balconies: 2, price: 120000, floorPlan: null },
    ],
    paymentMethods: {
      cash: true, cashPrice: 65000,
      installment: true, downPayment: 15000,
      installmentPlans: [
        { months: 36, monthly: 1388 },
        { months: 60, monthly: 833 },
        { months: 84, monthly: 595 },
      ],
      bank: false,
    },
    contactPhone: "+9647511234567",
    mapLat: 36.8670, mapLng: 42.9820,
  },
  {
    id: "proj7", name: "Royal Park", nameKu: "رۆیال پارک", company: "Damo Company", companyId: "comp1",
    companyLogo: "🏗️", governorate: "erbil", city: "erbil_city",
    address: "رووستام آغا، نزیک ئایکیا",
    image: "🏙️", images: ["🏙️", "🏊", "🌳", "🏋️"],
    priceMin: 150000, priceMax: 280000, currency: "USD",
    services: ["pool", "garden", "parking", "elevator", "security", "internet", "electricity24", "generator", "centralAC", "gym", "kidsPlayroom", "mosque"],
    units: 450, availableUnits: 0,
    status: "completed",
    description: "رۆیال پارک یەکێکە لە باشترین و گەورەترین پرۆژەکانی نیشتەجێبوون لە هەولێر. پرۆژەکە بەتەواوی تەواو بووە و هەموو یەکەکانی فرۆشراون. بینایەکانی لوکسی تێدایە لەگەڵ هەموو خزمەتگوزاریەکان.",
    types: [
      { id: "t1", type: "apartment", nameKu: "شووقەی ستاندارد", area: 130, bedrooms: 2, bathrooms: 2, balconies: 1, price: 150000, floorPlan: null },
      { id: "t2", type: "apartment", nameKu: "شووقەی لوکس", area: 190, bedrooms: 3, bathrooms: 3, balconies: 2, price: 220000, floorPlan: null },
      { id: "t3", type: "penthouse", nameKu: "پێنت هاوس", area: 280, bedrooms: 4, bathrooms: 4, balconies: 3, price: 280000, floorPlan: null },
    ],
    paymentMethods: {
      cash: true, cashPrice: 150000,
      installment: false, downPayment: 0,
      installmentPlans: [],
      bank: true,
    },
    contactPhone: "+9647501234999",
    mapLat: 36.2010, mapLng: 44.0120,
  },
];

const formatPrice = (price, currency) => {
  if (currency === "IQD") {
    return price.toLocaleString("en") + " IQD";
  }
  return "$" + price.toLocaleString("en");
};

// Icons as SVG components
const Icons = {
  Home: () => (
    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  Search: () => (
    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  Plus: () => (
    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" viewBox="0 0 24 24">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  User: () => (
    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Star: () => (
    <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  ),
  Heart: ({ filled }) => (
    <svg width="20" height="20" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  ),
  Phone: () => (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  ),
  MapPin: () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  ),
  Bed: () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>
    </svg>
  ),
  Bath: () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1z"/><path d="M6 12V5a2 2 0 0 1 2-2h3v2.25"/>
    </svg>
  ),
  Maximize: () => (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
    </svg>
  ),
  Check: () => (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  Shield: () => (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  Camera: () => (
    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>
    </svg>
  ),
  Zap: () => (
    <svg width="20" height="20" fill="currentColor" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
  ArrowLeft: () => (
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
    </svg>
  ),
  Share: () => (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
    </svg>
  ),
  Globe: () => (
    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
    </svg>
  ),
  ClipboardList: () => (
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="12" y2="18"/><path d="M10 2v2h4V2"/>
    </svg>
  ),
  X: () => (
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Crown: () => (
    <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
      <path d="M2 20h20L19 8l-5 6-2-8-2 8-5-6z"/>
    </svg>
  ),
  Image: () => (
    <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
    </svg>
  ),
};

// Toast notification
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div style={{
      position: "fixed", top: 60, left: "50%", transform: "translateX(-50%)",
      background: type === "success" ? "#059669" : type === "error" ? "#dc2626" : "#d97706",
      color: "#fff", padding: "12px 24px", borderRadius: 12, fontSize: 14, fontWeight: 600,
      zIndex: 9999, boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
      animation: "slideDown 0.3s ease",
    }}>
      {message}
    </div>
  );
};

function ProjectDetail({ proj, lang, isRTL, colors, t, projTab, setProjTab, projImgIdx, setProjImgIdx, onClose, LOCATIONS, getLocName, Icons, onGoToCompany }) {
  const AMENITY_MAP = {
    pool: { ku: "مەلەوانگە", icon: "🏊" }, garden: { ku: "باخچە", icon: "🌿" },
    parking: { ku: "پارکینگ", icon: "🅿️" }, elevator: { ku: "ئەسانسێر", icon: "🛗" },
    security: { ku: "پاسەوانی", icon: "🔐" }, internet: { ku: "ئەنتەرنێت", icon: "🌐" },
    electricity24: { ku: "کارەبی ٢٤ کاتژمێری", icon: "⚡" },
    generator: { ku: "موبەریدە", icon: "🔋" }, centralAC: { ku: "دەکتی موبەریدە", icon: "❄️" },
    gym: { ku: "جیم", icon: "💪" }, kidsPlayroom: { ku: "هۆڵی یاری منداڵان", icon: "🎮" },
    solar: { ku: "سیستەمی خۆر", icon: "☀️" }, water24: { ku: "٢٤ کاتژمێر ئاو", icon: "🚰" },
    balcony: { ku: "باڵکۆن", icon: "🏠" }, storage: { ku: "کۆگا", icon: "📦" },
    market: { ku: "مارکێت", icon: "🛒" }, shops: { ku: "فرۆشگا", icon: "🏪" },
    school: { ku: "قوتابخانە", icon: "🏫" }, moroccanCeiling: { ku: "سەقفی مەغریبی", icon: "✨" },
    doubleGlazing: { ku: "پەنجەرەی دەبڵ جام", icon: "🪟" },
    maintenance: { ku: "چاككردنەوە", icon: "🔧" }, wardrobe: { ku: "ژووری جل", icon: "👔" },
    nursery: { ku: "دایەنگە", icon: "🍼" }, kidsGarden: { ku: "باخچەی ساوایان", icon: "🎠" },
    smartElec: { ku: "کارەبای زیرەک", icon: "💡" }, heatInsulation: { ku: "دابرینی گەرمی", icon: "🏗️" },
    waterSystem: { ku: "سیستەمی ئاودان", icon: "💧" }, separateKitchen: { ku: "مەتبەخی جیا", icon: "🍳" },
    airExchange: { ku: "هەوا گۆرکێ", icon: "💨" }, underfloorHeat: { ku: "زۆنی زێر", icon: "🌡️" },
    streetLights: { ku: "رووناکی شەقام", icon: "🏮" }, garbageSystem: { ku: "زبڵدان", icon: "🗑️" },
  };

  const statusInfo = {
    completed: { ku: "تەواوبووە", color: "#10B981", bg: "#10B98115" },
    under_construction: { ku: "لەژێر کارکردندایە", color: "#F59E0B", bg: "#F59E0B15" },
    pre_sale: { ku: "پێشفرۆشتن", color: "#6366F1", bg: "#6366F115" },
  };
  const st = statusInfo[proj.status] || statusInfo.under_construction;
  const imgs = proj.images || (proj.image ? [proj.image] : []);

  return (
    <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 1150, maxWidth: 430, margin: "0 auto", overflowY: "auto", direction: t.dir }}>

      {/* ── Hero Image Carousel ── */}
      <div style={{ position: "relative", height: 280, background: "#111", overflow: "hidden", flexShrink: 0 }}>
        {imgs.length > 0 ? imgs.map((src, i) => (
          <div key={i} style={{
            position: "absolute", inset: 0, transition: "opacity 0.4s", opacity: projImgIdx === i ? 1 : 0,
            backgroundImage: typeof src === "string" && src.startsWith("http") ? `url(${src})` : undefined,
            backgroundSize: "cover", backgroundPosition: "center",
            fontSize: 80, display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {!(typeof src === "string" && src.startsWith("http")) && src}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 100%)" }} />
          </div>
        )) : (
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${colors.primary}30, ${colors.secondary}20)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72 }}>🏗️</div>
        )}

        {/* Back */}
        <button onClick={onClose} style={{ position: "absolute", top: 14, [isRTL ? "right" : "left"]: 14, zIndex: 10, width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 12px rgba(0,0,0,0.2)" }}>
          <Icons.ArrowLeft style={{ width: 18, height: 18, color: colors.primary }} />
        </button>

        {/* Actions */}
        <div style={{ position: "absolute", top: 14, [isRTL ? "left" : "right"]: 14, zIndex: 10, display: "flex", gap: 8 }}>
          <button style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <Icons.Heart style={{ width: 18, height: 18, color: "#dc2626" }} />
          </button>
          <button style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <Icons.Share style={{ width: 18, height: 18, color: colors.primary }} />
          </button>
        </div>

        {/* Status + count */}
        <div style={{ position: "absolute", bottom: 14, [isRTL ? "right" : "left"]: 14, zIndex: 10, display: "flex", gap: 8, alignItems: "center" }}>
          {imgs.length > 1 && (
            <div style={{ background: "rgba(0,0,0,0.55)", color: "#fff", padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
              🖼 {projImgIdx + 1}/{imgs.length}
            </div>
          )}
          <div style={{ background: st.color, color: "#fff", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{st.ku}</div>
        </div>

        {/* Dots */}
        {imgs.length > 1 && (
          <div style={{ position: "absolute", bottom: 14, [isRTL ? "left" : "right"]: 14, zIndex: 10, display: "flex", gap: 4 }}>
            {imgs.map((_, i) => (
              <button key={i} onClick={() => setProjImgIdx(i)} style={{ width: projImgIdx === i ? 18 : 6, height: 6, borderRadius: 3, background: projImgIdx === i ? "#fff" : "rgba(255,255,255,0.5)", border: "none", cursor: "pointer", padding: 0, transition: "all 0.3s" }} />
            ))}
          </div>
        )}

        {/* Prev/Next */}
        {imgs.length > 1 && <>
          <button onClick={() => setProjImgIdx(i => (i - 1 + imgs.length) % imgs.length)} style={{ position: "absolute", [isRTL ? "right" : "left"]: 8, top: "50%", transform: "translateY(-50%)", zIndex: 10, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,0.25)", border: "none", color: "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
          <button onClick={() => setProjImgIdx(i => (i + 1) % imgs.length)} style={{ position: "absolute", [isRTL ? "left" : "right"]: 8, top: "50%", transform: "translateY(-50%)", zIndex: 10, width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,0.25)", border: "none", color: "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
        </>}
      </div>

      {/* Thumbnail strip */}
      {imgs.length > 1 && (
        <div style={{ display: "flex", gap: 6, padding: "8px 14px", overflowX: "auto", scrollbarWidth: "none", background: colors.card, borderBottom: `1px solid ${colors.border}` }}>
          {imgs.map((src, i) => (
            <div key={i} onClick={() => setProjImgIdx(i)} style={{
              width: 56, height: 42, borderRadius: 8, flexShrink: 0, cursor: "pointer", overflow: "hidden",
              border: `2px solid ${projImgIdx === i ? colors.primary : "transparent"}`, transition: "border 0.2s",
              backgroundImage: typeof src === "string" && src.startsWith("http") ? `url(${src})` : undefined,
              backgroundSize: "cover", backgroundPosition: "center",
              background: typeof src === "string" && src.startsWith("http") ? undefined : `${colors.primary}15`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
            }}>{!(typeof src === "string" && src.startsWith("http")) && src}</div>
          ))}
        </div>
      )}

      {/* ── Title + Price ── */}
      <div style={{ padding: "16px 18px 10px" }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, color: colors.text, marginBottom: 5, lineHeight: 1.2 }}>
          {lang === "ku" ? (proj.nameKu || proj.name) : proj.name}
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 10 }}>
          <span style={{ fontSize: 13 }}>📍</span>
          <p style={{ fontSize: 13, color: colors.textSecondary }}>
            {proj.city && LOCATIONS[proj.governorate]?.cities?.[proj.city] ? getLocName(LOCATIONS[proj.governorate].cities[proj.city], lang) + "، " : ""}
            {getLocName(LOCATIONS[proj.governorate], lang)}
          </p>
        </div>

        {/* Price card */}
        <div style={{ background: `linear-gradient(135deg, ${colors.primary}08, ${colors.secondary}05)`, borderRadius: 14, padding: "12px 16px", border: `1px solid ${colors.primary}12` }}>
          <p style={{ fontSize: 10, color: colors.textSecondary, fontWeight: 600, marginBottom: 2 }}>{lang === "ku" ? "دەستپێدەکات لە" : "Starting from"}</p>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 26, fontWeight: 900, color: colors.primary }}>${proj.priceMin?.toLocaleString()}</span>
            {proj.priceMax && proj.priceMax !== proj.priceMin && (
              <span style={{ fontSize: 14, color: colors.textSecondary }}>— ${proj.priceMax?.toLocaleString()}</span>
            )}
          </div>
          {proj.types?.length > 0 && (
            <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>
              {proj.types.map(ut => `${ut.area} m²`).filter((v, i, a) => a.indexOf(v) === i).join(" · ")}
            </p>
          )}
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          {[
            { label: lang === "ku" ? "کۆی یەکە" : "Total", val: proj.units || "—", icon: "🏠", color: colors.primary },
            { label: lang === "ku" ? "بەردەست" : "Available", val: proj.availableUnits ?? "—", icon: "✅", color: proj.availableUnits > 0 ? "#10B981" : "#dc2626" },
            { label: lang === "ku" ? "جۆر" : "Types", val: proj.types?.length || 1, icon: "📐", color: colors.secondary },
          ].map((s, i) => (
            <div key={i} style={{ flex: 1, background: colors.card, borderRadius: 12, padding: "10px 6px", textAlign: "center", border: `1px solid ${colors.border}` }}>
              <div style={{ fontSize: 16 }}>{s.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 9, color: colors.textSecondary, marginTop: 1 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", padding: "0 18px", background: colors.bg, borderBottom: `1.5px solid ${colors.border}`, position: "sticky", top: 0, zIndex: 5 }}>
        {[
          { id: "info", ku: "زانیاریەکان" },
          { id: "amenities", ku: "تایبەتمەندی" },
          { id: "payment", ku: "پارەدان" },
          { id: "units", ku: "وردەکاری یەکەکان" },
        ].map(tab => (
          <button key={tab.id} onClick={() => setProjTab(tab.id)} style={{
            flex: 1, padding: "12px 2px", background: "none", border: "none", cursor: "pointer",
            fontSize: 10, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            color: projTab === tab.id ? colors.primary : colors.textSecondary,
            borderBottom: `2.5px solid ${projTab === tab.id ? colors.primary : "transparent"}`,
            transition: "all 0.2s", marginBottom: -1.5,
          }}>{tab.ku}</button>
        ))}
      </div>

      {/* ── Tab Body ── */}
      <div style={{ padding: "18px 18px 120px" }}>

        {/* INFO */}
        {projTab === "info" && (
          <div>
            <div style={{ background: colors.card, borderRadius: 14, padding: "14px 16px", marginBottom: 12, border: `1px solid ${colors.border}` }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: colors.textSecondary, marginBottom: 10 }}>📋 {lang === "ku" ? "زانیاری گشتی" : "General Info"}</p>
              {[
                { label: lang === "ku" ? "حاڵەت" : "Status", val: <span style={{ color: st.color, fontWeight: 700, background: st.bg, padding: "3px 10px", borderRadius: 20, fontSize: 11 }}>{st.ku}</span> },
                { label: lang === "ku" ? "جۆر" : "Type", val: proj.types?.map(ut => ({ apartment: "شووقە", villa: "ڤیلا", house: "خانوو", commercial: "بازرگانی" }[ut.type] || ut.type)).filter((v, i, a) => a.indexOf(v) === i).join("، ") || "—" },
                { label: lang === "ku" ? "ناونیشان" : "Address", val: proj.address || getLocName(LOCATIONS[proj.governorate], lang) },
                proj.contactPhone && { label: lang === "ku" ? "تەلەفۆن" : "Phone", val: <a href={`tel:${proj.contactPhone}`} style={{ color: colors.primary, fontWeight: 700, textDecoration: "none" }} dir="ltr">{proj.contactPhone}</a> },
              ].filter(Boolean).map((row, i, arr) => (
                <div key={i}>
                  {i > 0 && <div style={{ height: 1, background: colors.border, margin: "10px 0" }} />}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 12, color: colors.textSecondary, flexShrink: 0 }}>{row.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: colors.text, textAlign: isRTL ? "left" : "right" }}>{row.val}</span>
                  </div>
                </div>
              ))}
            </div>

            {proj.description && (
              <div style={{ background: colors.card, borderRadius: 14, padding: "14px 16px", marginBottom: 12, border: `1px solid ${colors.border}` }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: colors.textSecondary, marginBottom: 8 }}>📝 {lang === "ku" ? "وەسف و زانیاری" : "Description"}</p>
                <p style={{ fontSize: 13, color: colors.text, lineHeight: 1.7 }}>{proj.description}</p>
              </div>
            )}

            {/* Map placeholder */}
            <div style={{ background: colors.card, borderRadius: 14, overflow: "hidden", marginBottom: 12, border: `1px solid ${colors.border}` }}>
              <div style={{ padding: "12px 16px 8px" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: colors.textSecondary }}>📍 {lang === "ku" ? "نەخشە و شوێنی نزیک" : "Map & Nearby"}</p>
              </div>
              <div style={{ height: 140, background: `linear-gradient(135deg, ${colors.primary}10, ${colors.secondary}08)`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 36 }}>🗺️</span>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>{getLocName(LOCATIONS[proj.governorate], lang)}{proj.address ? ` — ${proj.address}` : ""}</p>
              </div>
              <div style={{ padding: "8px 14px 10px", display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none" }}>
                {["نەخۆشخانە", "مۆڵ و بازار", "قوتابخانە", "پارک", "پوستگا"].map(place => (
                  <span key={place} style={{ flexShrink: 0, background: `${colors.primary}08`, color: colors.primary, padding: "5px 10px", borderRadius: 20, fontSize: 10, fontWeight: 700 }}>{place}</span>
                ))}
              </div>
            </div>

            {/* Company */}
            <div
              onClick={() => proj.companyId && onGoToCompany && onGoToCompany(proj.companyId)}
              style={{
                background: colors.card, borderRadius: 14, padding: "14px 16px",
                border: `1.5px solid ${proj.companyId ? colors.primary + "30" : colors.border}`,
                cursor: proj.companyId ? "pointer" : "default",
                transition: "border 0.2s, background 0.2s",
              }}
            >
              <p style={{ fontSize: 11, fontWeight: 700, color: colors.textSecondary, marginBottom: 10 }}>🏗️ {lang === "ku" ? "ئامادەکراوە لەلایەن" : "Developed by"}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: `${colors.primary}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, border: `1px solid ${colors.primary}20`, flexShrink: 0 }}>
                  {proj.companyLogo || "🏢"}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 800, fontSize: 15, color: proj.companyId ? colors.primary : colors.text }}>{proj.company}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>📍 {getLocName(LOCATIONS[proj.governorate], lang)}</p>
                </div>
                {proj.companyId && (
                  <div style={{ fontSize: 16, color: colors.primary, opacity: 0.7 }}>
                    {isRTL ? "←" : "→"}
                  </div>
                )}
              </div>
              {proj.companyId && (
                <p style={{ fontSize: 10, color: colors.primary, marginTop: 8, fontWeight: 600 }}>
                  {lang === "ku" ? "بینینی پرۆفایلی کۆمپانیا ←" : "View company profile →"}
                </p>
              )}
            </div>
          </div>
        )}

        {/* AMENITIES */}
        {projTab === "amenities" && (
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 14 }}>✨ {lang === "ku" ? "تایبەتمەندی و خزمەتگوزاریەکان" : "Amenities"}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
              {(proj.services || []).map(svc => {
                const am = AMENITY_MAP[svc] || { ku: svc, icon: "✓" };
                return (
                  <div key={svc} style={{ background: colors.card, borderRadius: 12, padding: "12px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, border: `1px solid ${colors.border}`, textAlign: "center" }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: `${colors.primary}10`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19 }}>{am.icon}</div>
                    <span style={{ fontSize: 9, color: colors.text, fontWeight: 600, lineHeight: 1.3 }}>{am.ku}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PAYMENT */}
        {projTab === "payment" && (
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 14 }}>💳 {lang === "ku" ? "شێوازی پارەدان" : "Payment Methods"}</p>
            <div style={{ background: colors.card, borderRadius: 14, overflow: "hidden", border: `1px solid ${colors.border}` }}>
              {[
                proj.paymentMethods?.cash && { label: lang === "ku" ? "نرخی گشتی" : "Cash Price", val: `$${(proj.paymentMethods.cashPrice || proj.priceMin)?.toLocaleString()}`, bold: true },
                proj.paymentMethods?.installment && { label: lang === "ku" ? "پێشەکی" : "Down Payment", val: `$${proj.paymentMethods.downPayment?.toLocaleString()}`, bold: true },
                ...(proj.paymentMethods?.installmentPlans || []).map(pl => ({
                  label: lang === "ku" ? `کاتی تەواوبوونی ${pl.months} مانگ` : `${pl.months}-Month Installment`,
                  val: `$${pl.monthly?.toLocaleString()}`,
                  sub: true,
                })),
                proj.paymentMethods?.bank && { label: lang === "ku" ? "قیستی بانک" : "Bank Installment", val: "✅ " + (lang === "ku" ? "بەردەستە" : "Available"), bold: false },
              ].filter(Boolean).map((row, i, arr) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 16px", borderBottom: i < arr.length - 1 ? `1px solid ${colors.border}` : "none", background: row.sub ? `${colors.primary}03` : "transparent" }}>
                  <span style={{ fontSize: row.sub ? 11 : 13, color: row.sub ? colors.textSecondary : colors.text, [isRTL ? "paddingRight" : "paddingLeft"]: row.sub ? 12 : 0, fontWeight: row.sub ? 500 : 600 }}>{row.label}</span>
                  <span style={{ fontSize: row.sub ? 12 : 15, fontWeight: 800, color: row.sub ? colors.secondary : colors.primary }} dir="ltr">{row.val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* UNITS */}
        {projTab === "units" && (
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 14 }}>🏠 {lang === "ku" ? "وردەکاری یەکەکان و پلانی نهۆمەکان" : "Unit Types & Floor Plans"}</p>
            {(proj.types || []).map((ut, i) => {
              const typeKu = { apartment: "شووقە", villa: "ڤیلا", house: "خانوو", commercial: "بازرگانی" }[ut.type] || ut.type;
              return (
                <div key={ut.id || i} style={{ background: colors.card, borderRadius: 16, overflow: "hidden", marginBottom: 14, border: `1px solid ${colors.border}` }}>
                  {ut.floorPlan && ut.floorPlan.startsWith("http") ? (
                    <div style={{ height: 170, backgroundImage: `url(${ut.floorPlan})`, backgroundSize: "cover", backgroundPosition: "center", position: "relative" }}>
                      <div style={{ position: "absolute", top: 10, [isRTL ? "right" : "left"]: 10, background: colors.primary, color: "#fff", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{typeKu}</div>
                    </div>
                  ) : (
                    <div style={{ height: 70, background: `linear-gradient(135deg, ${colors.primary}10, ${colors.secondary}08)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                      <span style={{ fontSize: 26 }}>🗺️</span>
                      <span style={{ fontSize: 11, color: colors.textSecondary }}>{lang === "ku" ? "نەخشەی پلان" : "Floor Plan"}</span>
                    </div>
                  )}
                  <div style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <p style={{ fontWeight: 800, fontSize: 15, color: colors.text }}>{ut.nameKu || `${typeKu} ${i + 1}`}</p>
                      {ut.price && (
                        <div style={{ textAlign: isRTL ? "left" : "right" }}>
                          <p style={{ fontSize: 16, fontWeight: 900, color: colors.primary }}>${ut.price?.toLocaleString()}</p>
                          {proj.paymentMethods?.installmentPlans?.[0]?.months && (
                            <p style={{ fontSize: 10, color: colors.textSecondary }}>{lang === "ku" ? "یان" : "or"} ${Math.round(ut.price / proj.paymentMethods.installmentPlans[0].months).toLocaleString()}/{lang === "ku" ? "م" : "mo"}</p>
                          )}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {[
                        { icon: "📐", val: `${ut.area} m²` },
                        ut.bedrooms && { icon: "🛏️", val: `${ut.bedrooms} ${lang === "ku" ? "ژووری نووستن" : "bed"}` },
                        ut.bathrooms && { icon: "🚿", val: `${ut.bathrooms} ${lang === "ku" ? "حەمام" : "bath"}` },
                        ut.balconies && { icon: "🌅", val: `${ut.balconies} ${lang === "ku" ? "باڵکۆن" : "balc"}` },
                      ].filter(Boolean).map((sp, j) => (
                        <div key={j} style={{ display: "flex", alignItems: "center", gap: 4, background: `${colors.primary}08`, padding: "5px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, color: colors.text }}>
                          <span>{sp.icon}</span> {sp.val}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Bottom Buttons ── */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, padding: "12px 18px 24px", background: colors.bg, borderTop: `1px solid ${colors.border}`, display: "flex", gap: 10, zIndex: 20, boxSizing: "border-box" }}>
        <button onClick={() => window.open(`https://wa.me/${(proj.contactPhone || "+9647001234567").replace(/\s/g, "")}?text=${encodeURIComponent(`${lang === "ku" ? "سڵاو، پرسیارم هەیە دەربارەی پرۆژەی" : "Hi, question about"} ${proj.nameKu || proj.name}`)}`, "_blank")} style={{ flex: 1, background: "#25D366", color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontWeight: 800, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontFamily: "inherit" }}>
          <span style={{ fontSize: 18 }}>💬</span> {lang === "ku" ? "واتسەپ" : "WhatsApp"}
        </button>
        <button onClick={() => proj.contactPhone && window.open(`tel:${proj.contactPhone}`)} style={{ flex: 1.2, background: "#2B3A5C", color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontWeight: 800, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontFamily: "inherit" }}>
          <span style={{ fontSize: 18 }}>📞</span> {lang === "ku" ? "پەیوەندی" : "Call"}
        </button>
      </div>
    </div>
  );
}


function AuthModal({ colors, t, lang, isRTL, btnPrimary, inputStyle, Icons,
  showToast, setUser, setShowAuth, registeredAccounts, setRegisteredAccounts, IRAQ_GOVERNORATES }) {
  const [authMode, setAuthMode] = useState("login");
  const [formData, setFormData] = useState({
    email: "", password: "", firstName: "", lastName: "",
    phone: "", country: "iraq", gender: "",
    accountType: "personal", businessType: "",
    agencyName: "", companyName: "", street: "", governorate: "erbil",
    website: "", licensePic: false, logoPic: false,
  });

  const [authLoading, setAuthLoading] = useState(false);

  const handleAuth = async () => {
    if (authLoading) return;
    setAuthLoading(true);
    const normPhone = p => p.replace(/[\s\-]/g, "");

    try {
      if (authMode === "login") {
        if (!formData.email || !formData.password) { showToast(t.error, "error"); setAuthLoading(false); return; }
        const cred = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const snap = await getDoc(doc(db, "users", cred.user.uid));
        const userData = snap.exists() ? { uid: cred.user.uid, ...snap.data() } : { uid: cred.user.uid, email: formData.email, name: formData.email.split("@")[0], plan: "free", accountType: "personal" };
        setUser(userData);
        showToast(t.success);
        setShowAuth(false);

      } else {
        if (!formData.email || !formData.password || !formData.phone) { showToast(t.error, "error"); setAuthLoading(false); return; }
        // Check duplicate phone
        const pq = query(collection(db, "users"), where("phone", "==", normPhone(formData.phone)));
        const ps = await getDocs(pq);
        if (!ps.empty) { showToast(t.phoneTaken, "error"); setAuthLoading(false); return; }
        if (formData.accountType === "personal" && (!formData.firstName || !formData.lastName || !formData.gender)) { showToast(t.error, "error"); setAuthLoading(false); return; }
        if (formData.accountType === "business") {
          if (!formData.businessType) { showToast(t.error, "error"); setAuthLoading(false); return; }
          if (formData.businessType === "agency" && !formData.agencyName) { showToast(t.error, "error"); setAuthLoading(false); return; }
          if (formData.businessType === "company" && !formData.companyName) { showToast(t.error, "error"); setAuthLoading(false); return; }
        }
        const cred = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const uid = cred.user.uid;
        const userData = {
          uid, email: formData.email, phone: normPhone(formData.phone),
          country: "iraq", verified: false, plan: "free",
          postsThisMonth: 0, maxPosts: 1, accountType: formData.accountType,
          createdAt: new Date().toISOString(),
        };
        if (formData.accountType === "personal") {
          userData.name = formData.firstName + " " + formData.lastName;
          userData.firstName = formData.firstName; userData.lastName = formData.lastName;
          userData.gender = formData.gender; userData.governorate = formData.governorate;
        } else {
          userData.businessType = formData.businessType; userData.governorate = formData.governorate;
          userData.street = formData.street; userData.pendingApproval = true; userData.status = "pending";
          if (formData.businessType === "agency") { userData.name = formData.agencyName; userData.agencyName = formData.agencyName; }
          else { userData.name = formData.companyName; userData.companyName = formData.companyName; userData.website = formData.website; }
        }
        await setDoc(doc(db, "users", uid), userData);
        setUser(userData);
        setRegisteredAccounts(prev => [...prev, userData]);
        showToast(formData.accountType === "business" ? t.pendingApproval : t.success);
        setShowAuth(false);
      }
    } catch (err) {
      if (err.code === "auth/email-already-in-use") showToast(t.emailTaken, "error");
      else if (err.code === "auth/weak-password") showToast(lang === "ku" ? "پاسوۆرد کەمتر لە ٦ پیت نابێت" : "Password must be 6+ chars", "error");
      else if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") showToast(lang === "ku" ? "ئیمەیڵ یان پاسوۆرد هەڵەیە" : "Wrong email or password", "error");
      else if (err.code === "auth/user-not-found") showToast(lang === "ku" ? "ئەم ئیمەیڵە تۆمار نەکراوە" : "Email not registered", "error");
      else showToast(t.error, "error");
    }
    setAuthLoading(false);
  };

  const countries = ["iraq", "turkey", "iran", "syria", "jordan", "kuwait", "uae", "saudiArabia", "other"];

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      animation: "fadeIn 0.2s ease",
    }}>
      <div style={{
        background: colors.card, width: "100%", maxWidth: 430, borderRadius: "24px 24px 0 0",
        padding: "28px 24px 36px", animation: "slideUp 0.3s ease",
        maxHeight: "90vh", overflowY: "auto",
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ color: "#fff", fontSize: 12, fontWeight: 800, fontFamily: "'Noto Sans Arabic', sans-serif" }}>عقارات</span>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: colors.text }}>
              {authMode === "login" ? t.login : t.register}
            </h2>
          </div>
          <button onClick={() => setShowAuth(false)} style={{ background: "none", border: "none", cursor: "pointer", color: colors.textSecondary }}>
            <Icons.X />
          </button>
        </div>

        {authMode === "register" && (
          <>
            {/* Account Type Selector */}
            <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 8, fontWeight: 500 }}>{t.accountType}</label>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {[
                { key: "personal", label: t.personalAccount, icon: "👤" },
                { key: "business", label: t.businessAccount, icon: "🏢" },
              ].map(at => (
                <button key={at.key} type="button"
                  onClick={() => setFormData(prev => ({ ...prev, accountType: at.key, businessType: "" }))}
                  style={{
                    flex: 1, padding: "12px", borderRadius: 12, fontSize: 13, fontWeight: 600,
                    border: formData.accountType === at.key ? `2px solid ${colors.primary}` : `1.5px solid ${colors.border}`,
                    background: formData.accountType === at.key ? `${colors.primary}08` : "transparent",
                    color: formData.accountType === at.key ? colors.primary : colors.textSecondary,
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  }}
                >
                  {at.icon} {at.label}
                </button>
              ))}
            </div>

            {/* Personal Account Fields */}
            {formData.accountType === "personal" && (
              <>
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 6, fontWeight: 500 }}>{t.firstName}</label>
                    <input value={formData.firstName} onChange={e => setFormData(prev => ({ ...prev, firstName: e.target.value }))} style={inputStyle} placeholder={t.firstName} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 6, fontWeight: 500 }}>{t.lastName}</label>
                    <input value={formData.lastName} onChange={e => setFormData(prev => ({ ...prev, lastName: e.target.value }))} style={inputStyle} placeholder={t.lastName} />
                  </div>
                </div>
                <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 8, fontWeight: 500 }}>{t.gender}</label>
                <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                  <button type="button" onClick={() => setFormData(prev => ({ ...prev, gender: "male" }))} style={{
                    flex: 1, padding: "12px 16px", borderRadius: 12, fontSize: 14, fontWeight: 600,
                    border: formData.gender === "male" ? `2px solid ${colors.secondary}` : `1.5px solid ${colors.border}`,
                    background: formData.gender === "male" ? `${colors.secondary}10` : "transparent",
                    color: formData.gender === "male" ? colors.secondary : colors.textSecondary,
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  }}>
                    <span style={{ fontSize: 18 }}>👨</span> {t.male}
                  </button>
                  <button type="button" onClick={() => setFormData(prev => ({ ...prev, gender: "female" }))} style={{
                    flex: 1, padding: "12px 16px", borderRadius: 12, fontSize: 14, fontWeight: 600,
                    border: formData.gender === "female" ? `2px solid ${colors.primary}` : `1.5px solid ${colors.border}`,
                    background: formData.gender === "female" ? `${colors.primary}10` : "transparent",
                    color: formData.gender === "female" ? colors.primary : colors.textSecondary,
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  }}>
                    <span style={{ fontSize: 18 }}>👩</span> {t.female}
                  </button>
                </div>
              </>
            )}

            {/* Business Account Fields */}
            {formData.accountType === "business" && (
              <>
                {/* Business Type */}
                <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 8, fontWeight: 500 }}>{t.accountType}</label>
                <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                  {[
                    { key: "agency", label: t.agencyAccount, icon: "🏠" },
                    { key: "company", label: t.companyAccount, icon: "🏗️" },
                  ].map(bt => (
                    <button key={bt.key} type="button"
                      onClick={() => setFormData(prev => ({ ...prev, businessType: bt.key }))}
                      style={{
                        flex: 1, padding: "14px", borderRadius: 12, fontSize: 13, fontWeight: 600,
                        border: formData.businessType === bt.key ? `2px solid ${colors.secondary}` : `1.5px solid ${colors.border}`,
                        background: formData.businessType === bt.key ? `${colors.secondary}08` : "transparent",
                        color: formData.businessType === bt.key ? colors.secondary : colors.textSecondary,
                        cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                      }}
                    >
                      <span style={{ fontSize: 24 }}>{bt.icon}</span> {bt.label}
                    </button>
                  ))}
                </div>

                {/* Agency Fields */}
                {formData.businessType === "agency" && (
                  <div style={{ background: `${colors.secondary}05`, borderRadius: 14, padding: 16, marginBottom: 14, border: `1px dashed ${colors.secondary}30` }}>
                    <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                      <span>🏠</span> {t.agencyAccount}
                    </p>
                    <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>{t.agencyName}</label>
                    <input value={formData.agencyName} onChange={e => setFormData(prev => ({ ...prev, agencyName: e.target.value }))} style={{ ...inputStyle, fontSize: 13 }} placeholder={t.agencyName} />

                    <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>{t.governorate}</label>
                    <select value={formData.governorate} onChange={e => setFormData(prev => ({ ...prev, governorate: e.target.value }))}
                      style={{ ...inputStyle, fontSize: 13, appearance: "none", cursor: "pointer" }}>
                      {IRAQ_GOVERNORATES.map(gov => (
                        <option key={gov.key} value={gov.key}>{gov[lang] || gov.en}</option>
                      ))}
                    </select>

                    <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>{t.street}</label>
                    <input value={formData.street} onChange={e => setFormData(prev => ({ ...prev, street: e.target.value }))} style={{ ...inputStyle, fontSize: 13 }} placeholder={t.street} />

                    <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                      <div onClick={() => setFormData(prev => ({ ...prev, licensePic: true }))} style={{
                        flex: 1, border: `2px dashed ${formData.licensePic ? colors.success : colors.border}`, borderRadius: 10,
                        padding: 14, textAlign: "center", cursor: "pointer", background: formData.licensePic ? `${colors.success}08` : "transparent",
                      }}>
                        <span style={{ fontSize: 20 }}>{formData.licensePic ? "✅" : "📄"}</span>
                        <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{t.uploadLicense}</p>
                      </div>
                      <label style={{
                        flex: 1, border: `2px dashed ${formData.logoPic ? colors.success : colors.border}`, borderRadius: 10,
                        padding: 14, textAlign: "center", cursor: "pointer", background: formData.logoPic ? `${colors.success}08` : "transparent",
                      }}>
                        <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) { const r = new FileReader(); r.onload = ev => setFormData(p => ({ ...p, logoPic: ev.target.result })); r.readAsDataURL(file); }
                        }} />
                        {formData.logoPic && formData.logoPic !== true ? (
                          <img src={formData.logoPic} alt="logo" style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover" }} />
                        ) : (
                          <span style={{ fontSize: 20 }}>🖼️</span>
                        )}
                        <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{t.uploadLogo}</p>
                      </label>
                    </div>

                    {/* Agency Plans Preview */}
                    <div style={{ background: colors.card, borderRadius: 10, padding: 12, border: `1px solid ${colors.border}` }}>
                      <p style={{ fontSize: 11, fontWeight: 700, marginBottom: 8, color: colors.textSecondary }}>{t.plans}:</p>
                      <div style={{ display: "flex", gap: 6 }}>
                        <div style={{ flex: 1, background: `${colors.primary}06`, borderRadius: 8, padding: 8, textAlign: "center" }}>
                          <p style={{ fontSize: 11, fontWeight: 700 }}>{t.agencyStandardPlan}</p>
                          <p style={{ fontSize: 10, color: colors.textSecondary }}>{t.agencyStdPosts}</p>
                          <p style={{ fontSize: 10, color: colors.textSecondary }}>{t.agencyStdBoost}</p>
                          <p style={{ fontSize: 12, fontWeight: 700, color: colors.primary, marginTop: 4 }}>{appSettings.prices.standard.toLocaleString()} {t.IQD}/{t.monthly}</p>
                        </div>
                        <div style={{ flex: 1, background: `${colors.secondary}06`, borderRadius: 8, padding: 8, textAlign: "center" }}>
                          <p style={{ fontSize: 11, fontWeight: 700 }}>{t.agencyProPlan}</p>
                          <p style={{ fontSize: 10, color: colors.textSecondary }}>{t.agencyProPosts}</p>
                          <p style={{ fontSize: 10, color: colors.textSecondary }}>{t.agencyProBoost}</p>
                          <p style={{ fontSize: 12, fontWeight: 700, color: colors.secondary, marginTop: 4 }}>{appSettings.prices.agencyPro.toLocaleString()} {t.IQD}/{t.monthly}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Company Fields */}
                {formData.businessType === "company" && (
                  <div style={{ background: `${colors.primary}05`, borderRadius: 14, padding: 16, marginBottom: 14, border: `1px dashed ${colors.primary}30` }}>
                    <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                      <span>🏗️</span> {t.companyAccount}
                    </p>
                    <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>{t.companyName}</label>
                    <input value={formData.companyName} onChange={e => setFormData(prev => ({ ...prev, companyName: e.target.value }))} style={{ ...inputStyle, fontSize: 13 }} placeholder={t.companyName} />

                    <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>{t.governorate}</label>
                    <select value={formData.governorate} onChange={e => setFormData(prev => ({ ...prev, governorate: e.target.value }))}
                      style={{ ...inputStyle, fontSize: 13, appearance: "none", cursor: "pointer" }}>
                      {IRAQ_GOVERNORATES.map(gov => (
                        <option key={gov.key} value={gov.key}>{gov[lang] || gov.en}</option>
                      ))}
                    </select>

                    <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>{t.street}</label>
                    <input value={formData.street} onChange={e => setFormData(prev => ({ ...prev, street: e.target.value }))} style={{ ...inputStyle, fontSize: 13 }} placeholder={t.street} />

                    <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>{t.website}</label>
                    <input value={formData.website} onChange={e => setFormData(prev => ({ ...prev, website: e.target.value }))} style={{ ...inputStyle, fontSize: 13 }} placeholder="https://..." dir="ltr" />

                    <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                      <div onClick={() => setFormData(prev => ({ ...prev, licensePic: true }))} style={{
                        flex: 1, border: `2px dashed ${formData.licensePic ? colors.success : colors.border}`, borderRadius: 10,
                        padding: 14, textAlign: "center", cursor: "pointer", background: formData.licensePic ? `${colors.success}08` : "transparent",
                      }}>
                        <span style={{ fontSize: 20 }}>{formData.licensePic ? "✅" : "📄"}</span>
                        <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{t.uploadLicense}</p>
                      </div>
                      <label style={{
                        flex: 1, border: `2px dashed ${formData.logoPic ? colors.success : colors.border}`, borderRadius: 10,
                        padding: 14, textAlign: "center", cursor: "pointer", background: formData.logoPic ? `${colors.success}08` : "transparent",
                      }}>
                        <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) { const r = new FileReader(); r.onload = ev => setFormData(p => ({ ...p, logoPic: ev.target.result })); r.readAsDataURL(file); }
                        }} />
                        {formData.logoPic && formData.logoPic !== true ? (
                          <img src={formData.logoPic} alt="logo" style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover" }} />
                        ) : (
                          <span style={{ fontSize: 20 }}>🖼️</span>
                        )}
                        <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{t.uploadLogo}</p>
                      </label>
                    </div>

                    {/* Company Plan */}
                    <div style={{ background: colors.card, borderRadius: 10, padding: 12, border: `1px solid ${colors.border}` }}>
                      <p style={{ fontSize: 11, fontWeight: 700, marginBottom: 6, color: colors.textSecondary }}>{t.companyPlan}:</p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 600 }}>{t.companyPlanDesc}</p>
                          <p style={{ fontSize: 11, color: colors.textSecondary }}>{t.monthly}</p>
                        </div>
                        <p style={{ fontSize: 14, fontWeight: 700, color: colors.primary }}>200,000 {t.IQD}/{t.monthly}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Pending Approval Note */}
                {formData.businessType && (
                  <div style={{
                    background: `${colors.warning}10`, borderRadius: 10, padding: 12, marginBottom: 12,
                    display: "flex", alignItems: "center", gap: 8, border: `1px solid ${colors.warning}20`,
                  }}>
                    <span style={{ fontSize: 16 }}>⏳</span>
                    <p style={{ fontSize: 12, color: colors.textSecondary, lineHeight: 1.5 }}>{t.pendingApprovalDesc}</p>
                  </div>
                )}
              </>
            )}

            {/* Country - Fixed Iraq */}
            <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 6, fontWeight: 500 }}>{t.country}</label>
            <div style={{ ...inputStyle, display: "flex", alignItems: "center", gap: 8, background: `${colors.primary}04`, cursor: "default" }}>
              <span style={{ fontSize: 18 }}>🇮🇶</span>
              <span style={{ fontWeight: 600 }}>{lang === "ku" ? "عێراق" : lang === "ar" ? "العراق" : "Iraq"}</span>
            </div>

            {/* Governorate - for personal accounts */}
            {formData.accountType === "personal" && (
              <>
                <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 6, fontWeight: 500 }}>{t.governorate}</label>
                <select value={formData.governorate} onChange={e => setFormData(prev => ({ ...prev, governorate: e.target.value }))}
                  style={{ ...inputStyle, fontSize: 13, appearance: "none", cursor: "pointer" }}>
                  <option value="">{lang === "ku" ? "پارێزگا هەڵبژێرە" : lang === "ar" ? "اختر المحافظة" : "Select governorate"}</option>
                  {IRAQ_GOVERNORATES.map(gov => (
                    <option key={gov.key} value={gov.key}>{gov[lang] || gov.en}</option>
                  ))}
                </select>
              </>
            )}

            {/* Phone */}
            <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 6, fontWeight: 500 }}>{t.phone}</label>
            <input
              value={formData.phone}
              onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              style={inputStyle}
              placeholder="+964 7XX XXX XXXX"
              dir="ltr"
              type="tel"
            />
          </>
        )}

        {/* Email */}
        <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 6, fontWeight: 500 }}>{t.email}</label>
        <input
          value={formData.email}
          onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
          style={inputStyle}
          placeholder="email@example.com"
          dir="ltr"
          type="email"
        />

        {/* Password */}
        <label style={{ fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 6, fontWeight: 500 }}>{t.password}</label>
        <input
          type="password"
          value={formData.password}
          onChange={e => setFormData(prev => ({ ...prev, password: e.target.value }))}
          style={inputStyle}
          placeholder="••••••••"
          dir="ltr"
        />

        <button onClick={handleAuth} disabled={authLoading} style={{
          ...btnPrimary, width: "100%", marginTop: 4,
          opacity: authLoading ? 0.7 : 1,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          {authLoading ? (
            <><div style={{ width: 16, height: 16, border: "2px solid #ffffff40", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />{lang === "ku" ? "چاوەڕوان بە..." : "Loading..."}</>
          ) : (
            authMode === "login" ? t.login : t.register
          )}
        </button>

        <p style={{ textAlign: "center", marginTop: 16, fontSize: 14, color: colors.textSecondary }}>
          {authMode === "login" ? (
            <span>{t.register}? <button onClick={() => setAuthMode("register")} style={{ background: "none", border: "none", color: colors.primary, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>{t.register}</button></span>
          ) : (
            <span>{t.login}? <button onClick={() => setAuthMode("login")} style={{ background: "none", border: "none", color: colors.primary, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>{t.login}</button></span>
          )}
        </p>
      </div>
    </div>
  );
}

export default function RealEstateApp() {
  const [showSplash, setShowSplash] = useState(false);
  const [splashPhase, setSplashPhase] = useState(0); // 0=logo, 1=tagline, 2=fadeout
  const [lang, setLang] = useState(() => { try { return localStorage.getItem("aqarat_lang") || "ku"; } catch { return "ku"; } });
  const [currency, setCurrency] = useState(() => { try { return localStorage.getItem("aqarat_currency") || "IQD"; } catch { return "IQD"; } });
  const [activeTab, setActiveTab] = useState("home");
  const [user, setUser] = useState(() => { try { const u = localStorage.getItem("aqarat_user"); return u ? JSON.parse(u) : null; } catch { return null; } });
  const [showAuth, setShowAuth] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showPlans, setShowPlans] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [savedProperties, setSavedProperties] = useState(() => { try { return JSON.parse(localStorage.getItem("aqarat_saved") || "[]"); } catch { return []; } });
  const [toast, setToast] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterGovernorate, setFilterGovernorate] = useState("all");
  const [filterCity, setFilterCity] = useState("all");
  const [filterNeighborhood, setFilterNeighborhood] = useState("all");
  const [filterPriceRange, setFilterPriceRange] = useState("all");
  const [filterPurpose, setFilterPurpose] = useState("all");
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [filterPriceMin, setFilterPriceMin] = useState("");
  const [filterPriceMax, setFilterPriceMax] = useState("");
  const [filterAreaMin, setFilterAreaMin] = useState("");
  const [filterAreaMax, setFilterAreaMax] = useState("");
  const [filterBedrooms, setFilterBedrooms] = useState("all");
  const [filterBathrooms, setFilterBathrooms] = useState("all");
  const [filterCondition, setFilterCondition] = useState("all");
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [newProperty, setNewProperty] = useState({
    type: "apartment", purpose: "sale", condition: "new", title: "", price: "", area: "",
    bedrooms: "", bathrooms: "", governorate: "erbil", city: "erbil_city",
    neighborhood: "", customNeighborhood: "", description: "", amenities: [],
    mapLocation: null,
    buildingName: "", floor: "", apartmentNumber: "", photos: [],
    videos: [], postPlan: "", boostDuration: "",
  });
  const [showBoostModal, setShowBoostModal] = useState(false);
  const [boostPostId, setBoostPostId] = useState(null);
  const [boostDurationPick, setBoostDurationPick] = useState("");
  const [agencyAddMode, setAgencyAddMode] = useState(null); // "post" or "project"
  const [companyProject, setCompanyProject] = useState({
    name: "", address: "", governorate: "erbil", city: "", status: "under_construction",
    types: [], priceMin: "", priceMax: "",
    amenities: [],
    description: "", floorPlanPhotos: [],
    units: [{ id: 1, type: "apartment", area: "", bedrooms: "", bathrooms: "", balconies: "", price: "", downPayment: "", installments: [] }],
    paymentMethods: { cash: false, installment: false, bank: false, pricePerUnit: false },
    contactPhone: "",
    projectImages: [],
  });
  const [companyProjStep, setCompanyProjStep] = useState(1); // 1=basic, 2=info, 3=amenities, 4=units, 5=payment, 6=floorplan
  const [bizProfileTab, setBizProfileTab] = useState("posts");
  const [selectedProject, setSelectedProject] = useState(null);
  const [bizPostFilter, setBizPostFilter] = useState("all");
  const [bizTypeFilter, setBizTypeFilter] = useState("all"); // property type filter
  const [bizPurposeFilter, setBizPurposeFilter] = useState("all"); // sale/rent
  const [bizSortBy, setBizSortBy] = useState("new"); // new, price
  const [bizStaffFilter, setBizStaffFilter] = useState("all"); // staff id filter // "all" or project name
  const [myPosts, setMyPosts] = useState(() => { try { return JSON.parse(localStorage.getItem("aqarat_posts") || "[]"); } catch { return []; } });
  const [renewPostId, setRenewPostId] = useState(null);
  const [proSubscription, setProSubscription] = useState(() => { try { const p = localStorage.getItem("aqarat_pro"); return p ? JSON.parse(p) : null; } catch { return null; } }); // { startDate, expiryDate, boostsUsed: 0 }
  const [showProExpiredModal, setShowProExpiredModal] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  // Chat system
  const [showChat, setShowChat] = useState(null); // { userId, userName, propertyId, propertyTitle }
  const [chatMessages, setChatMessages] = useState({});
  const [chatInput, setChatInput] = useState("");
  const [chatList, setChatList] = useState([
    { id: "c1", userName: "ئاحمەد", lastMsg: "سڵاو، نرخەکە دانوستان دەکرێت؟", time: "2h", unread: 1, propertyTitle: "شوقەیەکی ٣ ژوورە" },
    { id: "c2", userName: "عقاراتی سلێمانی", lastMsg: "بەڵێ بەردەستە، کەی دەتەوێت سەردانی بکەیت؟", time: "1d", unread: 0, propertyTitle: "خانووێکی ١٨٠ م٢" },
  ]);
  const [showChatList, setShowChatList] = useState(false);

  // Post stats
  const [showPostStats, setShowPostStats] = useState(null); // post id

  // Price drop alerts
  const [priceAlerts, setPriceAlerts] = useState([]);
  const [showPriceAlertModal, setShowPriceAlertModal] = useState(null);
  const [showAgencyDashboard, setShowAgencyDashboard] = useState(false);
  const [showMapView, setShowMapView] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, type: "welcome", icon: "🎉", time: "2h" },
    { id: 2, type: "planExpiring", icon: "⏰", time: "1d" },
    { id: 3, type: "approved", icon: "✅", time: "3d" },
  ]);

  const [showReportModal, setShowReportModal] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [compareList, setCompareList] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showSellerProfile, setShowSellerProfile] = useState(null);
  const [sellerRating, setSellerRating] = useState(0);
  const [sellerReviewText, setSellerReviewText] = useState("");
  const [myProjects, setMyProjects] = useState([
    { id: 1, name: lang === "ku" ? "پرۆژەی Dream Towers" : "Dream Towers", units: 240, status: "active" },
  ]);
  const [myBranches, setMyBranches] = useState([
    { id: "mb1", name: lang === "ku" ? "لقی سەرەکی" : "Main Branch", address: lang === "ku" ? "سالم ستریت" : "Salem St", phone: "+964 770 333 4444" },
  ]);
  const [myStaff, setMyStaff] = useState([
    { id: "ms1", name: "توانا", role: lang === "ku" ? "بەڕێوەبەر" : "Manager", phone: "+964 770 111 2222", avatar: "👨‍💼" },
  ]);
  const [showAddBranch, setShowAddBranch] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [sellerReviews, setSellerReviews] = useState([
    { user: "کاروان", rating: 5, text: "فرۆشیارێکی زۆر باشە", date: "2026-02-20" },
    { user: "سارا", rating: 4, text: "پەیوەندی خێرا", date: "2026-02-25" },
  ]);
  const [businessSubscription, setBusinessSubscription] = useState(() => { try { const b = localStorage.getItem("aqarat_bizsub"); return b ? JSON.parse(b) : null; } catch { return null; } });
  const [freeTrialUsed, setFreeTrialUsed] = useState(() => { try { return localStorage.getItem("aqarat_freetrial") === "1"; } catch { return false; } });
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [showAllCompanies, setShowAllCompanies] = useState(false);
  const [showAllAgencies, setShowAllAgencies] = useState(false);
  const [agencySearch, setAgencySearch] = useState("");
  const [companyBillingCycle, setCompanyBillingCycle] = useState("monthly");
  const [projTab, setProjTab] = useState("info");
  const [projImgIdx, setProjImgIdx] = useState(0);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [featuredSlides, setFeaturedSlides] = useState(FEATURED_SLIDES);
  const [featuredIdx, setFeaturedIdx] = useState(0);

  // ── App Settings (editable from Admin Panel) ──
  const [appSettings, setAppSettings] = useState({
    contactPhone: "+964 750 000 0000",
    contactEmail: "info@aqarat.iq",
    contactWhatsApp: "+964 750 000 0000",
    prices: {
      boost3: 2000, boost7: 5000, boost20: 10000,
      pro: 20000, standard: 25000, agencyPro: 75000, company: 500000,
    },
    faq: [
      { q: { ku: "چۆن پۆستم زیاد بکەم?", ar: "كيف أضيف إعلاناً؟", en: "How do I add a listing?" }, a: { ku: "لە لاپەڕەی سەرەکییەوە دوگمەی + بکە تووش، داتای مولکەکەت بنووسە و بیناردە.", ar: "من الصفحة الرئيسية اضغط على زر +، أدخل بيانات العقار وأرسله.", en: "From the home page tap the + button, fill in your property details and submit." } },
      { q: { ku: "پلانی بەخۆڕایی چەندە دەمێنێتەوە?", ar: "كم تبقى مدة الخطة المجانية؟", en: "How long does the free plan last?" }, a: { ku: "پلانی بەخۆڕایی بۆ ٢٠ ڕۆژ چالاکە، دواتر دەتوانیت بیکەیتەوە یان پلان بگۆڕیت.", ar: "الخطة المجانية تبقى نشطة لمدة ٢٠ يوماً، بعدها يمكنك تجديدها أو ترقية خطتك.", en: "The free plan stays active for 20 days, after which you can renew or upgrade." } },
      { q: { ku: "بووست چییە و چۆن کار دەکات?", ar: "ما هو البوست وكيف يعمل؟", en: "What is a boost and how does it work?" }, a: { ku: "بووست پۆستەکەت دەخاتە سەرەوەی لیستەکە بۆ ماوەی دیاریکراو.", ar: "البوست يرفع إعلانك إلى أعلى القائمة لمدة محددة.", en: "A boost pushes your listing to the top for a set period." } },
      { q: { ku: "چۆن پۆستەکەم بسڕمەوە?", ar: "كيف أحذف إعلاني؟", en: "How do I delete my listing?" }, a: { ku: "بچۆ بۆ پۆستەکەت، دوگمەی دەستکاریکردن بکە تووش، دوایتر ببینە خوارەوە و سڕینەوە هەڵبژێرە.", ar: "اذهب إلى إعلانك، اضغط على تعديل، ثم انزل للأسفل واختر حذف.", en: "Go to your listing, tap edit, then scroll down and select delete." } },
      { q: { ku: "پارەدان چۆنە?", ar: "كيف تتم عملية الدفع؟", en: "How does payment work?" }, a: { ku: "پارەدان لە ناو ئەپلیکەیشنەکەدایە بە کارتی کرێدیت، زەین کاش، یان FIB.", ar: "الدفع داخل التطبيق عبر بطاقة الائتمان أو زين كاش أو FIB.", en: "Payment is done inside the app via credit card, Zain Cash, or FIB." } },
      { q: { ku: "ئایا دەتوانم ژمارەی تەلەفۆنەکەم بگۆڕم?", ar: "هل يمكنني تغيير رقم هاتفي؟", en: "Can I change my phone number?" }, a: { ku: "بەڵێ، بچۆ بۆ ڕێکخستنەکان → زانیاری کەسی → ژمارەی تەلەفۆن گۆڕبکە.", ar: "نعم، اذهب إلى الإعدادات ← المعلومات الشخصية ← غيّر رقم الهاتف.", en: "Yes, go to Settings → Personal Info → change phone number." } },
    ],
    terms: {
      ku: "١. بەکارهێنەر پێویستە زانیاری ڕاست بنووسێت.\n٢. بڵاوکردنەوەی پۆستی ساختە یان هەڵگەڕانەوە قەدەغەیە.\n٣. هەر پۆستێک پێویستە لەگەڵ یاسای عێراق بگونجێت.\n٤. عقارات مافی سڕینەوەی هەر پۆستێکی نالەبار هەیە.\n٥. پارەدان بۆ پلانەکان نابگەڕێنرێتەوە.\n٦. بەکارهێنەر بەرپرسیارە لە پاراستنی زانیاری ئەکاونتەکەی.\n٧. عقارات مافی گۆڕینی مەرجەکان هەیە بەبێ ئاگاداری پێشوەخت.",
      ar: "١. يجب على المستخدم تقديم معلومات صحيحة.\n٢. يُحظر نشر إعلانات مزيفة أو مضللة.\n٣. يجب أن يتوافق كل إعلان مع القوانين العراقية.\n٤. لعقارات الحق في حذف أي إعلان مخالف.\n٥. المدفوعات للخطط غير قابلة للاسترداد.\n٦. المستخدم مسؤول عن حماية معلومات حسابه.\n٧. لعقارات الحق في تعديل الشروط دون إشعار مسبق.",
      en: "1. Users must provide accurate information.\n2. Posting fake or misleading listings is prohibited.\n3. All listings must comply with Iraqi law.\n4. AQARAT reserves the right to remove any violating listing.\n5. Payments for plans are non-refundable.\n6. Users are responsible for protecting their account.\n7. AQARAT may change terms without prior notice.",
    },
  });

  const [registeredAccounts, setRegisteredAccounts] = useState(() => {
    try { return JSON.parse(localStorage.getItem("aqarat_accounts") || "[]"); } catch { return []; }
  });
  const [paymentModal, setPaymentModal] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentReceipt, setPaymentReceipt] = useState(null); // { plan: "standard"|"pro"|"company", startDate, expiryDate }

  const t = LANGUAGES[lang];
  const isRTL = t.dir === "rtl";

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const getPropertyTitle = (p) => {
    if (lang === "ku") return p.titleKu;
    if (lang === "ar") return p.titleAr;
    return p.titleEn;
  };

  const getPropertyPrice = (p) => {
    return currency === "IQD" ? formatPrice(p.priceIQD, "IQD") : formatPrice(p.priceUSD, "USD");
  };

  const toggleSave = (id) => {
    setSavedProperties(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Post expiry helpers
  const getDaysRemaining = (expiryDate) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diff = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  const isPostExpired = (post) => getDaysRemaining(post.expiryDate) <= 0;

  // Sold post: visible for 2 days after sold date, then hidden from public
  const isSoldExpired = (post) => {
    if (!post.soldAt) return false;
    return getDaysRemaining(new Date(new Date(post.soldAt).getTime() + 2 * 24 * 60 * 60 * 1000).toISOString()) <= 0;
  };

  // Business plan check
  const isBusinessAccount = user?.accountType === "business";
  const isBusinessPlanActive = businessSubscription && getDaysRemaining(businessSubscription.expiryDate) > 0;
  const businessPlanDaysLeft = businessSubscription ? getDaysRemaining(businessSubscription.expiryDate) : 0;

  // Auto-generate notifications
  useEffect(() => {
    const newNotifs = [];
    const now = new Date();
    myPosts.forEach(post => {
      if (post.plan === "boost" && post.expiryDate) {
        const daysLeft = getDaysRemaining(post.expiryDate);
        if (daysLeft <= 0) {
          newNotifs.push({ id: `boost-expired-${post.id}`, type: "boostExpired", icon: "⚡", title: lang === "ku" ? "بووستەکەت تەواو بوو" : "Boost Expired", message: lang === "ku" ? `بووستی "${post.title || ""}" تەواو بووە.` : `Boost for "${post.title || ""}" expired.`, time: lang === "ku" ? "ئێستا" : "now", postId: post.id });
        } else if (daysLeft <= 1) {
          newNotifs.push({ id: `boost-expiring-${post.id}`, type: "boostExpiring", icon: "⏰", title: lang === "ku" ? "بووست بەسەردەچێت" : "Boost Expiring", message: lang === "ku" ? `بووستی "${post.title || ""}" بەلای ١ ڕۆژدا تەواو دەبێت.` : `Boost expires in 1 day.`, time: "1d", postId: post.id });
        }
      }
      if (!post.sold && !isPostExpired(post)) {
        const postDate = new Date(post.createdAt || post.date || now);
        const daysSince = Math.floor((now - postDate) / (1000 * 60 * 60 * 24));
        if (daysSince > 0 && daysSince % 10 === 0) {
          newNotifs.push({ id: `checkin-${post.id}-${daysSince}`, type: "postCheckin", icon: "📋", title: lang === "ku" ? "پۆستەکەت فرۆشرا؟" : "Is your post sold?", message: lang === "ku" ? `ئایا "${post.title || ""}" فرۆشراوە؟ تکایە دیاری بکە.` : `Is "${post.title || ""}" sold?`, time: `${daysSince}d`, postId: post.id });
        }
      }
    });
    if (isBusinessAccount && businessSubscription) {
      const bDays = getDaysRemaining(businessSubscription.expiryDate);
      if (bDays <= 3 && bDays > 0) {
        newNotifs.push({ id: "biz-plan-expiring", type: "bizPlanExpiring", icon: "⚠️", title: lang === "ku" ? "پلانەکەت بەسەردەچێت" : "Plan Expiring", message: lang === "ku" ? `پلانەکەت بەلای ${bDays} ڕۆژدا تەواو دەبێت.` : `Plan expires in ${bDays} days.`, time: `${bDays}d` });
      } else if (bDays <= 0) {
        newNotifs.push({ id: "biz-plan-expired", type: "bizPlanExpired", icon: "🔴", title: lang === "ku" ? "پلانەکەت تەواو بوو!" : "Plan Expired!", message: lang === "ku" ? "ئەکاونتەکەت شاردراوە. تکایە تازەی بکەرەوە." : "Your account is hidden. Please renew.", time: lang === "ku" ? "ئێستا" : "now" });
      }
    }
    if (newNotifs.length > 0) {
      setNotifications(prev => { const ids = new Set(prev.map(n => n.id)); return [...newNotifs.filter(n => !ids.has(n.id)), ...prev]; });
    }
  }, [myPosts.length, businessSubscription]);

  // ── AQARAT ADMIN BRIDGE ──
  // Expose live app data to admin panel via window.AQARAT_BRIDGE
  useEffect(() => {
    window.AQARAT_BRIDGE = {
      // Live data getters
      getUsers: () => registeredAccounts || [],
      getPosts: () => [...myPosts, ...SAMPLE_PROPERTIES],
      getBusinesses: () => SAMPLE_BUSINESSES,
      getCurrentUser: () => user,
      getNotifications: () => notifications,

      // Actions admin can trigger on the app
      approveUser: (userId) => {
        setRegisteredAccounts(prev => prev.map(u => u.id === userId ? { ...u, status: "approved", verified: true } : u));
      },
      blockUser: (userId) => {
        setRegisteredAccounts(prev => prev.map(u => u.id === userId ? { ...u, status: "blocked", verified: false } : u));
      },
      deletePost: (postId) => {
        setMyPosts(prev => prev.filter(p => p.id !== postId));
      },
      approvePost: (postId) => {
        setMyPosts(prev => prev.map(p => p.id === postId ? { ...p, adminApproved: true } : p));
      },

      // Stats snapshot
      getStats: () => ({
        totalUsers: (registeredAccounts || []).length,
        totalPosts: myPosts.length + SAMPLE_PROPERTIES.length,
        totalBusinesses: SAMPLE_BUSINESSES.length,
        activeBoosts: [...myPosts, ...SAMPLE_PROPERTIES].filter(p => p.boosted).length,
        pendingApprovals: (registeredAccounts || []).filter(u => u.status === "pending").length,
      }),

      // Version stamp for bridge readiness detection
      _ready: true,
      _version: "1.0",
    };
    // Notify admin panel that bridge is updated
    window.dispatchEvent(new CustomEvent("aqarat-bridge-update", {
      detail: window.AQARAT_BRIDGE.getStats()
    }));
  }, [user, myPosts, registeredAccounts, notifications]);

  // ── Splash Screen Timer ──
  useEffect(() => {
    const t1 = setTimeout(() => setSplashPhase(1), 900);   // show tagline
    const t2 = setTimeout(() => setSplashPhase(2), 3800);  // start fadeout
    const t3 = setTimeout(() => setSplashPhase(3), 4400);  // extra text
    const t4 = setTimeout(() => setShowSplash(false), 5200); // hide
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, []);

  // ── Firebase: restore session on reload ──
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && !user) {
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (snap.exists()) setUser({ uid: firebaseUser.uid, ...snap.data() });
        } catch(e) {}
      }
    });
    return () => unsub();
  }, []);

  // ── Sync user changes to Firestore ──
  useEffect(() => {
    if (user?.uid) {
      const { uid, ...data } = user;
      setDoc(doc(db, "users", uid), data, { merge: true }).catch(() => {});
    }
  }, [user?.verified, user?.plan, user?.pendingApproval, user?.status]);


  // ── Persist key state to localStorage ──
  useEffect(() => {
    try { localStorage.setItem("aqarat_lang", lang); } catch {}
  }, [lang]);

  useEffect(() => {
    try { localStorage.setItem("aqarat_currency", currency); } catch {}
  }, [currency]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem("aqarat_user", JSON.stringify(user));
      else localStorage.removeItem("aqarat_user");
    } catch {}
  }, [user]);

  useEffect(() => {
    try { localStorage.setItem("aqarat_saved", JSON.stringify(savedProperties)); } catch {}
  }, [savedProperties]);

  useEffect(() => {
    try { localStorage.setItem("aqarat_posts", JSON.stringify(myPosts)); } catch {}
  }, [myPosts]);

  useEffect(() => {
    try {
      if (proSubscription) localStorage.setItem("aqarat_pro", JSON.stringify(proSubscription));
      else localStorage.removeItem("aqarat_pro");
    } catch {}
  }, [proSubscription]);

  useEffect(() => {
    try { localStorage.setItem("aqarat_freetrial", freeTrialUsed ? "1" : "0"); } catch {}
  }, [freeTrialUsed]);

  useEffect(() => {
    try {
      if (businessSubscription) localStorage.setItem("aqarat_bizsub", JSON.stringify(businessSubscription));
      else localStorage.removeItem("aqarat_bizsub");
    } catch {}
  }, [businessSubscription]);

  useEffect(() => {
    try { localStorage.setItem("aqarat_accounts", JSON.stringify(registeredAccounts)); } catch {}
  }, [registeredAccounts]);

  // ── Featured Slider — auto-advance every 5s ──
  useEffect(() => {
    if (featuredSlides.length <= 1) return;
    const timer = setInterval(() => {
      setFeaturedIdx(i => (i + 1) % featuredSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [featuredSlides.length]);

  // Sync featured slides from admin bridge
  useEffect(() => {
    window.__AQARAT_UPDATE_SLIDES = (slides) => {
      FEATURED_SLIDES = slides;
      setFeaturedSlides([...slides]);
    };
    window.addEventListener("aqarat-slides-update", (e) => {
      if (e.detail) { FEATURED_SLIDES = e.detail; setFeaturedSlides([...e.detail]); }
    });
  }, []);

  // Sync app settings from admin bridge
  useEffect(() => {
    window.__AQARAT_UPDATE_SETTINGS = (s) => setAppSettings(prev => ({ ...prev, ...s }));
    window.addEventListener("aqarat-settings-update", (e) => {
      if (e.detail) setAppSettings(prev => ({ ...prev, ...e.detail }));
    });
  }, []);

  // For business accounts: ALL posts are hidden when plan expires
  // For personal accounts: each post has its own expiry
  const activePosts = myPosts.filter(p => {
    if (isBusinessAccount && !isBusinessPlanActive) return false;
    return !isPostExpired(p);
  });
  const expiredPosts = myPosts.filter(p => {
    if (isBusinessAccount && !isBusinessPlanActive) return true;
    return isPostExpired(p);
  });
  const hasFreePost = myPosts.some(p => p.plan === "free" && !isPostExpired(p));

  // Convert myPosts to display format and merge with samples
  const myDisplayPosts = activePosts.filter(p => !isSoldExpired(p)).map(p => ({
    id: p.id,
    type: p.type || "apartment",
    purpose: p.purpose || "sale",
    titleKu: p.title, titleAr: p.title, titleEn: p.title,
    priceIQD: p.price || 0, priceUSD: p.priceUSD || 0,
    area: p.area || 0, bedrooms: p.bedrooms || 0, bathrooms: p.bathrooms || 0,
    governorate: p.governorate, city: p.city, neighborhood: p.neighborhood,
    images: ["🏠"], amenities: [],
    boosted: p.plan === "boost",
    sold: p.sold || false, soldAt: p.soldAt || null,
    owner: user?.name || "", ownerPhone: user?.phone || "",
    isUserPost: true,
    agencyName: user?.agencyName || user?.companyName || null,
    agencyGov: user?.governorate || null,
  }));

  const allProperties = [...myDisplayPosts, ...SAMPLE_PROPERTIES];

  // Get active business IDs (only show posts from businesses with active plans)
  const activeBizIds = SAMPLE_BUSINESSES.filter(b => b.planActive).map(b => b.id);

  const filteredProperties = allProperties.filter(p => {
    // Hide posts from agencies/companies with expired plans
    if (p.agencyId) {
      const biz = SAMPLE_BUSINESSES.find(b => b.id === `agency${p.agencyId - 100}` || b.id === `comp${p.agencyId - 200}`);
      if (biz && !biz.planActive) return false;
    }
    if (filterType !== "all" && p.type !== filterType) return false;
    if (filterGovernorate !== "all" && p.governorate !== filterGovernorate) return false;
    if (filterCity !== "all" && p.city !== filterCity) return false;
    if (filterNeighborhood !== "all" && p.neighborhood !== filterNeighborhood) return false;
    if (filterPurpose !== "all" && p.purpose !== filterPurpose) return false;
    if (filterPriceRange !== "all") {
      const price = p.priceIQD || 0;
      if (filterPriceRange === "under100m" && price > 100000000) return false;
      if (filterPriceRange === "to300m" && (price < 100000000 || price > 300000000)) return false;
      if (filterPriceRange === "to600m" && (price < 300000000 || price > 600000000)) return false;
      if (filterPriceRange === "above600m" && price < 600000000) return false;
    }
    // Advanced filters
    if (filterPriceMin && (p.priceIQD || 0) < Number(filterPriceMin)) return false;
    if (filterPriceMax && (p.priceIQD || 0) > Number(filterPriceMax)) return false;
    if (filterAreaMin && (p.area || 0) < Number(filterAreaMin)) return false;
    if (filterAreaMax && (p.area || 0) > Number(filterAreaMax)) return false;
    if (filterBedrooms !== "all" && p.bedrooms !== Number(filterBedrooms)) return false;
    if (filterBathrooms !== "all" && p.bathrooms !== Number(filterBathrooms)) return false;
    if (filterCondition !== "all" && p.condition !== filterCondition) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const govName = getLocName(LOCATIONS[p.governorate], lang).toLowerCase();
      const cityName = getLocName(LOCATIONS[p.governorate]?.cities?.[p.city], lang).toLowerCase();
      const nbName = getLocName(LOCATIONS[p.governorate]?.cities?.[p.city]?.neighborhoods?.[p.neighborhood], lang).toLowerCase();
      return getPropertyTitle(p).toLowerCase().includes(q) || govName.includes(q) || cityName.includes(q) || nbName.includes(q);
    }
    return true;
  }).sort((a, b) => {
    // Boosted posts first, then pro/boost, then free (newest first)
    const rank = (p) => p.boosted ? 0 : p.plan === "pro" ? 1 : p.plan === "boost" ? 1 : 2;
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    // Same rank: sort by date newest first
    const dateA = new Date(a.date || a.createdAt || 0).getTime();
    const dateB = new Date(b.date || b.createdAt || 0).getTime();
    return dateB - dateA;
  });

  const boostedProperties = allProperties.filter(p => p.boosted);

  const deleteMyPost = (postId) => {
    setMyPosts(prev => prev.filter(p => p.id !== postId));
  };

  const renewMyPost = (postId, plan, boostDuration) => {
    let expiryDays = 20;
    if (plan === "boost") {
      if (boostDuration === "3days") expiryDays = 3;
      else if (boostDuration === "7days") expiryDays = 7;
      else if (boostDuration === "20days") expiryDays = 20;
      else if (boostDuration === "1month") expiryDays = 30;
    }
    if (plan === "pro") expiryDays = 30;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + expiryDays);
    setMyPosts(prev => prev.map(p =>
      p.id === postId ? { ...p, plan, boostDuration, expiryDate: expiryDate.toISOString(), renewedAt: new Date().toISOString() } : p
    ));
    setRenewPostId(null);
    showToast(t.success);
  };

  // Pro plan helpers
  const isProActive = proSubscription && getDaysRemaining(proSubscription.expiryDate) > 0;
  const proPostsCount = myPosts.filter(p => p.plan === "pro" && !isPostExpired(p)).length;
  const proBoostsUsed = proSubscription?.boostsUsed || 0;
  const canProPost = isProActive && proPostsCount < 5;
  const canProBoost = isProActive && proBoostsUsed < 2;

  const activateProPlan = () => {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);
    setProSubscription({ startDate: new Date().toISOString(), expiryDate: expiryDate.toISOString(), boostsUsed: 0 });
    showToast(t.success);
  };

  // Styles
  const colors = {
    primary: "#2B3A5C",
    primaryLight: "#3D5280",
    primaryDark: "#1C2840",
    secondary: "#C8963E",
    secondaryLight: "#D4AB5E",
    accent: "#C8963E",
    accentLight: "#E8D5A8",
    bg: "#F5F5F0",
    card: "#FFFFFF",
    text: "#1A1A2E",
    textSecondary: "#6B7280",
    textLight: "#9CA3AF",
    border: "#E5E5E0",
    success: "#059669",
    warning: "#D97706",
    boost: "#C8963E",
    boostBg: "#FFF9EE",
  };

  const phoneFrame = {
    width: "100%",
    maxWidth: 430,
    margin: "0 auto",
    minHeight: "100vh",
    background: colors.bg,
    fontFamily: isRTL ? "'NRT', 'Noto Sans Arabic', sans-serif" : "'DM Sans', sans-serif",
    direction: t.dir,
    position: "relative",
    overflowX: "hidden",
  };

  // Auth Form rendered via standalone component

  // Verify Modal
  const VerifyModal = () => {
    const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpTimer, setOtpTimer] = useState(0);
    const [done, setDone] = useState(false);

    const sendOtp = () => {
      setOtpSent(true);
      setOtpTimer(60);
      const interval = setInterval(() => {
        setOtpTimer(prev => { if (prev <= 1) { clearInterval(interval); return 0; } return prev - 1; });
      }, 1000);
    };

    const verifyOtp = () => {
      const code = otpCode.join("");
      if (code.length === 6) {
        setOtpVerified(true);
        setDone(true);
        setTimeout(() => {
          setUser(prev => ({ ...prev, verified: true }));
          setShowVerifyModal(false);
          showToast(t.verified || (lang === "ku" ? "✅ ئەکاونتت ڤێریفای کرا!" : "✅ Verified!"));
        }, 1500);
      }
    };

    return (
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
        <div style={{ background: colors.card, width: "100%", maxWidth: 360, borderRadius: 24, padding: 28, textAlign: "center", animation: "slideUp 0.3s ease" }}>

          {done ? (
            <div>
              <div style={{ width: 70, height: 70, borderRadius: "50%", background: `${colors.success}15`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", fontSize: 32 }}>✅</div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: colors.success, marginBottom: 6 }}>
                {lang === "ku" ? "ڤێریفای کرا!" : lang === "ar" ? "تم التوثيق!" : "Verified!"}
              </h3>
              <p style={{ fontSize: 12, color: colors.textSecondary }}>
                {lang === "ku" ? "ئەکاونتەکەت بە سەرکەوتوویی ڤێریفای کرا" : lang === "ar" ? "تم توثيق حسابك بنجاح" : "Your account has been verified"}
              </p>
            </div>
          ) : (
            <>
              <div style={{ width: 60, height: 60, borderRadius: "50%", background: `${colors.primary}10`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", fontSize: 26 }}>📱</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 6 }}>
                {lang === "ku" ? "پشتڕاستکردنی مۆبایل" : lang === "ar" ? "تأكيد رقم الهاتف" : "Verify Phone"}
              </h3>
              <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 20 }}>
                {lang === "ku"
                  ? `کۆدی ٦ ژمارە دەنێردرێت بۆ ${user?.phone || "ژمارەکەت"}`
                  : lang === "ar"
                  ? `سيتم إرسال رمز من 6 أرقام إلى ${user?.phone || "رقمك"}`
                  : `A 6-digit code will be sent to ${user?.phone || "your number"}`}
              </p>

              {!otpSent ? (
                <button onClick={sendOtp} style={{ ...btnPrimary, width: "100%", fontSize: 15, marginBottom: 10 }}>
                  📱 {lang === "ku" ? "کۆد بنێرە" : lang === "ar" ? "إرسال الرمز" : "Send Code"}
                </button>
              ) : otpVerified ? (
                <div style={{ padding: 16 }}>
                  <span style={{ fontSize: 40 }}>✅</span>
                  <p style={{ fontSize: 14, fontWeight: 700, color: colors.success, marginTop: 8 }}>
                    {lang === "ku" ? "سەرکەوتوو!" : "Success!"}
                  </p>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 16 }} dir="ltr">
                    {otpCode.map((digit, idx) => (
                      <input key={idx} value={digit} maxLength={1} inputMode="numeric"
                        onChange={e => {
                          const val = e.target.value.replace(/\D/g, "");
                          setOtpCode(prev => {
                            const n = [...prev];
                            n[idx] = val;
                            return n;
                          });
                          if (val && idx < 5) {
                            const next = e.target.parentElement.children[idx + 1];
                            if (next) next.focus();
                          }
                        }}
                        onKeyDown={e => {
                          if (e.key === "Backspace" && !digit && idx > 0) {
                            const prev = e.target.parentElement.children[idx - 1];
                            if (prev) prev.focus();
                          }
                        }}
                        style={{
                          width: 44, height: 52, borderRadius: 12,
                          border: `2px solid ${digit ? colors.primary : colors.border}`,
                          textAlign: "center", fontSize: 22, fontWeight: 800,
                          color: colors.primary, background: digit ? `${colors.primary}06` : colors.card,
                          outline: "none",
                        }}
                      />
                    ))}
                  </div>

                  <button onClick={verifyOtp} disabled={otpCode.join("").length < 6} style={{
                    ...btnPrimary, width: "100%", marginBottom: 10,
                    opacity: otpCode.join("").length < 6 ? 0.5 : 1,
                  }}>
                    {lang === "ku" ? "پشتڕاستکردنەوە" : lang === "ar" ? "تأكيد" : "Verify"}
                  </button>

                  <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 8 }}>
                    {otpTimer > 0 ? (
                      <span>⏱️ {otpTimer}s</span>
                    ) : (
                      <button onClick={sendOtp} style={{ background: "none", border: "none", color: colors.primary, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
                        🔄 {lang === "ku" ? "دووبارە بنێرەوە" : lang === "ar" ? "إعادة الإرسال" : "Resend"}
                      </button>
                    )}
                  </div>
                </>
              )}

              <button onClick={() => setShowVerifyModal(false)} style={{ ...btnSecondary, width: "100%", marginTop: 4 }}>
                {lang === "ku" ? "داخستن" : lang === "ar" ? "إغلاق" : "Close"}
              </button>
            </>
          )}
        </div>
      </div>
    );
  };


  // Plans Modal
  const PlansModal = () => (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000,
      display: "flex", alignItems: "flex-end", justifyContent: "center",
    }}>
      <div style={{
        background: colors.bg, width: "100%", maxWidth: 430, borderRadius: "24px 24px 0 0",
        padding: "28px 20px 40px", maxHeight: "85vh", overflowY: "auto",
        animation: "slideUp 0.3s ease",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>{t.plans}</h2>
          <button onClick={() => setShowPlans(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <Icons.X />
          </button>
        </div>

        {/* Agency Plans */}
        {isBusinessAccount && user?.businessType === "agency" ? (<>
          {/* Free Trial */}
          {!freeTrialUsed && !isBusinessPlanActive && (
            <div style={{
              background: `${colors.success}04`, borderRadius: 16, padding: 20, marginBottom: 16,
              border: `2px solid ${colors.success}`, position: "relative",
            }}>
              <div style={{ position: "absolute", top: 10, [isRTL ? "left" : "right"]: 10, background: colors.success, color: "#fff", padding: "2px 10px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>🎁 {t.freeTrialOnce}</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.success, marginBottom: 4 }}>🎉 {t.freeTrial}</h3>
              <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 10 }}>{t.freeTrialDesc}</p>
              <p style={{ fontSize: 28, fontWeight: 800, color: colors.success, marginBottom: 10 }}>0 <span style={{ fontSize: 14, fontWeight: 500, color: colors.textSecondary }}>{t.IQD} / 1 {t.monthlyPlan}</span></p>
              <button onClick={() => {
                const expiry = new Date(); expiry.setDate(expiry.getDate() + 30);
                setBusinessSubscription({ plan: "standard", expiryDate: expiry.toISOString() });
                setFreeTrialUsed(true);
                if (user) setUser(prev => ({ ...prev, plan: "standard" }));
                showToast(t.freeTrialActive); setShowPlans(false);
              }} style={{ width: "100%", padding: 12, borderRadius: 12, background: colors.success, color: "#fff", border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                🎉 {t.startFreeTrial}
              </button>
            </div>
          )}
          {freeTrialUsed && !isBusinessPlanActive && (
            <div style={{ background: "#F1F5F9", borderRadius: 12, padding: "10px 14px", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <span>ℹ️</span><p style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>{t.freeTrialUsed}</p>
            </div>
          )}
          {/* Standard Agency Plan */}
          <div style={{
            background: colors.card, borderRadius: 16, padding: 24, marginBottom: 16,
            border: `2px solid ${user?.plan === "standard" ? colors.primary : colors.border}`,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>📋 {lang === "ku" ? "ستاندارد" : lang === "ar" ? "ستاندارد" : "Standard"}</h3>
              {user?.plan === "standard" && <span style={{ background: `${colors.primary}15`, color: colors.primary, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{t.currentPlan}</span>}
            </div>
            <p style={{ fontSize: 28, fontWeight: 800, color: colors.primary, marginBottom: 4 }}>{appSettings.prices.standard.toLocaleString()} <span style={{ fontSize: 14, fontWeight: 500, color: colors.textSecondary }}>{t.IQD}</span></p>
            <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 12 }}>/ {t.monthlyPlan}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
              {[`${lang === "ku" ? "پۆستی بێسنوور" : "Unlimited posts"}`].map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><span style={{ color: colors.success }}><Icons.Check /></span> {f}</div>
              ))}
            </div>
            <button onClick={() => {
              setPaymentModal({ planName: lang === "ku" ? "ستاندارد عقارات" : "ستاندارد عقارات", amount: appSettings.prices.standard.toLocaleString(), type: "agencyPlan" });
              setPaymentMethod(""); setShowPlans(false);
            }} style={{ width: "100%", padding: "12px", borderRadius: 12, background: colors.primary, color: "#fff", border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              {user?.plan === "standard" ? t.active : t.payNow}
            </button>
          </div>

          {/* Pro Agency Plan */}
          <div style={{
            background: `${colors.secondary}04`, borderRadius: 16, padding: 24,
            border: `2px solid ${user?.plan === "agencyPro" ? colors.secondary : colors.border}`,
            position: "relative",
          }}>
            <div style={{ position: "absolute", top: 12, [isRTL ? "left" : "right"]: 12, background: colors.secondary, color: "#fff", padding: "2px 10px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>
              {lang === "ku" ? "پێشنیارکراو" : lang === "ar" ? "مقترح" : "Best"}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>👑 {lang === "ku" ? "پێشکەوتووی عقارات" : lang === "ar" ? "برو شركة عقارية" : "Advanced Aqarat"}</h3>
              {user?.plan === "agencyPro" && <span style={{ background: `${colors.secondary}15`, color: colors.secondary, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{t.currentPlan}</span>}
            </div>
            <p style={{ fontSize: 28, fontWeight: 800, color: colors.secondary, marginBottom: 4 }}>{appSettings.prices.agencyPro.toLocaleString()} <span style={{ fontSize: 14, fontWeight: 500, color: colors.textSecondary }}>{t.IQD}</span></p>
            <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 12 }}>/ {t.monthlyPlan}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
              {[`${lang === "ku" ? "پۆستی بێسنوور" : "Unlimited posts"}`, `7 ${lang === "ku" ? "بووستی ٣ ڕۆژ" : "3-day boosts"}`, `4 ${lang === "ku" ? "ڤیدیۆ" : "videos"}`].map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><span style={{ color: colors.success }}><Icons.Check /></span> {f}</div>
              ))}
            </div>
            <button onClick={() => {
              setPaymentModal({ planName: lang === "ku" ? "پێشکەوتووی عقارات" : "Advanced Aqarat", amount: appSettings.prices.agencyPro.toLocaleString(), type: "agencyPlan" });
              setPaymentMethod(""); setShowPlans(false);
            }} style={{
              width: "100%", padding: "12px", borderRadius: 12, border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer",
              background: `linear-gradient(135deg, ${colors.secondary}, ${colors.secondaryLight})`, color: "#fff",
            }}>
              {user?.plan === "agencyPro" ? t.active : t.payNow}
            </button>
          </div>
        </>) : (<>

        {/* Free Plan */}
        <div style={{
          background: colors.card, borderRadius: 16, padding: 24, marginBottom: 16,
          border: `2px solid ${user?.plan === "free" ? colors.primary : colors.border}`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>{t.freePlan}</h3>
            {user?.plan === "free" && (
              <span style={{
                background: `${colors.primary}15`, color: colors.primary,
                padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              }}>{t.currentPlan}</span>
            )}
          </div>
          <p style={{ fontSize: 36, fontWeight: 800, color: colors.primary, marginBottom: 4 }}>
            0 <span style={{ fontSize: 16, fontWeight: 500, color: colors.textSecondary }}>{t.IQD}</span>
          </p>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: colors.text }}>
              <span style={{ color: colors.success }}><Icons.Check /></span> {t.freePlanDesc}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: colors.text }}>
              <span style={{ color: colors.success }}><Icons.Check /></span> {t.freePlanFeatures}
            </div>
          </div>
        </div>

        {/* Boost Plan */}
        <div style={{
          background: `linear-gradient(135deg, ${colors.boostBg}, #FFF7ED)`,
          borderRadius: 16, padding: 24, border: `2px solid ${colors.boost}`,
          position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: -20, [isRTL ? "left" : "right"]: -20,
            width: 80, height: 80, borderRadius: "50%", background: `${colors.boost}20`,
          }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ color: colors.boost }}><Icons.Zap /></span>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>{t.boostPlan}</h3>
          </div>

          {[
            { duration: t.boost3Days, price: appSettings.prices.boost3.toLocaleString(), days: 3 },
            { duration: t.boost15Days, price: appSettings.prices.boost7.toLocaleString(), days: 7 },
            { duration: t.boost20Days, price: appSettings.prices.boost20.toLocaleString(), days: 20 },
          ].map((plan, i) => (
            <div key={i} style={{
              background: colors.card, borderRadius: 12, padding: "14px 16px",
              marginBottom: i < 2 ? 10 : 0, display: "flex", justifyContent: "space-between", alignItems: "center",
              border: `1px solid ${colors.border}`,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = colors.boost}
            onMouseLeave={e => e.currentTarget.style.borderColor = colors.border}
            >
              <div>
                <p style={{ fontWeight: 600, fontSize: 15, color: colors.text }}>{plan.duration}</p>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                  {currency === "IQD" ? `${plan.price} ${t.IQD}` : `$${Math.round(parseInt(plan.price.replace(",", "")) / 1300)} ${t.USD}`}
                </p>
              </div>
              <button
                onClick={() => {
                  setPaymentModal({ planName: `${t.boostPlan} — ${plan.duration}`, amount: plan.price, type: "boost", days: plan.days });
                  setPaymentMethod("");
                }}
                style={{
                  background: colors.boost, color: "#fff", border: "none",
                  padding: "8px 20px", borderRadius: 10, fontWeight: 600, fontSize: 13,
                  cursor: "pointer",
                }}
              >
                {t.payNow}
              </button>
            </div>
          ))}
        </div>

        {/* Pro Plan */}
        <div style={{
          background: `linear-gradient(135deg, ${colors.secondary}08, ${colors.primary}05)`,
          borderRadius: 16, padding: 24, border: `2px solid ${colors.secondary}`,
          position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", top: -20, [isRTL ? "left" : "right"]: -20,
            width: 80, height: 80, borderRadius: "50%", background: `${colors.secondary}15`,
          }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 20 }}>👑</span>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>{t.proPlan}</h3>
            {isProActive && (
              <span style={{ background: colors.success, color: "#fff", padding: "2px 8px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>
                {t.active}
              </span>
            )}
          </div>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>{t.proPlanDesc}</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
            {[t.proPlanFeature1, t.proPlanFeature2, t.proPlanFeature3].map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                <span style={{ color: colors.success }}><Icons.Check /></span> {f}
              </div>
            ))}
          </div>

          <div style={{
            background: colors.card, borderRadius: 12, padding: "14px 16px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
            border: `1px solid ${colors.border}`,
          }}>
            <div>
              <p style={{ fontWeight: 700, fontSize: 16, color: colors.text }}>
                {currency === "IQD" ? `${appSettings.prices.pro.toLocaleString()} ${t.IQD}` : "$15"}
              </p>
              <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>/ {t.boost1Month}</p>
            </div>
            <button onClick={() => {
              if (!isProActive) {
                setPaymentModal({ planName: t.proPlan, amount: appSettings.prices.pro.toLocaleString(), type: "pro" });
                setPaymentMethod("");
              }
            }} style={{
              background: `linear-gradient(135deg, ${colors.secondary}, ${colors.secondaryLight})`,
              color: "#fff", border: "none", padding: "10px 24px", borderRadius: 12,
              fontWeight: 700, fontSize: 14, cursor: "pointer",
              boxShadow: `0 2px 10px ${colors.secondary}40`,
            }}>
              {isProActive ? t.active : t.payNow}
            </button>
          </div>

          {isProActive && (
            <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
              <div style={{ flex: 1, background: `${colors.success}10`, borderRadius: 8, padding: 10, textAlign: "center" }}>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>{t.proPlanFeature1}</p>
                <p style={{ fontSize: 16, fontWeight: 700 }}>{proPostsCount}/10</p>
              </div>
              <div style={{ flex: 1, background: `${colors.boost}10`, borderRadius: 8, padding: 10, textAlign: "center" }}>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>{t.proBoostsRemaining}</p>
                <p style={{ fontSize: 16, fontWeight: 700 }}>{2 - proBoostsUsed}/2</p>
              </div>
              <div style={{ flex: 1, background: `${colors.primary}10`, borderRadius: 8, padding: 10, textAlign: "center" }}>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>{t.daysRemaining}</p>
                <p style={{ fontSize: 16, fontWeight: 700 }}>{getDaysRemaining(proSubscription?.expiryDate)}</p>
              </div>
            </div>
          )}
        </div>
        </>)}
      </div>
    </div>
  );

  // Language Picker
  const LangPicker = () => (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div style={{ background: colors.card, borderRadius: 20, padding: 24, width: "100%", maxWidth: 320 }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, textAlign: "center" }}>
          <Icons.Globe /> {t.language}
        </h3>
        {[
          { code: "ku", label: "کوردی", flag: "🟢" },
          { code: "ar", label: "العربية", flag: "🔴" },
          { code: "en", label: "English", flag: "🔵" },
        ].map(l => (
          <button key={l.code} onClick={() => { setLang(l.code); setShowLangPicker(false); }} style={{
            width: "100%", padding: "14px 16px", marginBottom: 8, borderRadius: 12,
            border: lang === l.code ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
            background: lang === l.code ? `${colors.primary}08` : "transparent",
            cursor: "pointer", display: "flex", alignItems: "center", gap: 12,
            fontSize: 16, fontWeight: lang === l.code ? 600 : 400,
            direction: l.code === "en" ? "ltr" : "rtl",
          }}>
            <span style={{ fontSize: 20 }}>{l.flag}</span> {l.label}
          </button>
        ))}
        <div style={{ marginTop: 16, borderTop: `1px solid ${colors.border}`, paddingTop: 16 }}>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 10, textAlign: "center" }}>{t.currency}</p>
          <div style={{ display: "flex", gap: 8 }}>
            {["IQD", "USD"].map(c => (
              <button key={c} onClick={() => setCurrency(c)} style={{
                flex: 1, padding: "10px", borderRadius: 10,
                border: currency === c ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                background: currency === c ? `${colors.primary}08` : "transparent",
                cursor: "pointer", fontWeight: 600, fontSize: 14,
              }}>
                {c === "IQD" ? `${t.dinar} (${t.IQD})` : `${t.dollar} ($)`}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Boost modal for a property
  const BoostModal = () => (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div style={{ background: colors.card, borderRadius: 20, padding: 28, width: "100%", maxWidth: 360 }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <span style={{ fontSize: 40 }}>⚡</span>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginTop: 8 }}>{t.boostPlan}</h3>
        </div>
        {[
          { label: t.boost3Days, price: 2000, usd: 2 },
          { label: t.boost15Days, price: 5000, usd: 4 },
          { label: t.boost20Days, price: 10000, usd: 8 },
        ].map((opt, i) => (
          <button key={i} onClick={() => {
            showToast(t.success);
            setShowBoostModal(false);
          }} style={{
            width: "100%", padding: "16px", marginBottom: 10, borderRadius: 14,
            border: `1.5px solid ${colors.border}`, background: colors.card,
            cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center",
            transition: "all 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = colors.boost; e.currentTarget.style.background = colors.boostBg; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.background = colors.card; }}
          >
            <span style={{ fontWeight: 600, fontSize: 15 }}>{opt.label}</span>
            <span style={{ fontWeight: 700, color: colors.primary }}>
              {currency === "IQD" ? `${opt.price.toLocaleString()} ${t.IQD}` : `$${opt.usd}`}
            </span>
          </button>
        ))}
        <button onClick={() => setShowBoostModal(false)} style={{ ...btnSecondary, width: "100%", marginTop: 4 }}>
          {t.cancel}
        </button>
      </div>
    </div>
  );

  // Renew Post Modal - shows both Free and Boost options
  const RenewModal = () => {
    const renewingPost = myPosts.find(p => p.id === renewPostId);
    if (!renewingPost) return null;

    const canRenewAsFree = !hasFreePost;

    return (
      <div style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000,
        display: "flex", alignItems: "flex-end", justifyContent: "center",
      }}>
        <div style={{
          background: colors.card, width: "100%", maxWidth: 430, borderRadius: "24px 24px 0 0",
          padding: "28px 24px 36px", maxHeight: "85vh", overflowY: "auto",
          animation: "slideUp 0.3s ease",
        }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>{t.renewPostTitle}</h2>
            <button onClick={() => setRenewPostId(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
              <Icons.X />
            </button>
          </div>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 20 }}>{t.renewPostDesc}</p>

          {/* Post being renewed */}
          <div style={{
            background: colors.bg, borderRadius: 12, padding: 14, marginBottom: 20,
            border: `1px solid ${colors.border}`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{
                background: "#dc262615", color: "#dc2626",
                padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600,
              }}>● {t.expired}</span>
            </div>
            <p style={{ fontWeight: 600, fontSize: 14, marginTop: 8 }}>{renewingPost.title}</p>
            <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
              {getLocName(LOCATIONS[renewingPost.governorate], lang)} — {getLocName(LOCATIONS[renewingPost.governorate]?.cities?.[renewingPost.city], lang)}
            </p>
          </div>

          {/* Free Plan Option */}
          <div
            onClick={() => {
              if (canRenewAsFree) {
                renewMyPost(renewPostId, "free", "");
              } else {
                showToast(t.freeRenewNote, "error");
              }
            }}
            style={{
              borderRadius: 14, padding: 16, marginBottom: 10, cursor: canRenewAsFree ? "pointer" : "not-allowed",
              border: `1.5px solid ${canRenewAsFree ? colors.success : colors.border}`,
              background: canRenewAsFree ? `${colors.success}05` : `${colors.bg}`,
              opacity: canRenewAsFree ? 1 : 0.5,
              transition: "all 0.2s",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: canRenewAsFree ? `${colors.success}15` : `${colors.textLight}10`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
              }}>🆓</div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: 15, color: canRenewAsFree ? colors.text : colors.textLight }}>{t.renewAsFree}</p>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{t.freePlanFeatures}</p>
              </div>
              <span style={{ fontWeight: 800, fontSize: 16, color: canRenewAsFree ? colors.success : colors.textLight }}>0</span>
            </div>
            {!canRenewAsFree && (
              <p style={{ fontSize: 11, color: "#dc2626", marginTop: 10, lineHeight: 1.5 }}>
                ⚠️ {t.freeRenewNote}
              </p>
            )}
          </div>

          {/* Boost Plan Options */}
          <div style={{
            borderRadius: 14, padding: 16,
            border: `1.5px solid ${colors.boost}`,
            background: colors.boostBg,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: `${colors.boost}20`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: colors.boost,
              }}><Icons.Zap /></div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 15 }}>{t.renewAsBoost}</p>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{t.boostPlanLabel}</p>
              </div>
            </div>

            {[
              { key: "3days", label: t.boost3Days, priceIQD: 5000, priceUSD: 4 },
              { key: "7days", label: t.boost15Days, priceIQD: 5000, priceUSD: 4 },
              { key: "1month", label: t.boost1Month, priceIQD: 50000, priceUSD: 38 },
            ].map(opt => (
              <button key={opt.key}
                onClick={() => renewMyPost(renewPostId, "boost", opt.key)}
                style={{
                  width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "12px 14px", marginBottom: 8, borderRadius: 10, cursor: "pointer",
                  border: `1px solid ${colors.border}`, background: colors.card,
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = colors.boost; e.currentTarget.style.background = `${colors.boost}08`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.background = colors.card; }}
              >
                <span style={{ fontWeight: 600, fontSize: 14 }}>{opt.label}</span>
                <span style={{ fontWeight: 700, fontSize: 14, color: colors.boost }}>
                  {currency === "IQD" ? `${opt.priceIQD.toLocaleString()} ${t.IQD}` : `$${opt.priceUSD}`}
                </span>
              </button>
            ))}
          </div>

          {/* Pro Plan Option in Renew */}
          {!isProActive && (
            <div style={{ marginTop: 10 }}>
              <div
                onClick={() => { activateProPlan(); renewMyPost(renewPostId, "pro", ""); }}
                style={{
                  borderRadius: 14, padding: 16, cursor: "pointer",
                  border: `1.5px solid ${colors.secondary}`, background: `${colors.secondary}05`,
                  display: "flex", alignItems: "center", gap: 12,
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.background = `${colors.secondary}10`}
                onMouseLeave={e => e.currentTarget.style.background = `${colors.secondary}05`}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 12, background: `${colors.secondary}15`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
                }}>👑</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: 14 }}>{t.proPlan}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }}>{t.proPlanDesc}</p>
                </div>
                <span style={{ fontWeight: 700, fontSize: 13, color: colors.secondary }}>
                  {currency === "IQD" ? `${appSettings.prices.pro.toLocaleString()} ${t.IQD}` : "$15"}
                </span>
              </div>
            </div>
          )}

          {isProActive && (
            <div style={{ marginTop: 10 }}>
              <button
                onClick={() => renewMyPost(renewPostId, "pro", "")}
                style={{
                  width: "100%", borderRadius: 12, padding: 14, cursor: "pointer",
                  border: `1.5px solid ${colors.secondary}`, background: `${colors.secondary}08`,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  fontWeight: 600, fontSize: 14, color: colors.secondary,
                }}
              >
                👑 {t.proPlan} ({proPostsCount}/5)
              </button>
            </div>
          )}

          <button onClick={() => setRenewPostId(null)} style={{ ...btnSecondary, width: "100%", marginTop: 14 }}>
            {t.cancel}
          </button>
        </div>
      </div>
    );
  };

  // Pro Plan Expired Modal
  const ProExpiredModal = () => (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div style={{ background: colors.card, borderRadius: 20, padding: 28, width: "100%", maxWidth: 380, textAlign: "center" }}>
        <div style={{
          width: 70, height: 70, borderRadius: "50%", background: "#dc262610",
          display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
          fontSize: 32,
        }}>⏰</div>
        <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{t.proPlanExpired}</h3>
        <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 24, lineHeight: 1.6 }}>
          {t.renewPostDesc}
        </p>

        {/* All 3 plans */}
        {/* Free */}
        <div onClick={() => { setShowProExpiredModal(false); }} style={{
          borderRadius: 12, padding: 14, marginBottom: 8, cursor: "pointer",
          border: `1.5px solid ${colors.success}`, background: `${colors.success}05`,
          display: "flex", alignItems: "center", gap: 12, textAlign: isRTL ? "right" : "left",
        }}>
          <span style={{ fontSize: 20 }}>🆓</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 600, fontSize: 14 }}>{t.freePlan}</p>
            <p style={{ fontSize: 11, color: colors.textSecondary }}>{t.freePlanDesc}</p>
          </div>
          <span style={{ fontWeight: 700, fontSize: 13, color: colors.success }}>0</span>
        </div>

        {/* Pro */}
        <div onClick={() => { activateProPlan(); setShowProExpiredModal(false); }} style={{
          borderRadius: 12, padding: 14, marginBottom: 8, cursor: "pointer",
          border: `1.5px solid ${colors.secondary}`, background: `${colors.secondary}05`,
          display: "flex", alignItems: "center", gap: 12, textAlign: isRTL ? "right" : "left",
        }}>
          <span style={{ fontSize: 20 }}>👑</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, fontSize: 14 }}>{t.proPlan}</p>
            <p style={{ fontSize: 11, color: colors.textSecondary }}>{t.proPlanDesc}</p>
          </div>
          <span style={{ fontWeight: 700, fontSize: 13, color: colors.secondary }}>
            {currency === "IQD" ? `${appSettings.prices.pro.toLocaleString()} ${t.IQD}` : "$15"}
          </span>
        </div>

        {/* Boost */}
        <div onClick={() => { setShowProExpiredModal(false); setShowPlans(true); }} style={{
          borderRadius: 12, padding: 14, marginBottom: 16, cursor: "pointer",
          border: `1.5px solid ${colors.boost}`, background: colors.boostBg,
          display: "flex", alignItems: "center", gap: 12, textAlign: isRTL ? "right" : "left",
        }}>
          <span style={{ color: colors.boost }}><Icons.Zap /></span>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 600, fontSize: 14 }}>{t.boostPlan}</p>
            <p style={{ fontSize: 11, color: colors.textSecondary }}>{t.boostPlanLabel}</p>
          </div>
          <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
        </div>

        <button onClick={() => setShowProExpiredModal(false)} style={{ ...btnSecondary, width: "100%" }}>
          {t.cancel}
        </button>
      </div>
    </div>
  );

  // Add Property - rendered as inline JSX to prevent keyboard losing focus
  const handleAddPhoto = () => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = "image/*"; input.multiple = true;
    input.onchange = async (e) => {
      const files = Array.from(e.target.files || []);
      for (const file of files) {
        const id = Date.now() + Math.random();
        // Show preview immediately
        const reader = new FileReader();
        reader.onload = ev => {
          setNewProperty(p => ({ ...p, photos: [...p.photos, { id, url: ev.target.result, uploading: true }] }));
        };
        reader.readAsDataURL(file);
        // Upload to Cloudinary
        try {
          const result = await uploadToCloudinary(file, (pct) => {
            setNewProperty(p => ({ ...p, photos: p.photos.map(ph => ph.id === id ? { ...ph, progress: pct } : ph) }));
          });
          setNewProperty(p => ({ ...p, photos: p.photos.map(ph => ph.id === id ? { id, url: result.url, publicId: result.publicId, uploading: false } : ph) }));
        } catch {
          setNewProperty(p => ({ ...p, photos: p.photos.filter(ph => ph.id !== id) }));
          showToast(lang === "ku" ? "وێنەکە ئەپلۆد نەبوو" : "Photo upload failed", "error");
        }
      }
    };
    input.click();
  };

  const removePhoto = (photoId) => {
    setNewProperty(p => ({ ...p, photos: p.photos.filter(ph => ph.id !== photoId) }));
  };

  function renderAddProperty() {
    if (!user) {
      return (
        <div style={{ padding: 24, textAlign: "center", marginTop: 80 }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🔐</div>
          <p style={{ fontSize: 16, color: colors.textSecondary, marginBottom: 20 }}>{t.loginRequired}</p>
          <button onClick={() => setShowAuth(true)} style={btnPrimary}>{t.login}</button>
        </div>
      );
    }

    if (!user.verified && !isBusinessAccount) {
      return (
        <div style={{ padding: 24, textAlign: "center", marginTop: 80 }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%", background: `${colors.warning}15`,
            display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px",
            color: colors.warning, fontSize: 36,
          }}>🛡️</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{t.verificationRequired}</h3>
          <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 24, lineHeight: 1.6 }}>
            {t.verifyDesc}
          </p>
          <button onClick={() => setShowVerifyModal(true)} style={btnPrimary}>{t.verifyAccount}</button>
        </div>
      );
    }

    // Business accounts need admin approval, not verification
    if (isBusinessAccount && user.pendingApproval) {
      return (
        <div style={{ padding: 24, textAlign: "center", marginTop: 80 }}>
          <div style={{
            width: 80, height: 80, borderRadius: "50%", background: `${colors.warning}15`,
            display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px",
            color: colors.warning, fontSize: 36,
          }}>⏳</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
            {lang === "ku" ? "چاوەڕوانی ئەپرووڤ" : lang === "ar" ? "في انتظار الموافقة" : "Pending Approval"}
          </h3>
          <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 12, lineHeight: 1.6 }}>
            {lang === "ku" ? "ئەکاونتەکەت لە لایەن ئەدمینەوە پشکنین دەکرێت. تکایە چاوەڕوانبە." : lang === "ar" ? "حسابك قيد المراجعة من قبل الإدارة. يرجى الانتظار." : "Your account is being reviewed by admin. Please wait."}
          </p>
          <div style={{
            background: colors.card, borderRadius: 14, padding: 16, border: `1px solid ${colors.border}`, marginBottom: 16,
            textAlign: isRTL ? "right" : "left",
          }}>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              {lang === "ku" ? "زانیاری ئەکاونت:" : lang === "ar" ? "معلومات الحساب:" : "Account Info:"}
            </p>
            <p style={{ fontSize: 12, color: colors.textSecondary }}>📋 {user.name}</p>
            <p style={{ fontSize: 12, color: colors.textSecondary }}>📍 {user.governorate ? getLocName(LOCATIONS[user.governorate], lang) : ""} {user.street ? `— ${user.street}` : ""}</p>
            <p style={{ fontSize: 12, color: colors.textSecondary }}>📧 {user.email}</p>
          </div>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px",
            borderRadius: 10, background: `${colors.warning}10`, color: colors.warning, fontSize: 13, fontWeight: 600,
          }}>
            ⏳ {t.pendingApproval}
          </div>
        </div>
      );
    }

    // Company accounts can only add projects, not regular posts
    if (isBusinessAccount && user.businessType === "company") {
      const cp = companyProject;
      const setCP = setCompanyProject;
      const step = companyProjStep;

      const COMPANY_AMENITIES = [
        { id: "balcony", ku: "باڵکۆن", icon: "🏠" },
        { id: "doubleGlazing", ku: "پەنجەرەی دەبڵ جام", icon: "🪟" },
        { id: "storage", ku: "کۆگا", icon: "📦" },
        { id: "electricity24", ku: "کارەبی ٢٤ کاتژمێری", icon: "⚡" },
        { id: "internet", ku: "ئەنتەرنێت", icon: "🌐" },
        { id: "greenery", ku: "سەوزایی", icon: "🌿" },
        { id: "market", ku: "مارکێت", icon: "🛒" },
        { id: "shops", ku: "فرۆشگا", icon: "🏪" },
        { id: "school", ku: "قوتابخانە", icon: "🏫" },
        { id: "maintenance", ku: "چاککردنەوە", icon: "🔧" },
        { id: "wardrobe", ku: "ژووری جل و بەرگ", icon: "👔" },
        { id: "nursery", ku: "دایەنگە", icon: "🍼" },
        { id: "kidsGarden", ku: "باخچەی ساوایان", icon: "🎠" },
        { id: "centralAC", ku: "دەکتی موبەریدە", icon: "❄️" },
        { id: "solar", ku: "سیستەمی وزەی خۆر", icon: "☀️" },
        { id: "smartElec", ku: "سیستەمی کارەبای زیرەک", icon: "💡" },
        { id: "heatInsulation", ku: "دابرینی گەرمی", icon: "🏗️" },
        { id: "waterSystem", ku: "سیستەمی ئاودان", icon: "💧" },
        { id: "generator", ku: "موبەریدە", icon: "🔋" },
        { id: "water24", ku: "٢٤ کاتژمێر ئاو", icon: "🚰" },
        { id: "moroccanCeiling", ku: "سەقفی مەغریبی", icon: "✨" },
        { id: "separateKitchen", ku: "مەتبەخی جیاکراوە", icon: "🍳" },
        { id: "airExchange", ku: "سیستەمی هەوا گۆرکێ", icon: "💨" },
        { id: "underfloorHeat", ku: "زۆنی زێر", icon: "🌡️" },
        { id: "streetLights", ku: "رووناکی سەر شەقامەکان", icon: "🏮" },
        { id: "garbageSystem", ku: "زبڵدان", icon: "🗑️" },
        { id: "kidsPlayroom", ku: "هۆڵی داخراوی یاری منداڵان", icon: "🎮" },
        { id: "pool", ku: "مەلەوانگە", icon: "🏊" },
        { id: "gym", ku: "جیم", icon: "💪" },
        { id: "security", ku: "پاسەوانی", icon: "🔐" },
        { id: "elevator", ku: "ئەسانسێر", icon: "🛗" },
        { id: "parking", ku: "پارکینگ", icon: "🅿️" },
      ];

      const PROP_TYPES = [
        { id: "apartment", ku: "شووقە", icon: "🏢" },
        { id: "house", ku: "خانوو", icon: "🏠" },
        { id: "commercial", ku: "موڵکی بازرگانی", icon: "🏪" },
        { id: "villa", ku: "ڤیلا", icon: "🏡" },
        { id: "land", ku: "زەوی", icon: "🌿" },
      ];

      const inp = {
        width: "100%", padding: "11px 14px", borderRadius: 12,
        border: `1.5px solid ${colors.border}`, fontSize: 13,
        outline: "none", boxSizing: "border-box",
        background: colors.bg, color: colors.text, marginBottom: 10,
        fontFamily: "inherit",
      };

      const sectionTitle = (icon, text) => (
        <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, marginTop: 4, display: "flex", alignItems: "center", gap: 6 }}>
          <span>{icon}</span> {text}
        </p>
      );

      const Toggle = ({ on, onToggle }) => (
        <button onClick={onToggle} style={{
          width: 40, height: 22, borderRadius: 11, border: "none", cursor: "pointer",
          background: on ? colors.primary : `${colors.border}`,
          position: "relative", flexShrink: 0, transition: "background 0.2s",
        }}>
          <div style={{
            width: 16, height: 16, borderRadius: "50%", background: "#fff",
            position: "absolute", top: 3,
            [isRTL ? "right" : "left"]: on ? (isRTL ? 3 : 21) : (isRTL ? 21 : 3),
            transition: "all 0.2s",
            boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
          }} />
        </button>
      );

      const stepLabel = [
        { n: 1, ku: "پرۆژە" }, { n: 2, ku: "زانیاری" },
        { n: 3, ku: "تایبەتمەندی" }, { n: 4, ku: "یەکەکان" }, { n: 5, ku: "پارەدان" },
      ];

      const goNext = (to) => () => setCompanyProjStep(to);
      const goBack = (to) => () => setCompanyProjStep(to);

      return (
        <div style={{ paddingBottom: 100, direction: t.dir }}>

          {/* ── Gradient Header + Steps ── */}
          <div style={{
            background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight || colors.primary}bb 100%)`,
            padding: "20px 20px 0", color: "#fff",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🏗️</div>
              <div>
                <h2 style={{ fontSize: 19, fontWeight: 800 }}>{lang === "ku" ? "زیادکردنی پرۆژە" : "Add Project"}</h2>
                <p style={{ fontSize: 11, opacity: 0.75 }}>{user.name || user.companyName}</p>
              </div>
            </div>

            {/* Step bar */}
            <div style={{ display: "flex", marginTop: 18, position: "relative" }}>
              {/* connector line */}
              <div style={{ position: "absolute", top: 13, [isRTL ? "right" : "left"]: 22, width: "calc(100% - 44px)", height: 2, background: "rgba(255,255,255,0.2)", zIndex: 0 }} />
              <div style={{ position: "absolute", top: 13, [isRTL ? "right" : "left"]: 22, width: `calc((100% - 44px) * ${(step - 1) / (stepLabel.length - 1)})`, height: 2, background: "rgba(255,255,255,0.7)", zIndex: 1, transition: "width 0.4s" }} />
              {stepLabel.map((s) => (
                <div key={s.n} onClick={() => step > s.n && setCompanyProjStep(s.n)} style={{
                  flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, cursor: step > s.n ? "pointer" : "default", position: "relative", zIndex: 2,
                }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: "50%", fontSize: 10, fontWeight: 800,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: step > s.n ? "rgba(255,255,255,0.9)" : step === s.n ? "#fff" : "rgba(255,255,255,0.2)",
                    color: step >= s.n ? colors.primary : "rgba(255,255,255,0.6)",
                    boxShadow: step === s.n ? "0 0 0 3px rgba(255,255,255,0.3)" : "none",
                    transition: "all 0.3s",
                  }}>
                    {step > s.n ? "✓" : s.n}
                  </div>
                  <span style={{ fontSize: 9, opacity: step === s.n ? 1 : 0.55, whiteSpace: "nowrap", paddingBottom: 10 }}>{s.ku}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Form Body ── */}
          <div style={{ padding: "20px 18px 0" }}>

            {/* ════ STEP 1: Project Basics ════ */}
            {step === 1 && (
              <div>
                {/* Project Photos */}
                {sectionTitle("📸", lang === "ku" ? "وێنەکانی پرۆژە" : "Project Photos")}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                  {cp.projectImages.map((img, i) => (
                    <div key={i} style={{ width: 80, height: 80, borderRadius: 12, background: `url(${img}) center/cover`, position: "relative", border: `1.5px solid ${colors.border}` }}>
                      <button onClick={() => setCP(p => ({ ...p, projectImages: p.projectImages.filter((_, j) => j !== i) }))} style={{ position: "absolute", top: -7, right: -7, width: 20, height: 20, borderRadius: "50%", background: "#dc2626", color: "#fff", border: "2px solid #fff", fontSize: 9, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>✕</button>
                    </div>
                  ))}
                  <label style={{ width: 80, height: 80, borderRadius: 12, border: `2px dashed ${colors.primary}50`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", background: `${colors.primary}05`, gap: 4 }}>
                    <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={e => Array.from(e.target.files).forEach(file => { const r = new FileReader(); r.onload = ev => setCP(p => ({ ...p, projectImages: [...p.projectImages, ev.target.result] })); r.readAsDataURL(file); })} />
                    <span style={{ fontSize: 24 }}>📷</span>
                    <span style={{ fontSize: 9, color: colors.primary, fontWeight: 600 }}>{lang === "ku" ? "زیاد" : "Add"}</span>
                  </label>
                </div>

                {sectionTitle("📝", lang === "ku" ? "ناوی پرۆژە" : "Project Name")}
                <input value={cp.name} onChange={e => setCP(p => ({ ...p, name: e.target.value }))} style={inp} placeholder={lang === "ku" ? "ناوی پرۆژەکە بنووسە..." : "Project name..."} />

                {sectionTitle("📍", lang === "ku" ? "ناونیشانی پرۆژە" : "Project Address")}
                <select value={cp.governorate} onChange={e => setCP(p => ({ ...p, governorate: e.target.value, city: "" }))} style={inp}>
                  {Object.entries(LOCATIONS).map(([k, v]) => <option key={k} value={k}>{getLocName(v, lang)}</option>)}
                </select>
                {cp.governorate && (
                  <select value={cp.city} onChange={e => setCP(p => ({ ...p, city: e.target.value }))} style={inp}>
                    <option value="">{t.allCities}</option>
                    {Object.entries(LOCATIONS[cp.governorate]?.cities || {}).map(([k, v]) => <option key={k} value={k}>{getLocName(v, lang)}</option>)}
                  </select>
                )}
                <input value={cp.address} onChange={e => setCP(p => ({ ...p, address: e.target.value }))} style={inp} placeholder={lang === "ku" ? "ناونیشانی وردتر / ناوی کۆلان..." : "Detailed address..."} />

                <button onClick={() => { if (!cp.name) { showToast(t.fillAllFields, "error"); return; } setCompanyProjStep(2); }} style={{ ...btnPrimary, width: "100%", marginTop: 6, padding: "14px" }}>
                  {lang === "ku" ? "دواتر" : "Next"} →
                </button>
              </div>
            )}

            {/* ════ STEP 2: Info ════ */}
            {step === 2 && (
              <div>
                {sectionTitle("🏗️", lang === "ku" ? "حاڵەتی پرۆژە" : "Project Status")}
                <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                  {[
                    { v: "under_construction", ku: "لەژێر کارکردندایە", icon: "🔨" },
                    { v: "completed", ku: "تەواوبووە", icon: "✅" },
                    { v: "pre_sale", ku: "پێشفرۆشتن", icon: "📋" },
                  ].map(s => (
                    <button key={s.v} onClick={() => setCP(p => ({ ...p, status: s.v }))} style={{
                      flex: 1, padding: "10px 4px", borderRadius: 12, fontSize: 10, fontWeight: 700, cursor: "pointer",
                      border: cp.status === s.v ? `2px solid ${colors.primary}` : `1.5px solid ${colors.border}`,
                      background: cp.status === s.v ? `${colors.primary}10` : colors.card,
                      color: cp.status === s.v ? colors.primary : colors.textSecondary,
                    }}>
                      <div style={{ fontSize: 18, marginBottom: 4 }}>{s.icon}</div>
                      {s.ku}
                    </button>
                  ))}
                </div>

                {sectionTitle("🏠", lang === "ku" ? "جۆری موڵک" : "Property Types")}
                <p style={{ fontSize: 10, color: colors.textSecondary, marginTop: -6, marginBottom: 8 }}>{lang === "ku" ? "دەتوانێت هەموو دیاری بکرێت" : "Multiple selection allowed"}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 16 }}>
                  {PROP_TYPES.map(pt => (
                    <button key={pt.id} onClick={() => setCP(p => ({ ...p, types: p.types.includes(pt.id) ? p.types.filter(x => x !== pt.id) : [...p.types, pt.id] }))} style={{
                      padding: "8px 14px", borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: "pointer",
                      border: cp.types.includes(pt.id) ? `2px solid ${colors.primary}` : `1.5px solid ${colors.border}`,
                      background: cp.types.includes(pt.id) ? `${colors.primary}12` : colors.card,
                      color: cp.types.includes(pt.id) ? colors.primary : colors.textSecondary,
                      display: "flex", alignItems: "center", gap: 5,
                    }}>{pt.icon} {pt.ku}</button>
                  ))}
                </div>

                {sectionTitle("💰", lang === "ku" ? "نرخ (دەستپێدەکات لە — هەتا)" : "Price Range")}
                <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  <input value={cp.priceMin} onChange={e => setCP(p => ({ ...p, priceMin: e.target.value }))} style={{ ...inp, flex: 1, marginBottom: 0 }} placeholder={lang === "ku" ? "دەستپێک" : "From"} type="number" />
                  <span style={{ lineHeight: "44px", color: colors.textSecondary, fontSize: 16 }}>—</span>
                  <input value={cp.priceMax} onChange={e => setCP(p => ({ ...p, priceMax: e.target.value }))} style={{ ...inp, flex: 1, marginBottom: 0 }} placeholder={lang === "ku" ? "کۆتایی" : "To"} type="number" />
                </div>
                <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                  {["USD", "IQD"].map(cur => (
                    <button key={cur} onClick={() => setCP(p => ({ ...p, currency: cur }))} style={{
                      flex: 1, padding: "9px", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer",
                      border: cp.currency === cur ? `2px solid ${colors.secondary}` : `1.5px solid ${colors.border}`,
                      background: cp.currency === cur ? `${colors.secondary}12` : colors.card,
                      color: cp.currency === cur ? colors.secondary : colors.textSecondary,
                    }}>
                      {cur === "USD" ? "🇺🇸 $ دۆلار" : "🇮🇶 IQD دینار"}
                    </button>
                  ))}
                </div>

                {sectionTitle("📋", lang === "ku" ? "وەسف و زانیاری" : "Description")}
                <textarea value={cp.description} onChange={e => setCP(p => ({ ...p, description: e.target.value }))} style={{ ...inp, height: 90, resize: "none" }} placeholder={lang === "ku" ? "وەسفی پرۆژەکە بنووسە..." : "Describe the project..."} />

                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button onClick={goBack(1)} style={{ flex: 1, padding: "13px", borderRadius: 12, border: `1.5px solid ${colors.border}`, background: "none", fontWeight: 700, cursor: "pointer", color: colors.text }}>← {lang === "ku" ? "گەڕانەوە" : "Back"}</button>
                  <button onClick={() => { if (!cp.types.length) { showToast(lang === "ku" ? "جۆری موڵک دیاری بکە" : "Select property type", "error"); return; } setCompanyProjStep(3); }} style={{ ...btnPrimary, flex: 2, padding: "13px" }}>
                    {lang === "ku" ? "دواتر" : "Next"} →
                  </button>
                </div>
              </div>
            )}

            {/* ════ STEP 3: Amenities ════ */}
            {step === 3 && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <p style={{ fontSize: 13, fontWeight: 700 }}>✨ {lang === "ku" ? "تایبەتمەندیەکان" : "Amenities"}</p>
                  <span style={{ fontSize: 12, color: colors.primary, fontWeight: 700, background: `${colors.primary}10`, padding: "3px 10px", borderRadius: 20 }}>
                    {cp.amenities.length} {lang === "ku" ? "دیاریکراو" : "selected"}
                  </span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
                  {COMPANY_AMENITIES.map(a => (
                    <button key={a.id} onClick={() => setCP(p => ({ ...p, amenities: p.amenities.includes(a.id) ? p.amenities.filter(x => x !== a.id) : [...p.amenities, a.id] }))} style={{
                      padding: "7px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: "pointer",
                      display: "flex", alignItems: "center", gap: 5,
                      background: cp.amenities.includes(a.id) ? `${colors.primary}12` : colors.card,
                      color: cp.amenities.includes(a.id) ? colors.primary : colors.textSecondary,
                      border: cp.amenities.includes(a.id) ? `1.5px solid ${colors.primary}40` : `1px solid ${colors.border}`,
                    }}>{a.icon} {a.ku}</button>
                  ))}
                </div>

                {/* Custom amenity */}
                <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "center" }}>
                  <input id="cpCustomAm" style={{ ...inp, flex: 1, marginBottom: 0 }} placeholder={lang === "ku" ? "+ تایبەتمەندیی تر زیاد بکە..." : "Add custom amenity..."} />
                  <button onClick={() => {
                    const val = document.getElementById("cpCustomAm")?.value?.trim();
                    if (val) { setCP(p => ({ ...p, amenities: [...p.amenities, val] })); document.getElementById("cpCustomAm").value = ""; }
                  }} style={{ padding: "11px 14px", borderRadius: 12, background: colors.primary, color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", fontSize: 13, whiteSpace: "nowrap" }}>
                    {lang === "ku" ? "زیاد" : "Add"}
                  </button>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={goBack(2)} style={{ flex: 1, padding: "13px", borderRadius: 12, border: `1.5px solid ${colors.border}`, background: "none", fontWeight: 700, cursor: "pointer", color: colors.text }}>← {lang === "ku" ? "گەڕانەوە" : "Back"}</button>
                  <button onClick={goNext(4)} style={{ ...btnPrimary, flex: 2, padding: "13px" }}>{lang === "ku" ? "دواتر" : "Next"} →</button>
                </div>
              </div>
            )}

            {/* ════ STEP 4: Units + Floor Plan ════ */}
            {step === 4 && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <p style={{ fontSize: 13, fontWeight: 700 }}>🏠 {lang === "ku" ? "جۆرەکانی یەکە" : "Unit Types"}</p>
                  <button onClick={() => setCP(p => ({ ...p, units: [...p.units, { id: Date.now(), type: cp.types[0] || "apartment", area: "", bedrooms: "", bathrooms: "", balconies: "", price: "", floorPlans: [] }] }))} style={{
                    background: `${colors.primary}10`, color: colors.primary, border: `1px solid ${colors.primary}30`, borderRadius: 10, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer",
                  }}>+ {lang === "ku" ? "جۆری تر" : "Add Type"}</button>
                </div>

                {cp.units.map((unit, ui) => (
                  <div key={unit.id} style={{ background: colors.card, borderRadius: 16, overflow: "hidden", marginBottom: 14, border: `1.5px solid ${colors.border}` }}>
                    {/* Unit header */}
                    <div style={{ background: `${colors.primary}08`, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <p style={{ fontWeight: 800, fontSize: 13, color: colors.primary }}>
                        {PROP_TYPES.find(p => p.id === unit.type)?.icon || "🏠"} {lang === "ku" ? `جۆر ${ui + 1}` : `Type ${ui + 1}`}
                      </p>
                      {cp.units.length > 1 && (
                        <button onClick={() => setCP(p => ({ ...p, units: p.units.filter((_, i) => i !== ui) }))} style={{ background: "#dc262615", color: "#dc2626", border: "none", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>🗑️ {lang === "ku" ? "سڕینەوە" : "Remove"}</button>
                      )}
                    </div>
                    <div style={{ padding: "12px 14px" }}>
                      {/* Type selector */}
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                        {PROP_TYPES.filter(pt => cp.types.includes(pt.id) || cp.types.length === 0).map(pt => (
                          <button key={pt.id} onClick={() => setCP(p => ({ ...p, units: p.units.map((u, i) => i === ui ? { ...u, type: pt.id } : u) }))} style={{
                            padding: "5px 10px", borderRadius: 16, fontSize: 10, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 4,
                            border: unit.type === pt.id ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                            background: unit.type === pt.id ? `${colors.primary}12` : "transparent",
                            color: unit.type === pt.id ? colors.primary : colors.textSecondary,
                          }}>{pt.icon} {pt.ku}</button>
                        ))}
                      </div>

                      {/* Area + Rooms grid */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                        {[
                          { field: "area", placeholder: lang === "ku" ? "مەتر (m²)" : "Area m²", icon: "📐" },
                          { field: "bedrooms", placeholder: lang === "ku" ? "ژووری نووستن" : "Bedrooms", icon: "🛏️" },
                          { field: "bathrooms", placeholder: lang === "ku" ? "حەمام" : "Bathrooms", icon: "🚿" },
                          { field: "balconies", placeholder: lang === "ku" ? "باڵکۆن" : "Balconies", icon: "🌅" },
                        ].map(f => (
                          <div key={f.field} style={{ display: "flex", alignItems: "center", gap: 7, background: colors.bg, borderRadius: 10, padding: "9px 11px", border: `1px solid ${colors.border}` }}>
                            <span style={{ fontSize: 15, flexShrink: 0 }}>{f.icon}</span>
                            <input type="number" value={unit[f.field] || ""} onChange={e => setCP(p => ({ ...p, units: p.units.map((u, i) => i === ui ? { ...u, [f.field]: e.target.value } : u) }))} style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 12, color: colors.text, fontFamily: "inherit" }} placeholder={f.placeholder} />
                          </div>
                        ))}
                      </div>

                      {/* Unit price */}
                      <div style={{ display: "flex", alignItems: "center", gap: 8, background: `${colors.secondary}08`, borderRadius: 10, padding: "10px 12px", border: `1px solid ${colors.secondary}20`, marginBottom: 12 }}>
                        <span style={{ fontSize: 16 }}>💰</span>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 9, color: colors.textSecondary, marginBottom: 2, fontWeight: 600 }}>{lang === "ku" ? "نرخی ئەم جۆرە" : "Price for this type"}</p>
                          <input type="number" value={unit.price || ""} onChange={e => setCP(p => ({ ...p, units: p.units.map((u, i) => i === ui ? { ...u, price: e.target.value } : u) }))} style={{ width: "100%", border: "none", background: "transparent", outline: "none", fontSize: 14, fontWeight: 700, color: colors.secondary, fontFamily: "inherit" }} placeholder="0" />
                        </div>
                        <span style={{ fontSize: 11, color: colors.textSecondary, fontWeight: 600, flexShrink: 0 }}>{cp.currency || "USD"}</span>
                      </div>

                      {/* Floor Plan for this unit type */}
                      <p style={{ fontSize: 11, fontWeight: 700, marginBottom: 7, color: colors.textSecondary }}>🗺️ {lang === "ku" ? "نەخشەی ئەم جۆرە (Floor Plan)" : "Floor Plan for this type"}</p>
                      <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                        {(unit.floorPlans || []).map((img, fi) => (
                          <div key={fi} style={{ width: 70, height: 70, borderRadius: 10, background: `url(${img}) center/cover`, position: "relative", border: `1px solid ${colors.border}` }}>
                            <button onClick={() => setCP(p => ({ ...p, units: p.units.map((u, i) => i === ui ? { ...u, floorPlans: u.floorPlans.filter((_, j) => j !== fi) } : u) }))} style={{ position: "absolute", top: -6, right: -6, width: 18, height: 18, borderRadius: "50%", background: "#dc2626", color: "#fff", border: "1.5px solid #fff", fontSize: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>✕</button>
                          </div>
                        ))}
                        <label style={{ width: 70, height: 70, borderRadius: 10, border: `2px dashed ${colors.primary}40`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", background: `${colors.primary}04`, gap: 3 }}>
                          <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={e => Array.from(e.target.files).forEach(file => { const r = new FileReader(); r.onload = ev => setCP(p => ({ ...p, units: p.units.map((u, i) => i === ui ? { ...u, floorPlans: [...(u.floorPlans || []), ev.target.result] } : u) })); r.readAsDataURL(file); })} />
                          <span style={{ fontSize: 20 }}>🗺️</span>
                          <span style={{ fontSize: 8, color: colors.primary, fontWeight: 600 }}>{lang === "ku" ? "نەخشە" : "Plan"}</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}

                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button onClick={goBack(3)} style={{ flex: 1, padding: "13px", borderRadius: 12, border: `1.5px solid ${colors.border}`, background: "none", fontWeight: 700, cursor: "pointer", color: colors.text }}>← {lang === "ku" ? "گەڕانەوە" : "Back"}</button>
                  <button onClick={goNext(5)} style={{ ...btnPrimary, flex: 2, padding: "13px" }}>{lang === "ku" ? "دواتر" : "Next"} →</button>
                </div>
              </div>
            )}

            {/* ════ STEP 5: Payment + Contact ════ */}
            {step === 5 && (
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>💳 {lang === "ku" ? "شێوازی پارەدان" : "Payment Methods"}</p>

                {/* Cash */}
                <div style={{ background: colors.card, borderRadius: 14, marginBottom: 10, border: `1.5px solid ${cp.paymentMethods?.cash ? colors.primary : colors.border}`, overflow: "hidden" }}>
                  <div style={{ padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 20 }}>💵</span>
                      <p style={{ fontWeight: 700, fontSize: 13 }}>{lang === "ku" ? "نرخی گشتی (Cash)" : "Cash Price"}</p>
                    </div>
                    <Toggle on={cp.paymentMethods?.cash} onToggle={() => setCP(p => ({ ...p, paymentMethods: { ...p.paymentMethods, cash: !p.paymentMethods?.cash } }))} />
                  </div>
                  {cp.paymentMethods?.cash && (
                    <div style={{ padding: "0 16px 14px" }}>
                      <input value={cp.cashPrice || ""} onChange={e => setCP(p => ({ ...p, cashPrice: e.target.value }))} style={inp} placeholder={lang === "ku" ? "نرخی گشتی..." : "Total cash price"} type="number" />
                    </div>
                  )}
                </div>

                {/* Down payment + Installments */}
                <div style={{ background: colors.card, borderRadius: 14, marginBottom: 10, border: `1.5px solid ${cp.paymentMethods?.installment ? colors.primary : colors.border}`, overflow: "hidden" }}>
                  <div style={{ padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 20 }}>📅</span>
                      <p style={{ fontWeight: 700, fontSize: 13 }}>{lang === "ku" ? "پێشەکی + قیستەکان" : "Down Payment + Installments"}</p>
                    </div>
                    <Toggle on={cp.paymentMethods?.installment} onToggle={() => setCP(p => ({ ...p, paymentMethods: { ...p.paymentMethods, installment: !p.paymentMethods?.installment } }))} />
                  </div>
                  {cp.paymentMethods?.installment && (
                    <div style={{ padding: "0 16px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7, background: colors.bg, borderRadius: 10, padding: "9px 12px", border: `1px solid ${colors.border}`, marginBottom: 10 }}>
                        <span>🏦</span>
                        <input value={cp.downPayment || ""} onChange={e => setCP(p => ({ ...p, downPayment: e.target.value }))} style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 13, fontFamily: "inherit", color: colors.text }} placeholder={lang === "ku" ? "بڕی پێشەکی..." : "Down payment"} type="number" />
                        <span style={{ fontSize: 11, color: colors.textSecondary }}>{cp.currency || "USD"}</span>
                      </div>

                      <p style={{ fontSize: 11, fontWeight: 700, color: colors.textSecondary, marginBottom: 8 }}>
                        {lang === "ku" ? "پلانەکانی قیست — دەتوانیت زیاد بکەیت:" : "Installment plans — add as many as needed:"}
                      </p>

                      {(cp.installmentPlans || []).map((plan, pi) => (
                        <div key={pi} style={{ display: "flex", gap: 7, marginBottom: 7, alignItems: "center" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 5, flex: 1, background: colors.bg, borderRadius: 10, padding: "8px 10px", border: `1px solid ${colors.border}` }}>
                            <span style={{ fontSize: 11 }}>📆</span>
                            <input value={plan.months} onChange={e => setCP(p => ({ ...p, installmentPlans: p.installmentPlans.map((pl, i) => i === pi ? { ...pl, months: e.target.value } : pl) }))} style={{ width: "100%", border: "none", background: "transparent", outline: "none", fontSize: 12, fontFamily: "inherit", color: colors.text }} placeholder={lang === "ku" ? "مانگ" : "Months"} type="number" />
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 5, flex: 2, background: colors.bg, borderRadius: 10, padding: "8px 10px", border: `1px solid ${colors.border}` }}>
                            <span style={{ fontSize: 11 }}>💰</span>
                            <input value={plan.monthly} onChange={e => setCP(p => ({ ...p, installmentPlans: p.installmentPlans.map((pl, i) => i === pi ? { ...pl, monthly: e.target.value } : pl) }))} style={{ width: "100%", border: "none", background: "transparent", outline: "none", fontSize: 12, fontFamily: "inherit", color: colors.text }} placeholder={lang === "ku" ? "قیستی مانگانە" : "Monthly"} type="number" />
                          </div>
                          <button onClick={() => setCP(p => ({ ...p, installmentPlans: p.installmentPlans.filter((_, i) => i !== pi) }))} style={{ background: "#dc262612", color: "#dc2626", border: "none", borderRadius: 8, padding: "9px", fontSize: 13, cursor: "pointer", flexShrink: 0 }}>✕</button>
                        </div>
                      ))}

                      <button onClick={() => setCP(p => ({ ...p, installmentPlans: [...(p.installmentPlans || []), { months: "", monthly: "" }] }))} style={{ width: "100%", padding: "9px", borderRadius: 10, border: `1.5px dashed ${colors.primary}50`, background: `${colors.primary}05`, color: colors.primary, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                        + {lang === "ku" ? "پلانی تر زیاد بکە" : "Add Installment Plan"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Bank */}
                <div style={{ background: colors.card, borderRadius: 14, marginBottom: 16, border: `1.5px solid ${cp.paymentMethods?.bank ? colors.primary : colors.border}` }}>
                  <div style={{ padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 20 }}>🏦</span>
                      <p style={{ fontWeight: 700, fontSize: 13 }}>{lang === "ku" ? "قیستی بانک" : "Bank Installment"}</p>
                    </div>
                    <Toggle on={cp.paymentMethods?.bank} onToggle={() => setCP(p => ({ ...p, paymentMethods: { ...p.paymentMethods, bank: !p.paymentMethods?.bank } }))} />
                  </div>
                </div>

                {/* Contact */}
                {sectionTitle("📞", lang === "ku" ? "ژمارەی پەیوەندی بە کۆمپانیاوە" : "Contact Number")}
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: colors.card, borderRadius: 12, padding: "11px 14px", border: `1.5px solid ${colors.border}`, marginBottom: 20 }}>
                  <span style={{ fontSize: 16 }}>📱</span>
                  <input value={cp.contactPhone} onChange={e => setCP(p => ({ ...p, contactPhone: e.target.value }))} style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 14, fontFamily: "inherit", color: colors.text }} placeholder="+964 7XX XXX XXXX" dir="ltr" />
                </div>

                {/* Summary card */}
                <div style={{ background: `${colors.primary}06`, borderRadius: 14, padding: 14, marginBottom: 16, border: `1px solid ${colors.primary}15` }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: colors.primary, marginBottom: 8 }}>📋 {lang === "ku" ? "کورتەی پرۆژە" : "Project Summary"}</p>
                  <p style={{ fontSize: 12, color: colors.text, marginBottom: 3 }}>🏗️ {cp.name || "—"}</p>
                  <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 3 }}>📍 {cp.governorate ? getLocName(LOCATIONS[cp.governorate], lang) : "—"} {cp.address ? `— ${cp.address}` : ""}</p>
                  <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 3 }}>🏠 {cp.types.map(t => PROP_TYPES.find(p => p.id === t)?.ku).join("، ") || "—"}</p>
                  <p style={{ fontSize: 12, color: colors.textSecondary }}>💰 {cp.priceMin && cp.priceMax ? `${Number(cp.priceMin).toLocaleString()} — ${Number(cp.priceMax).toLocaleString()} ${cp.currency || "USD"}` : "—"}</p>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={goBack(4)} style={{ flex: 1, padding: "13px", borderRadius: 12, border: `1.5px solid ${colors.border}`, background: "none", fontWeight: 700, cursor: "pointer", color: colors.text }}>← {lang === "ku" ? "گەڕانەوە" : "Back"}</button>
                  <button onClick={() => {
                    if (!cp.name) { showToast(t.fillAllFields, "error"); return; }
                    showToast(lang === "ku" ? "✅ پرۆژەکە بڵاوکرایەوە!" : "✅ Project published!", "success");
                    setCompanyProject({ name: "", address: "", governorate: "erbil", city: "", status: "under_construction", types: [], priceMin: "", priceMax: "", amenities: [], description: "", projectImages: [], units: [{ id: 1, type: "apartment", area: "", bedrooms: "", bathrooms: "", balconies: "", price: "", floorPlans: [] }], paymentMethods: { cash: false, installment: false, bank: false }, contactPhone: "" });
                    setCompanyProjStep(1);
                    setActiveTab("myPosts");
                  }} style={{ ...btnPrimary, flex: 2, padding: "13px", background: `linear-gradient(135deg, #10B981, #059669)`, fontSize: 14, fontWeight: 800 }}>
                    🚀 {lang === "ku" ? "بڵاوکردنەوە" : "Publish Project"}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      );
    } else if (isBusinessAccount && user.businessType === "agency" && !isBusinessPlanActive) {
      return (
        <div style={{ padding: "16px 20px 100px" }}>
          <div style={{ textAlign: "center", marginTop: 40, marginBottom: 30 }}>
            <div style={{
              width: 80, height: 80, borderRadius: "50%", background: `${colors.warning}12`,
              display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
              fontSize: 36,
            }}>🔒</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
              {lang === "ku" ? "پلان پێویستە" : lang === "ar" ? "مطلوب خطة" : "Plan Required"}
            </h3>
            <p style={{ fontSize: 14, color: colors.textSecondary, lineHeight: 1.6, marginBottom: 4 }}>
              {lang === "ku" ? "بۆ دانانی پۆست پێویستە پلانێک ئەکتیڤ بکەیت" : lang === "ar" ? "لنشر إعلان يجب تفعيل خطة" : "To post listings you need an active plan"}
            </p>
          </div>

          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
            {lang === "ku" ? "پلانی عقارات هەڵبژێرە" : lang === "ar" ? "اختر خطة الوكالة" : "Choose Aqarat Plan"}
          </h3>

          {/* Free Trial */}
          {!freeTrialUsed && (
            <div style={{
              borderRadius: 16, padding: 20, marginBottom: 12,
              border: `2px solid ${colors.success}`, background: `${colors.success}04`,
              position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: 10, [isRTL ? "left" : "right"]: 10, background: colors.success, color: "#fff", padding: "2px 10px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>
                🎁 {t.freeTrialOnce}
              </div>
              <div style={{ marginBottom: 12 }}>
                <p style={{ fontWeight: 700, fontSize: 17, color: colors.success }}>🎉 {t.freeTrial}</p>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{t.freeTrialDesc}</p>
              </div>
              <div style={{ background: `${colors.success}08`, borderRadius: 10, padding: 12, marginBottom: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {[
                    lang === "ku" ? "پۆستی بێسنوور" : lang === "ar" ? "إعلانات غير محدودة" : "Unlimited posts",
                    lang === "ku" ? "١ مانگ بەخۆڕایی" : lang === "ar" ? "شهر واحد مجاناً" : "1 month free",
                    lang === "ku" ? "تەنها یەک جار" : lang === "ar" ? "مرة واحدة فقط" : "One time only",
                  ].map((f, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: colors.success, fontWeight: 600 }}>✓ {f}</div>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ fontSize: 28, fontWeight: 800, color: colors.success }}>0 <span style={{ fontSize: 14, fontWeight: 500, color: colors.textSecondary }}>{t.IQD}</span></p>
                <button onClick={() => {
                  const expiry = new Date(); expiry.setDate(expiry.getDate() + 30);
                  setBusinessSubscription({ plan: "standard", expiryDate: expiry.toISOString() });
                  setFreeTrialUsed(true);
                  if (user) setUser(prev => ({ ...prev, plan: "standard" }));
                  showToast(t.freeTrialActive);
                }} style={{
                  background: colors.success, color: "#fff", border: "none",
                  padding: "10px 24px", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer",
                }}>
                  🎉 {t.startFreeTrial}
                </button>
              </div>
            </div>
          )}

          {freeTrialUsed && (
            <div style={{ background: "#F1F5F9", borderRadius: 12, padding: "10px 14px", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 16 }}>ℹ️</span>
              <p style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>{t.freeTrialUsed}</p>
            </div>
          )}

          {/* Standard Plan */}
          <div style={{
            borderRadius: 16, padding: 20, marginBottom: 12,
            border: `2px solid ${colors.primary}20`, background: colors.card,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: 17, color: colors.primary }}>📋 {lang === "ku" ? "ستاندارد" : lang === "ar" ? "ستاندارد" : "Standard"}</p>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                  {lang === "ku" ? "پۆستی بێسنوور" : lang === "ar" ? "إعلانات غير محدودة" : "Unlimited posts"}
                </p>
              </div>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: 22, fontWeight: 800, color: colors.primary }}>{appSettings.prices.standard.toLocaleString()}</p>
                <p style={{ fontSize: 10, color: colors.textSecondary }}>IQD / {t.monthlyPlan}</p>
              </div>
            </div>
            <button onClick={() => {
              setPaymentModal({ planName: lang === "ku" ? "ستاندارد عقارات" : "ستاندارد عقارات", amount: appSettings.prices.standard.toLocaleString(), type: "agencyPlan" });
              setPaymentMethod("");
            }} style={{
              width: "100%", padding: 12, borderRadius: 12, border: "none",
              background: colors.primary, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
            }}>
              {t.payNow}
            </button>
          </div>

          {/* Agency Pro Plan */}
          <div style={{
            borderRadius: 16, padding: 20,
            border: `2px solid ${colors.secondary}`, background: `${colors.secondary}04`,
            position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", top: 10, [isRTL ? "left" : "right"]: 10, background: colors.secondary, color: "#fff", padding: "2px 10px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>
              {lang === "ku" ? "پێشنیارکراو" : lang === "ar" ? "مقترح" : "Recommended"}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: 17, color: colors.secondary }}>👑 {lang === "ku" ? "پێشکەوتووی عقارات" : lang === "ar" ? "برو شركة عقارية" : "Advanced Aqarat"}</p>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                  {lang === "ku" ? "پۆستی بێسنوور · ٧ بووستی ٣ ڕۆژ · ٤ ڤیدیۆ" : lang === "ar" ? "إعلانات غير محدودة · ٧ تعزيز ٣ أيام · ٤ فيديو" : "Unlimited posts · 7 3-day boosts · 4 videos"}
                </p>
              </div>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: 22, fontWeight: 800, color: colors.secondary }}>{appSettings.prices.agencyPro.toLocaleString()}</p>
                <p style={{ fontSize: 10, color: colors.textSecondary }}>IQD / {t.monthlyPlan}</p>
              </div>
            </div>
            <button onClick={() => {
              setPaymentModal({ planName: lang === "ku" ? "پێشکەوتووی عقارات" : "Advanced Aqarat", amount: appSettings.prices.agencyPro.toLocaleString(), type: "agencyPlan" });
              setPaymentMethod("");
            }} style={{
              width: "100%", padding: 12, borderRadius: 12, border: "none",
              background: `linear-gradient(135deg, ${colors.secondary}, ${colors.secondaryLight})`,
              color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
            }}>
              {t.payNow}
            </button>
          </div>
        </div>
      );
    }

    // Agency with active plan goes directly to post form (project is just a filter field in the form)

    if (isBusinessAccount && user.businessType === "company") {
      // Company needs active plan
      if (!isBusinessPlanActive) {
        return (
          <div style={{ padding: "16px 20px 100px" }}>
            <div style={{ textAlign: "center", marginTop: 40, marginBottom: 30 }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", background: `${colors.warning}12`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 36 }}>🔒</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
                {lang === "ku" ? "پلان پێویستە" : lang === "ar" ? "مطلوب خطة" : "Plan Required"}
              </h3>
              <p style={{ fontSize: 14, color: colors.textSecondary }}>
                {lang === "ku" ? "بۆ دانانی پرۆژە پێویستە پلان ئەکتیڤ بکەیت" : lang === "ar" ? "لإضافة مشاريع يجب تفعيل خطة" : "To add projects you need an active plan"}
              </p>
            </div>

            {/* Free Trial for Company */}
            {!freeTrialUsed && (
              <div style={{
                borderRadius: 16, padding: 20, marginBottom: 12,
                border: `2px solid ${colors.success}`, background: `${colors.success}04`, position: "relative",
              }}>
                <div style={{ position: "absolute", top: 10, [isRTL ? "left" : "right"]: 10, background: colors.success, color: "#fff", padding: "2px 10px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>🎁 {t.freeTrialOnce}</div>
                <p style={{ fontWeight: 700, fontSize: 17, color: colors.success, marginBottom: 4 }}>🎉 {t.freeTrial}</p>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 10 }}>{t.freeTrialDesc} · {lang === "ku" ? "بێسنوور" : lang === "ar" ? "غير محدود" : "Unlimited"}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <p style={{ fontSize: 28, fontWeight: 800, color: colors.success }}>0 <span style={{ fontSize: 14, color: colors.textSecondary }}>{t.IQD}</span></p>
                  <button onClick={() => {
                    const expiry = new Date(); expiry.setDate(expiry.getDate() + 30);
                    setBusinessSubscription({ plan: "company", expiryDate: expiry.toISOString() });
                    setFreeTrialUsed(true);
                    if (user) setUser(prev => ({ ...prev, plan: "company" }));
                    showToast(t.freeTrialActive);
                  }} style={{ background: colors.success, color: "#fff", border: "none", padding: "10px 24px", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                    🎉 {t.startFreeTrial}
                  </button>
                </div>
              </div>
            )}
            {freeTrialUsed && (
              <div style={{ background: "#F1F5F9", borderRadius: 12, padding: "10px 14px", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                <span>ℹ️</span><p style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>{t.freeTrialUsed}</p>
              </div>
            )}

            {/* Company Plan */}
            <div style={{ borderRadius: 16, padding: 20, border: `2px solid ${colors.primary}20`, background: colors.card }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 17, color: colors.primary }}>🏗️ {lang === "ku" ? "پلانی کۆمپانیا" : lang === "ar" ? "خطة الشركة" : "Company Plan"}</p>
                  <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{lang === "ku" ? "بێسنوور" : lang === "ar" ? "غير محدود" : "Unlimited"}</p>
                </div>
              </div>
              {/* Monthly option */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: `${colors.primary}08`, borderRadius: 10, padding: "10px 14px", marginBottom: 8 }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700 }}>{lang === "ku" ? "مانگانە" : lang === "ar" ? "شهري" : "Monthly"}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }}>{lang === "ku" ? "بێسنوور" : lang === "ar" ? "غير محدود" : "Unlimited"}</p>
                </div>
                <div style={{ textAlign: isRTL ? "left" : "right" }}>
                  <p style={{ fontSize: 20, fontWeight: 800, color: colors.primary }}>200,000</p>
                  <p style={{ fontSize: 10, color: colors.textSecondary }}>IQD / {t.monthlyPlan}</p>
                </div>
              </div>
              {/* Yearly option */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: `${colors.secondary}10`, borderRadius: 10, padding: "10px 14px", marginBottom: 14, border: `1px solid ${colors.secondary}30` }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700 }}>{lang === "ku" ? "ساڵانە" : lang === "ar" ? "سنوي" : "Yearly"}</p>
                  <span style={{ background: colors.secondary, color: "#fff", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 6 }}>
                    {lang === "ku" ? "٢ مانگ بەخشین!" : lang === "ar" ? "شهران مجاناً!" : "2 months free!"}
                  </span>
                </div>
                <div style={{ textAlign: isRTL ? "left" : "right" }}>
                  <p style={{ fontSize: 20, fontWeight: 800, color: colors.secondary }}>{(appSettings.prices.company * 4).toLocaleString()}</p>
                  <p style={{ fontSize: 10, color: colors.textSecondary }}>IQD / {lang === "ku" ? "ساڵ" : lang === "ar" ? "سنة" : "year"}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => { setPaymentModal({ planName: lang === "ku" ? "پلانی کۆمپانیا — مانگانە" : "Company Plan – Monthly", amount: "200,000", type: "companyPlan" }); setPaymentMethod(""); }}
                  style={{ flex: 1, padding: 12, borderRadius: 12, background: colors.primary, color: "#fff", border: "none", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                  {lang === "ku" ? "مانگانە" : lang === "ar" ? "شهري" : "Monthly"}
                </button>
                <button onClick={() => { setPaymentModal({ planName: lang === "ku" ? "پلانی کۆمپانیا — ساڵانە" : "Company Plan – Yearly", amount: (appSettings.prices.company * 4).toLocaleString(), type: "companyPlan" }); setPaymentMethod(""); }}
                  style={{ flex: 1, padding: 12, borderRadius: 12, background: `linear-gradient(135deg, ${colors.secondary}, ${colors.secondaryLight})`, color: "#fff", border: "none", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                  {lang === "ku" ? "ساڵانە" : lang === "ar" ? "سنوي" : "Yearly"}
                </button>
              </div>
            </div>
          </div>
        );
      }

      const maxProjects = Infinity;
      return (
        <div style={{ padding: "16px 20px 100px" }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>
            🏗️ {lang === "ku" ? "پرۆژەی نوێ زیاد بکە" : lang === "ar" ? "إضافة مشروع جديد" : "Add New Project"}
          </h2>

          {/* Plan Info */}
          <div style={{
            background: `linear-gradient(135deg, ${colors.primary}10, ${colors.secondary}08)`,
            borderRadius: 14, padding: 14, marginBottom: 20,
            border: `1px solid ${colors.primary}20`, display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: colors.primary }}>
                {lang === "ku" ? "پلانی کۆمپانیا" : lang === "ar" ? "خطة الشركة" : "Company Plan"}
              </p>
              <p style={{ fontSize: 11, color: colors.textSecondary }}>200,000 IQD / {t.monthlyPlan}</p>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: colors.success }}>
              {myProjects.length} {t.projectCount} · {lang === "ku" ? "بێسنوور" : lang === "ar" ? "غير محدود" : "Unlimited"}
            </span>
          </div>

          {myProjects.length >= maxProjects ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <span style={{ fontSize: 48 }}>🚫</span>
              <p style={{ fontSize: 15, fontWeight: 600, marginTop: 12, color: colors.text }}>
                {lang === "ku" ? "گەیشتیت بە سنووری پرۆژە (٥)" : lang === "ar" ? "وصلت للحد الأقصى من المشاريع (٥)" : "Project limit reached (5)"}
              </p>
              <button onClick={() => setActiveTab("myPosts")} style={{ ...btnPrimary, marginTop: 16 }}>
                📋 {t.manageProjects}
              </button>
            </div>
          ) : (
            <>
              {/* Project Name */}
              <label style={labelStyle}>{lang === "ku" ? "ناوی پرۆژە" : lang === "ar" ? "اسم المشروع" : "Project Name"}</label>
              <input value={newProperty.title}
                onChange={e => setNewProperty(p => ({ ...p, title: e.target.value }))}
                style={inputStyle} placeholder={lang === "ku" ? "ناوی پرۆژە بنووسە" : lang === "ar" ? "اكتب اسم المشروع" : "Enter project name"} />

              {/* Location */}
              <label style={labelStyle}>{t.governorate}</label>
              <select value={newProperty.governorate}
                onChange={e => setNewProperty(p => ({ ...p, governorate: e.target.value, city: Object.keys(LOCATIONS[e.target.value]?.cities || {})[0] || "" }))}
                style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
                {Object.entries(LOCATIONS).map(([key, val]) => (
                  <option key={key} value={key}>{getLocName(val, lang)}</option>
                ))}
              </select>

              {/* Unit Counts by Type */}
              <label style={{ ...labelStyle, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>
                🏢 {lang === "ku" ? "یەکەکان بەپێی جۆر" : lang === "ar" ? "الوحدات حسب النوع" : "Units by Type"}
              </label>

              {[
                { key: "apartmentUnits", label: lang === "ku" ? "یەکەی شوقە" : lang === "ar" ? "وحدات شقق" : "Apartment Units", icon: "🏢" },
                { key: "houseUnits", label: lang === "ku" ? "یەکەی خانوو" : lang === "ar" ? "وحدات منازل" : "House Units", icon: "🏠" },
                { key: "villaUnits", label: lang === "ku" ? "یەکەی ڤیلا" : lang === "ar" ? "وحدات فلل" : "Villa Units", icon: "🏡" },
              ].map(u => (
                <div key={u.key} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 18 }}>{u.icon}</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{u.label}</span>
                  </div>
                  <input value={newProperty[u.key] || ""}
                    onChange={e => setNewProperty(p => ({ ...p, [u.key]: e.target.value }))}
                    style={inputStyle} placeholder="0" dir="ltr" type="number" />
                </div>
              ))}

              {/* Prices by Type */}
              <label style={{ ...labelStyle, fontSize: 15, fontWeight: 700, marginBottom: 12 }}>
                💰 {lang === "ku" ? "نرخەکان بەپێی جۆر (IQD)" : lang === "ar" ? "الأسعار حسب النوع (IQD)" : "Prices by Type (IQD)"}
              </label>

              {[
                { key: "apartmentPrice", label: lang === "ku" ? "نرخی شوقە دەستپێدەکات لە" : lang === "ar" ? "سعر الشقة يبدأ من" : "Apartment price starts from", icon: "🏢" },
                { key: "housePrice", label: lang === "ku" ? "نرخی خانوو دەستپێدەکات لە" : lang === "ar" ? "سعر المنزل يبدأ من" : "House price starts from", icon: "🏠" },
                { key: "villaPrice", label: lang === "ku" ? "نرخی ڤیلا دەستپێدەکات لە" : lang === "ar" ? "سعر الفيلا يبدأ من" : "Villa price starts from", icon: "🏡" },
              ].map(p => (
                <div key={p.key} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 18 }}>{p.icon}</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{p.label}</span>
                  </div>
                  <input value={newProperty[p.key] || ""}
                    onChange={e => setNewProperty(prev => ({ ...prev, [p.key]: e.target.value }))}
                    style={inputStyle} placeholder="0" dir="ltr" type="number" />
                </div>
              ))}

              {/* Description */}
              <label style={labelStyle}>{t.description}</label>
              <textarea value={newProperty.description}
                onChange={e => setNewProperty(p => ({ ...p, description: e.target.value }))}
                style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                placeholder={lang === "ku" ? "وەسفی پرۆژە..." : lang === "ar" ? "وصف المشروع..." : "Project description..."} />

              {/* Amenities */}
              <label style={labelStyle}>{t.amenities}</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                {["parking", "garden", "elevator", "security", "pool", "centralAC"].map(a => (
                  <button key={a} onClick={() => {
                    setNewProperty(p => ({
                      ...p,
                      amenities: p.amenities.includes(a) ? p.amenities.filter(x => x !== a) : [...p.amenities, a],
                    }));
                  }} style={{
                    padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500,
                    border: newProperty.amenities.includes(a) ? `2px solid ${colors.success}` : `1px solid ${colors.border}`,
                    background: newProperty.amenities.includes(a) ? `${colors.success}10` : "transparent",
                    color: newProperty.amenities.includes(a) ? colors.success : colors.textSecondary,
                    cursor: "pointer",
                  }}>
                    {newProperty.amenities.includes(a) ? "✓ " : ""}{t[a]}
                  </button>
                ))}
              </div>

              {/* Location Map (Optional) */}
              <label style={labelStyle}>📍 {t.locationMap} <span style={{ color: colors.textLight, fontWeight: 400 }}>({t.optional})</span></label>
              <div style={{
                borderRadius: 14, overflow: "hidden", marginBottom: 20,
                border: `1.5px solid ${newProperty.mapLocation ? colors.success : colors.border}`,
              }}>
                <div onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width);
                  const y = ((e.clientY - rect.top) / rect.height);
                  const govCoords = { erbil: { lat: 36.191, lng: 44.009 }, sulaymaniyah: { lat: 35.557, lng: 45.435 }, baghdad: { lat: 33.312, lng: 44.366 }, basra: { lat: 30.508, lng: 47.783 }, duhok: { lat: 36.867, lng: 43.000 }, kirkuk: { lat: 35.468, lng: 44.392 } };
                  const base = govCoords[newProperty.governorate] || govCoords.erbil;
                  setNewProperty(p => ({ ...p, mapLocation: { lat: (base.lat + (0.5 - y) * 0.06).toFixed(4), lng: (base.lng + (x - 0.5) * 0.08).toFixed(4), x, y } }));
                }} style={{ height: 160, position: "relative", cursor: "crosshair", background: "linear-gradient(135deg, #E8F4F8, #D4E6DC, #E8F0D4)" }}>
                  {[1,2,3,4].map(i => <div key={`h${i}`} style={{ position: "absolute", top: `${i*20}%`, left: 0, right: 0, height: 1, background: "rgba(0,0,0,0.06)" }} />)}
                  {[1,2,3,4].map(i => <div key={`v${i}`} style={{ position: "absolute", left: `${i*20}%`, top: 0, bottom: 0, width: 1, background: "rgba(0,0,0,0.06)" }} />)}
                  <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 2, background: "rgba(180,160,120,0.3)" }} />
                  <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, background: "rgba(180,160,120,0.3)" }} />
                  <div style={{ position: "absolute", top: 8, [isRTL ? "right" : "left"]: 8, background: "rgba(255,255,255,0.9)", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, color: colors.primary }}>
                    📍 {getLocName(LOCATIONS[newProperty.governorate], lang)}
                  </div>
                  {newProperty.mapLocation && (
                    <div style={{ position: "absolute", left: `${newProperty.mapLocation.x * 100}%`, top: `${newProperty.mapLocation.y * 100}%`, transform: "translate(-50%, -100%)" }}>
                      <div style={{ fontSize: 28, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}>📍</div>
                    </div>
                  )}
                  {!newProperty.mapLocation && (
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ background: "rgba(255,255,255,0.85)", padding: "8px 16px", borderRadius: 10, fontSize: 12, color: colors.textSecondary, fontWeight: 500 }}>👆 {t.tapToSetLocation}</div>
                    </div>
                  )}
                </div>
                {newProperty.mapLocation && (
                  <div style={{ padding: "8px 14px", background: `${colors.success}06`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: colors.success }}>✅ {t.locationSet}</span>
                    <button onClick={() => setNewProperty(p => ({ ...p, mapLocation: null }))} style={{ background: `${colors.primary}08`, color: colors.primary, border: "none", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>🔄 {t.changeLocation}</button>
                  </div>
                )}
              </div>

              {/* Submit */}
              <button onClick={() => {
                const totalUnits = Number(newProperty.apartmentUnits || 0) + Number(newProperty.houseUnits || 0) + Number(newProperty.villaUnits || 0);
                if (!newProperty.title || totalUnits === 0) {
                  showToast(t.fillAllFields, "error");
                  return;
                }
                setMyProjects(prev => [...prev, {
                  id: Date.now(),
                  name: newProperty.title,
                  apartmentUnits: Number(newProperty.apartmentUnits) || 0,
                  houseUnits: Number(newProperty.houseUnits) || 0,
                  villaUnits: Number(newProperty.villaUnits) || 0,
                  units: totalUnits,
                  apartmentPrice: newProperty.apartmentPrice || "",
                  housePrice: newProperty.housePrice || "",
                  villaPrice: newProperty.villaPrice || "",
                  governorate: newProperty.governorate,
                  amenities: newProperty.amenities,
                  description: newProperty.description,
                  mapLocation: newProperty.mapLocation,
                  status: "active",
                }]);
                showToast(t.success);
                setNewProperty(p => ({ ...p, title: "", area: "", price: "", description: "", amenities: [], mapLocation: null, apartmentUnits: "", houseUnits: "", villaUnits: "", apartmentPrice: "", housePrice: "", villaPrice: "" }));
                setActiveTab("myPosts");
              }} style={{
                ...btnPrimary, width: "100%",
                opacity: (!newProperty.title) ? 0.6 : 1,
              }}>
                🏗️ {lang === "ku" ? "پرۆژە زیاد بکە" : lang === "ar" ? "إضافة المشروع" : "Add Project"}
              </button>
            </>
          )}
        </div>
      );
    }

    if (user.plan === "free" && hasFreePost) {
      return (
        <div style={{ padding: 24, textAlign: "center", marginTop: 60 }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>📋</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>{t.postLimitReached}</h3>
          <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 8, lineHeight: 1.6 }}>
            {t.mustDeleteFirst}
          </p>
          <p style={{ fontSize: 13, color: colors.textLight, marginBottom: 24 }}>
            {t.freePostNote}
          </p>

          {/* Show current free post with delete option */}
          {myPosts.filter(p => p.plan === "free" && !isPostExpired(p)).map(post => (
            <div key={post.id} style={{
              background: colors.card, borderRadius: 14, padding: 16, marginBottom: 12,
              border: `1px solid ${colors.border}`, textAlign: isRTL ? "right" : "left",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <p style={{ fontWeight: 600, fontSize: 14 }}>{post.title || t.myListings}</p>
                <span style={{
                  background: `${colors.success}15`, color: colors.success,
                  padding: "3px 10px", borderRadius: 10, fontSize: 11, fontWeight: 600,
                }}>
                  {getDaysRemaining(post.expiryDate)} {t.daysRemaining}
                </span>
              </div>
              <button onClick={() => {
                deleteMyPost(post.id);
                showToast(t.success);
              }} style={{
                background: "#dc262615", color: "#dc2626", border: "1px solid #dc262630",
                padding: "8px 16px", borderRadius: 10, fontSize: 13, fontWeight: 600,
                cursor: "pointer", width: "100%",
              }}>
                🗑️ {t.deletePost}
              </button>
            </div>
          ))}

          <div style={{ marginTop: 8, borderTop: `1px solid ${colors.border}`, paddingTop: 16 }}>
            <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 12 }}>{t.boostRequired}</p>
            <button onClick={() => setShowPlans(true)} style={btnPrimary}>{t.upgrade}</button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ padding: "16px 20px 100px" }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>{t.addPost}</h2>

        {/* Property Type */}
        <label style={labelStyle}>{t.propertyType}</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {["apartment", "house", "villa", "land", "commercial"].map(type => (
            <button key={type} onClick={() => setNewProperty(p => ({ ...p, type }))}
              style={{
                padding: "8px 16px", borderRadius: 10, fontSize: 13, fontWeight: 500,
                border: newProperty.type === type ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                background: newProperty.type === type ? `${colors.primary}10` : "transparent",
                color: newProperty.type === type ? colors.primary : colors.text,
                cursor: "pointer",
              }}>
              {t[type]}
            </button>
          ))}
        </div>

        {/* Purpose */}
        {newProperty.type === "land" ? (
          <div style={{ marginBottom: 16 }}>
            <div style={{ padding: "10px", borderRadius: 10, fontWeight: 600, fontSize: 14, border: `2px solid ${colors.secondary}`, background: `${colors.secondary}10`, color: colors.secondary, textAlign: "center" }}>
              {t.forSale}
            </div>
          </div>
        ) : (
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {["sale", "rent"].map(p => (
            <button key={p} onClick={() => setNewProperty(prev => ({ ...prev, purpose: p }))}
              style={{
                flex: 1, padding: "10px", borderRadius: 10, fontWeight: 600, fontSize: 14,
                border: newProperty.purpose === p ? `2px solid ${colors.secondary}` : `1px solid ${colors.border}`,
                background: newProperty.purpose === p ? `${colors.secondary}10` : "transparent",
                color: newProperty.purpose === p ? colors.secondary : colors.text,
                cursor: "pointer",
              }}>
              {p === "sale" ? t.forSale : t.forRent}
            </button>
          ))}
        </div>
        )}

        {/* Condition: New / Used */}
        {newProperty.type !== "land" && (
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>{t.condition}</label>
            <div style={{ display: "flex", gap: 8 }}>
              {["new", "used"].map(c => (
                <button key={c} onClick={() => setNewProperty(prev => ({ ...prev, condition: c }))}
                  style={{
                    flex: 1, padding: "12px", borderRadius: 12, fontWeight: 600, fontSize: 14,
                    border: newProperty.condition === c ? `2px solid ${c === "new" ? colors.success : colors.secondary}` : `1px solid ${colors.border}`,
                    background: newProperty.condition === c ? (c === "new" ? `${colors.success}10` : `${colors.secondary}10`) : "transparent",
                    color: newProperty.condition === c ? (c === "new" ? colors.success : colors.secondary) : colors.text,
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  }}>
                  <span style={{ fontSize: 18 }}>{c === "new" ? "✨" : "🏠"}</span>
                  {c === "new" ? t.conditionNew : t.conditionUsed}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Facing Direction - All types */}
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>🧭 {t.facing} {newProperty.type === "apartment" ? (lang === "ku" ? "شوقە" : lang === "ar" ? "الشقة" : "Apartment") : newProperty.type === "house" ? (lang === "ku" ? "خانوو" : lang === "ar" ? "المنزل" : "House") : newProperty.type === "land" ? (lang === "ku" ? "ئەرزە" : lang === "ar" ? "الأرض" : "Land") : newProperty.type === "commercial" ? (lang === "ku" ? "بینا" : lang === "ar" ? "المبنى" : "Building") : ""}</label>
          <div style={{ display: "flex", gap: 6 }}>
            {[
              { key: "north", label: t.north, icon: "⬆️" },
              { key: "south", label: t.south, icon: "⬇️" },
              { key: "east", label: t.east, icon: "➡️" },
              { key: "west", label: t.west, icon: "⬅️" },
            ].map(d => (
              <button key={d.key} onClick={() => setNewProperty(p => ({ ...p, facing: d.key }))}
                style={{
                  flex: 1, padding: "10px 4px", borderRadius: 10, fontSize: 11, fontWeight: 600, cursor: "pointer",
                  border: newProperty.facing === d.key ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                  background: newProperty.facing === d.key ? `${colors.primary}10` : "transparent",
                  color: newProperty.facing === d.key ? colors.primary : colors.textSecondary,
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
                }}>
                <span style={{ fontSize: 14 }}>{d.icon}</span>
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Ownership Type - varies by property type */}
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>📜 {t.ownershipType} <span style={{ color: colors.textLight, fontWeight: 400 }}>({t.optional})</span></label>
          <div style={{ display: "flex", gap: 8 }}>
            {newProperty.type === "apartment" ? (
              <button onClick={() => setNewProperty(p => ({ ...p, ownershipType: p.ownershipType === "companyContract" ? "" : "companyContract" }))}
                style={{
                  flex: 1, padding: "10px", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
                  border: newProperty.ownershipType === "companyContract" ? `2px solid ${colors.secondary}` : `1px solid ${colors.border}`,
                  background: newProperty.ownershipType === "companyContract" ? `${colors.secondary}10` : "transparent",
                  color: newProperty.ownershipType === "companyContract" ? colors.secondary : colors.textSecondary,
                }}>
                📋 {t.companyContract}
              </button>
            ) : (
              ["tapu", "form"].map(o => (
                <button key={o} onClick={() => setNewProperty(p => ({ ...p, ownershipType: p.ownershipType === o ? "" : o }))}
                  style={{
                    flex: 1, padding: "10px", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
                    border: newProperty.ownershipType === o ? `2px solid ${colors.secondary}` : `1px solid ${colors.border}`,
                    background: newProperty.ownershipType === o ? `${colors.secondary}10` : "transparent",
                    color: newProperty.ownershipType === o ? colors.secondary : colors.textSecondary,
                  }}>
                  {o === "tapu" ? `📜 ${t.tapu}` : `📄 ${t.form}`}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Street Type - for house, land, commercial only */}
        {(newProperty.type === "house" || newProperty.type === "land" || newProperty.type === "commercial") && (
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>🛣️ {t.streetType} <span style={{ color: colors.textLight, fontWeight: 400 }}>({t.optional})</span></label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {["12", "15", "20", "30", "60", "100"].map(s => (
                <button key={s} onClick={() => setNewProperty(p => ({ ...p, streetWidth: p.streetWidth === s ? "" : s }))}
                  style={{
                    padding: "8px 14px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    border: newProperty.streetWidth === s ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                    background: newProperty.streetWidth === s ? `${colors.primary}10` : "transparent",
                    color: newProperty.streetWidth === s ? colors.primary : colors.textSecondary,
                  }}>
                  {s}{lang === "ku" ? "م" : lang === "ar" ? "م" : "m"}
                </button>
              ))}
            </div>
          </div>
        )}

        <label style={labelStyle}>{t.title}</label>
        <input value={newProperty.title}
          onChange={e => setNewProperty(p => ({ ...p, title: e.target.value }))}
          style={inputStyle} placeholder={t.title} />

        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>{t.price} ({currency === "IQD" ? t.IQD : t.USD})</label>
            <input value={newProperty.price}
              onChange={e => setNewProperty(p => ({ ...p, price: e.target.value }))}
              style={inputStyle} placeholder="0" dir="ltr" type="number" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>{t.area} ({t.sqm})</label>
            <input value={newProperty.area}
              onChange={e => setNewProperty(p => ({ ...p, area: e.target.value }))}
              style={inputStyle} placeholder="0" dir="ltr" type="number" />
          </div>
        </div>

        {/* Bedrooms & Bathrooms - not for land */}
        {newProperty.type !== "land" && (
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>{t.bedrooms}</label>
            <input value={newProperty.bedrooms}
              onChange={e => setNewProperty(p => ({ ...p, bedrooms: e.target.value }))}
              style={inputStyle} placeholder="0" dir="ltr" type="number" />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>{t.bathrooms}</label>
            <input value={newProperty.bathrooms}
              onChange={e => setNewProperty(p => ({ ...p, bathrooms: e.target.value }))}
              style={inputStyle} placeholder="0" dir="ltr" type="number" />
          </div>
        </div>
        )}

        {/* Location: Governorate > City > Neighborhood */}
        <label style={labelStyle}>{t.governorate}</label>
        <select value={newProperty.governorate}
          onChange={e => setNewProperty(p => ({ ...p, governorate: e.target.value, city: Object.keys(LOCATIONS[e.target.value]?.cities || {})[0] || "", neighborhood: "" }))}
          style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
          {Object.keys(LOCATIONS).map(gov => (
            <option key={gov} value={gov}>{getLocName(LOCATIONS[gov], lang)}</option>
          ))}
        </select>

        <label style={labelStyle}>{t.city}</label>
        <select value={newProperty.city}
          onChange={e => setNewProperty(p => ({ ...p, city: e.target.value, neighborhood: "" }))}
          style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
          {Object.entries(LOCATIONS[newProperty.governorate]?.cities || {}).map(([key, val]) => (
            <option key={key} value={key}>{getLocName(val, lang)}</option>
          ))}
        </select>

        <label style={labelStyle}>{t.neighborhood}</label>
        <select value={newProperty.neighborhood}
          onChange={e => setNewProperty(p => ({ ...p, neighborhood: e.target.value, customNeighborhood: e.target.value === "custom" ? p.customNeighborhood : "" }))}
          style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
          <option value="">{t.allNeighborhoods}</option>
          {Object.entries(LOCATIONS[newProperty.governorate]?.cities?.[newProperty.city]?.neighborhoods || {}).map(([key, val]) => (
            <option key={key} value={key}>{getLocName(val, lang)}</option>
          ))}
          <option value="custom">📝 {t.notListed}</option>
        </select>

        {newProperty.neighborhood === "custom" && (
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>{t.writeNeighborhood}</label>
            <input value={newProperty.customNeighborhood}
              onChange={e => setNewProperty(p => ({ ...p, customNeighborhood: e.target.value }))}
              style={inputStyle}
              placeholder={t.writeNeighborhood} />
          </div>
        )}

        {/* Project Assignment - Agency only (Optional) */}
        {isBusinessAccount && user?.businessType === "agency" && (
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>🏗️ {lang === "ku" ? "پرۆژە" : lang === "ar" ? "المشروع" : "Project"} <span style={{ color: colors.textLight, fontWeight: 400 }}>({t.optional})</span></label>
            <select value={newProperty.projectId || ""}
              onChange={e => {
                if (e.target.value === "new") {
                  const name = prompt(lang === "ku" ? "ناوی پرۆژەی نوێ بنووسە:" : lang === "ar" ? "اكتب اسم المشروع الجديد:" : "Enter new project name:");
                  if (name && name.trim()) {
                    const newProj = { id: Date.now(), name: name.trim(), units: 0, status: "active", governorate: newProperty.governorate };
                    setMyProjects(prev => [...prev, newProj]);
                    setNewProperty(p => ({ ...p, projectId: newProj.id, projectName: name.trim() }));
                  }
                } else if (e.target.value) {
                  const proj = myProjects.find(p => p.id === Number(e.target.value));
                  setNewProperty(p => ({ ...p, projectId: Number(e.target.value), projectName: proj?.name || "" }));
                } else {
                  setNewProperty(p => ({ ...p, projectId: "", projectName: "" }));
                }
              }}
              style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
              <option value="">{lang === "ku" ? "بەبێ پرۆژە" : lang === "ar" ? "بدون مشروع" : "No project"}</option>
              {myProjects.map(proj => (
                <option key={proj.id} value={proj.id}>🏗️ {proj.name}</option>
              ))}
              <option value="new">➕ {lang === "ku" ? "پرۆژەی نوێ دروست بکە" : lang === "ar" ? "إنشاء مشروع جديد" : "Create new project"}</option>
            </select>
            {newProperty.projectId && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 10px", background: `${colors.success}08`, borderRadius: 8, marginTop: -8, marginBottom: 8 }}>
                <span style={{ fontSize: 12 }}>🏗️</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: colors.success }}>{newProperty.projectName}</span>
              </div>
            )}
          </div>
        )}

        {/* Branch & Staff Selection - Agency only */}
        {isBusinessAccount && user?.businessType === "agency" && (
          <div style={{ background: `${colors.primary}04`, borderRadius: 14, padding: 16, marginBottom: 14, border: `1px dashed ${colors.primary}20` }}>
            <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
              <span>🏢</span> {lang === "ku" ? "لق و راوێژکار" : "Branch & Advisor"}
            </p>

            {/* Branch Selection */}
            <label style={labelStyle}>🏢 {lang === "ku" ? "لقی عقارات" : "Company Branch"}</label>
            <select value={newProperty.branchId || ""} onChange={e => setNewProperty(p => ({ ...p, branchId: e.target.value, branchName: e.target.options[e.target.selectedIndex]?.text || "" }))}
              style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
              <option value="">{lang === "ku" ? "لق هەڵبژێرە" : "Select branch"}</option>
              {myBranches.map(br => (
                <option key={br.id} value={br.id}>{br.name}</option>
              ))}
            </select>

            {/* Staff/Agent Selection */}
            <label style={labelStyle}>👤 {lang === "ku" ? "راوێژکاری بەرپرس" : "Assigned Advisor"}</label>
            <select value={newProperty.staffId || ""} onChange={e => {
              const staff = myStaff.find(s => s.id === e.target.value);
              setNewProperty(p => ({ ...p, staffId: e.target.value, staffName: staff?.name || "", staffPhone: staff?.phone || "" }));
            }} style={{ ...inputStyle, appearance: "none", cursor: "pointer" }}>
              <option value="">{lang === "ku" ? "راوێژکار هەڵبژێرە" : "Select advisor"}</option>
              {myStaff.map(s => (
                <option key={s.id} value={s.id}>{s.avatar} {s.name} — {s.role} — {s.phone}</option>
              ))}
            </select>

            {/* Selected info with phone */}
            {(newProperty.branchId || newProperty.staffId) && (
              <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                {newProperty.branchId && <span style={{ fontSize: 11, background: `${colors.primary}10`, color: colors.primary, padding: "3px 8px", borderRadius: 6, fontWeight: 600 }}>🏢 {newProperty.branchName}</span>}
                {newProperty.staffId && <span style={{ fontSize: 11, background: `${colors.secondary}10`, color: colors.secondary, padding: "3px 8px", borderRadius: 6, fontWeight: 600 }}>👤 {newProperty.staffName}</span>}
                {newProperty.staffPhone && <span style={{ fontSize: 11, background: `${colors.success}10`, color: colors.success, padding: "3px 8px", borderRadius: 6, fontWeight: 600 }} dir="ltr">📞 {newProperty.staffPhone}</span>}
              </div>
            )}
          </div>
        )}

        {/* Optional Building Details - not for land */}
        {newProperty.type !== "land" && (
        <div style={{
          background: `${colors.secondary}05`, borderRadius: 14, padding: 16, marginBottom: 14,
          border: `1px dashed ${colors.border}`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <span style={{ fontSize: 16 }}>🏗️</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{t.buildingDetails}</span>
          </div>

          <label style={{ ...labelStyle, fontSize: 12 }}>{t.buildingName} <span style={{ color: colors.textLight, fontWeight: 400 }}>({t.optional})</span></label>
          <input value={newProperty.buildingName}
            onChange={e => setNewProperty(p => ({ ...p, buildingName: e.target.value }))}
            style={{ ...inputStyle, marginBottom: 10, padding: "10px 14px", fontSize: 13 }}
            placeholder={t.buildingName} />

          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={{ ...labelStyle, fontSize: 12 }}>{t.floor} <span style={{ color: colors.textLight, fontWeight: 400 }}>({t.optional})</span></label>
              <input value={newProperty.floor}
                onChange={e => setNewProperty(p => ({ ...p, floor: e.target.value }))}
                style={{ ...inputStyle, marginBottom: 0, padding: "10px 14px", fontSize: 13 }}
                placeholder="0" dir="ltr" type="number" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ ...labelStyle, fontSize: 12 }}>{t.apartmentNumber} <span style={{ color: colors.textLight, fontWeight: 400 }}>({t.optional})</span></label>
              <input value={newProperty.apartmentNumber}
                onChange={e => setNewProperty(p => ({ ...p, apartmentNumber: e.target.value }))}
                style={{ ...inputStyle, marginBottom: 0, padding: "10px 14px", fontSize: 13 }}
                placeholder="0" dir="ltr" />
            </div>
          </div>
        </div>
        )}

        {/* Locked Phone Number */}
        <label style={labelStyle}>{t.contactPhone}</label>
        <div style={{
          display: "flex", alignItems: "center", gap: 10, padding: "12px 16px",
          borderRadius: 12, border: `1.5px solid ${colors.border}`,
          background: `${colors.bg}`, marginBottom: 6,
        }}>
          <span style={{ fontSize: 16 }}>📞</span>
          <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: colors.text, direction: "ltr", textAlign: isRTL ? "right" : "left" }}>
            {user?.phone || "+964 7XX XXX XXXX"}
          </span>
          <svg width="16" height="16" fill="none" stroke={colors.textLight} strokeWidth="2" viewBox="0 0 24 24">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <p style={{ fontSize: 11, color: colors.textLight, marginBottom: 16, display: "flex", alignItems: "center", gap: 4 }}>
          <span>🔒</span> {t.phoneLockedNote}
        </p>

        <label style={labelStyle}>{t.description}</label>
        <textarea value={newProperty.description}
          onChange={e => setNewProperty(p => ({ ...p, description: e.target.value }))}
          style={{ ...inputStyle, minHeight: 100, resize: "vertical" }}
          placeholder={t.description} />

        {/* Amenities - not for land */}
        {newProperty.type !== "land" && (<>
        <label style={labelStyle}>{t.amenities}</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
          {["parking", "garden", "elevator", "security", "pool", "centralAC", "furnished", "balcony"].map(a => (
            <button key={a} onClick={() => {
              setNewProperty(p => ({
                ...p,
                amenities: p.amenities.includes(a) ? p.amenities.filter(x => x !== a) : [...p.amenities, a],
              }));
            }} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500,
              border: newProperty.amenities.includes(a) ? `2px solid ${colors.success}` : `1px solid ${colors.border}`,
              background: newProperty.amenities.includes(a) ? `${colors.success}10` : "transparent",
              color: newProperty.amenities.includes(a) ? colors.success : colors.textSecondary,
              cursor: "pointer",
            }}>
              {newProperty.amenities.includes(a) ? "✓ " : ""}{t[a]}
            </button>
          ))}
        </div>
        </>)}

        {/* Location Map */}
        <label style={labelStyle}>📍 {t.locationMap} <span style={{ color: colors.textLight, fontWeight: 400 }}>({t.optional})</span></label>
        <div style={{
          borderRadius: 14, overflow: "hidden", marginBottom: 16,
          border: `1.5px solid ${newProperty.mapLocation ? colors.success : colors.border}`,
        }}>
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width);
              const y = ((e.clientY - rect.top) / rect.height);
              const govCoords = {
                erbil: { lat: 36.191, lng: 44.009 },
                sulaymaniyah: { lat: 35.557, lng: 45.435 },
                baghdad: { lat: 33.312, lng: 44.366 },
                basra: { lat: 30.508, lng: 47.783 },
                duhok: { lat: 36.867, lng: 43.000 },
                kirkuk: { lat: 35.468, lng: 44.392 },
              };
              const base = govCoords[newProperty.governorate] || govCoords.erbil;
              const lat = base.lat + (0.5 - y) * 0.06;
              const lng = base.lng + (x - 0.5) * 0.08;
              setNewProperty(p => ({ ...p, mapLocation: { lat: lat.toFixed(4), lng: lng.toFixed(4), x, y } }));
            }}
            style={{
              height: 180, position: "relative", cursor: "crosshair",
              background: `linear-gradient(135deg, #E8F4F8, #D4E6DC, #E8F0D4)`,
            }}
          >
            {/* Grid lines */}
            {[1,2,3,4].map(i => (
              <div key={`h${i}`} style={{ position: "absolute", top: `${i*20}%`, left: 0, right: 0, height: 1, background: "rgba(0,0,0,0.06)" }} />
            ))}
            {[1,2,3,4].map(i => (
              <div key={`v${i}`} style={{ position: "absolute", left: `${i*20}%`, top: 0, bottom: 0, width: 1, background: "rgba(0,0,0,0.06)" }} />
            ))}
            {/* Roads simulation */}
            <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 2, background: "rgba(180,160,120,0.3)" }} />
            <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, background: "rgba(180,160,120,0.3)" }} />
            <div style={{ position: "absolute", top: "30%", left: "20%", right: "20%", height: 1.5, background: "rgba(180,160,120,0.2)", transform: "rotate(-5deg)" }} />

            {/* Governorate label */}
            <div style={{ position: "absolute", top: 8, [isRTL ? "right" : "left"]: 8, background: "rgba(255,255,255,0.9)", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, color: colors.primary }}>
              📍 {getLocName(LOCATIONS[newProperty.governorate], lang)}
            </div>

            {/* Pin marker */}
            {newProperty.mapLocation && (
              <div style={{
                position: "absolute",
                left: `${newProperty.mapLocation.x * 100}%`,
                top: `${newProperty.mapLocation.y * 100}%`,
                transform: "translate(-50%, -100%)",
              }}>
                <div style={{ fontSize: 28, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}>📍</div>
              </div>
            )}

            {/* Tap hint */}
            {!newProperty.mapLocation && (
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ background: "rgba(255,255,255,0.85)", padding: "8px 16px", borderRadius: 10, fontSize: 12, color: colors.textSecondary, fontWeight: 500 }}>
                  👆 {t.tapToSetLocation}
                </div>
              </div>
            )}
          </div>

          {/* Coordinates display */}
          {newProperty.mapLocation && (
            <div style={{ padding: "10px 14px", background: `${colors.success}06`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 600, color: colors.success }}>✅ {t.locationSet}</p>
                <p style={{ fontSize: 10, color: colors.textSecondary, direction: "ltr" }}>
                  {newProperty.mapLocation.lat}, {newProperty.mapLocation.lng}
                </p>
              </div>
              <button onClick={() => setNewProperty(p => ({ ...p, mapLocation: null }))} style={{
                background: `${colors.primary}08`, color: colors.primary, border: "none",
                borderRadius: 8, padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer",
              }}>🔄 {t.changeLocation}</button>
            </div>
          )}
        </div>

        {/* Upload Photos - minimum 6 */}
        <label style={labelStyle}>{t.uploadPhotos}</label>
        <p style={{ fontSize: 12, color: newProperty.photos.length < 6 ? colors.warning : colors.success, marginBottom: 10, fontWeight: 500 }}>
          📸 {newProperty.photos.length}/6 — {t.minPhotos}
        </p>

        {/* Photo Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 12 }}>
          {newProperty.photos.map((photo) => (
            <div key={photo.id} style={{
              aspectRatio: "1", borderRadius: 12, overflow: "hidden",
              background: photo.url ? `url(${photo.url}) center/cover` : `${colors.primary}10`,
              display: "flex", alignItems: "center", justifyContent: "center",
              position: "relative", border: `1px solid ${colors.border}`,
            }}>
              {photo.uploading && (
                <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
                  <div style={{ width: 32, height: 32, border: "3px solid #ffffff40", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                  {photo.progress > 0 && <span style={{ color: "#fff", fontSize: 10, fontWeight: 700 }}>{photo.progress}%</span>}
                </div>
              )}
              {!photo.url && !photo.uploading && <span style={{ fontSize: 28 }}>📷</span>}
              <button onClick={() => removePhoto(photo.id)} style={{
                position: "absolute", top: 4, [isRTL ? "left" : "right"]: 4,
                width: 22, height: 22, borderRadius: "50%", background: "rgba(220,38,38,0.9)",
                color: "#fff", border: "none", cursor: "pointer", fontSize: 12,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>✕</button>
            </div>
          ))}

          {/* Add photo button */}
          <div onClick={handleAddPhoto} style={{
            aspectRatio: "1", borderRadius: 12, border: `2px dashed ${colors.border}`,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            cursor: "pointer", background: colors.bg, transition: "all 0.2s", gap: 4,
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = colors.primary; e.currentTarget.style.background = `${colors.primary}05`; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.background = colors.bg; }}
          >
            <span style={{ color: colors.textLight, fontSize: 24 }}>+</span>
            <span style={{ color: colors.textLight, fontSize: 10 }}>{t.addMorePhotos}</span>
          </div>
        </div>

        {/* Photo count progress bar */}
        <div style={{
          height: 4, borderRadius: 2, background: colors.border, marginBottom: 20, overflow: "hidden",
        }}>
          <div style={{
            height: "100%", borderRadius: 2,
            width: `${Math.min((newProperty.photos.length / 6) * 100, 100)}%`,
            background: newProperty.photos.length >= 6 ? colors.success : colors.warning,
            transition: "width 0.3s ease, background 0.3s ease",
          }} />
        </div>

        {/* Video Upload - For Pro personal, Agency & Company */}
        {(isBusinessAccount || (user?.plan === "pro")) && (
          <div style={{ marginBottom: 20 }}>
            {(() => {
              const bPlan = user?.plan || "none";
              const isPersonalPro = !isBusinessAccount && bPlan === "pro";
              const maxVideos = bPlan === "company" ? 5 : bPlan === "agencyPro" ? 4 : bPlan === "standard" ? 0 : isPersonalPro ? 1 : 0;
              const planLabel = bPlan === "company" ? t.videoPlanCompany : bPlan === "agencyPro" ? t.videoPlanAgencyPro : bPlan === "standard" ? t.videoPlanStandard : isPersonalPro ? t.videoPlanPro : "";
              const canAddMore = newProperty.videos.length < maxVideos;

              return (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <label style={{ ...labelStyle, marginBottom: 0 }}>🎬 {t.uploadVideo}</label>
                    <span style={{ fontSize: 12, fontWeight: 700, color: canAddMore ? colors.success : colors.warning }}>
                      {newProperty.videos.length}/{maxVideos}
                    </span>
                  </div>
                  <p style={{ fontSize: 11, color: colors.secondary, marginBottom: 10, fontWeight: 600 }}>
                    📋 {planLabel}
                  </p>

                  {/* Video List */}
                  {newProperty.videos.length > 0 && (
                    <div style={{ display: "grid", gap: 8, marginBottom: 10 }}>
                      {newProperty.videos.map((v, i) => (
                        <div key={i} style={{
                          display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                          borderRadius: 12, border: `1.5px solid ${colors.success}30`, background: `${colors.success}04`,
                        }}>
                          <span style={{ fontSize: 24 }}>🎥</span>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: 12, fontWeight: 600 }}>{v.name}</p>
                            <p style={{ fontSize: 10, color: colors.textSecondary }}>✅ {t.videoUploaded}</p>
                          </div>
                          <button onClick={() => setNewProperty(p => ({ ...p, videos: p.videos.filter((_, idx) => idx !== i) }))} style={{
                            background: "#dc262610", color: "#dc2626", border: "none",
                            borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer",
                          }}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Video Button */}
                  {canAddMore ? (
                    <label style={{
                      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                      padding: "20px 16px", borderRadius: 14, cursor: "pointer",
                      border: `2px dashed ${colors.border}`, background: colors.card,
                    }}>
                      <input type="file" accept="video/mp4,video/mov,video/quicktime" style={{ display: "none" }}
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setNewProperty(p => ({ ...p, videos: [...p.videos, { name: file.name, size: file.size }] }));
                          }
                        }}
                      />
                      <span style={{ fontSize: 30, marginBottom: 4 }}>🎬</span>
                      <p style={{ fontSize: 12, fontWeight: 600, color: colors.text }}>{t.addVideo}</p>
                      <p style={{ fontSize: 10, color: colors.textSecondary, marginTop: 2 }}>{t.videoFormat}</p>
                    </label>
                  ) : maxVideos > 0 ? (
                    <div style={{
                      padding: 14, borderRadius: 12, textAlign: "center",
                      background: `${colors.warning}08`, border: `1px solid ${colors.warning}20`,
                    }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: colors.warning }}>⚠️ {t.videoLimitReached}</p>
                      <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{t.upgradeForMore}</p>
                    </div>
                  ) : (
                    <div style={{
                      padding: 14, borderRadius: 12, textAlign: "center",
                      background: `${colors.textLight}08`, border: `1px solid ${colors.border}`,
                    }}>
                      <p style={{ fontSize: 12, color: colors.textSecondary }}>🔒 {t.upgradeForMore}</p>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {/* Plan Selection - Free or Boost */}
        {(() => {
          const requiredFilled = newProperty.title && newProperty.price && newProperty.area &&
            (newProperty.type === "land" || (newProperty.bedrooms && newProperty.bathrooms)) &&
            newProperty.governorate && newProperty.city &&
            (newProperty.neighborhood || (newProperty.neighborhood === "custom" && newProperty.customNeighborhood)) &&
            newProperty.photos.length >= 6;

          if (!requiredFilled) {
            return (
              <div style={{
                borderRadius: 14, padding: 20, marginBottom: 20, textAlign: "center",
                background: `${colors.warning}08`, border: `1.5px dashed ${colors.warning}50`,
              }}>
                <span style={{ fontSize: 28, display: "block", marginBottom: 8 }}>📝</span>
                <p style={{ fontWeight: 700, fontSize: 14, color: colors.warning, marginBottom: 4 }}>
                  {t.fillAllFields}
                </p>
                <p style={{ fontSize: 12, color: colors.textSecondary }}>
                  {t.selectPostPlan}
                </p>
                <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                  {!newProperty.title && <span style={{ background: "#dc262610", color: "#dc2626", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>{t.title}</span>}
                  {!newProperty.price && <span style={{ background: "#dc262610", color: "#dc2626", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>{t.price}</span>}
                  {!newProperty.area && <span style={{ background: "#dc262610", color: "#dc2626", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>{t.area}</span>}
                  {newProperty.type !== "land" && !newProperty.bedrooms && <span style={{ background: "#dc262610", color: "#dc2626", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>{t.bedrooms}</span>}
                  {newProperty.type !== "land" && !newProperty.bathrooms && <span style={{ background: "#dc262610", color: "#dc2626", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>{t.bathrooms}</span>}
                  {!newProperty.neighborhood && <span style={{ background: "#dc262610", color: "#dc2626", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>{t.neighborhood}</span>}
                  {newProperty.photos.length < 6 && <span style={{ background: "#dc262610", color: "#dc2626", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600 }}>{t.minPhotos}</span>}
                </div>
              </div>
            );
          }

          return (<>
        <label style={{ ...labelStyle, fontSize: 15, fontWeight: 700, color: colors.text, marginBottom: 12 }}>
          {t.selectPostPlan}
        </label>

        {/* Free Plan Option - Only for personal accounts */}
        {!isBusinessAccount && (
        <div
          onClick={() => setNewProperty(p => ({ ...p, postPlan: "free", boostDuration: "" }))}
          style={{
            borderRadius: 14, padding: 16, marginBottom: 10, cursor: "pointer",
            border: newProperty.postPlan === "free" ? `2px solid ${colors.success}` : `1.5px solid ${colors.border}`,
            background: newProperty.postPlan === "free" ? `${colors.success}08` : colors.card,
            transition: "all 0.2s",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 22, height: 22, borderRadius: "50%",
              border: newProperty.postPlan === "free" ? `6px solid ${colors.success}` : `2px solid ${colors.border}`,
              transition: "all 0.2s",
            }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: 15, color: colors.text }}>{t.freePlan}</p>
              <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{t.freePlanLabel}</p>
            </div>
            <span style={{ fontSize: 20, fontWeight: 800, color: colors.success }}>0 {t.IQD}</span>
          </div>
          {newProperty.postPlan === "free" && (
            <div style={{
              marginTop: 12, padding: "10px 14px", background: `${colors.success}08`,
              borderRadius: 10, fontSize: 12, color: colors.textSecondary,
            }}>
              ✓ {t.freePlanDesc} &nbsp;·&nbsp; ✓ {t.freePlanFeatures}
            </div>
          )}
        </div>
        )}

        {/* Boost Plan Option */}
        <div
          onClick={() => {
            if (newProperty.postPlan !== "boost") {
              setNewProperty(p => ({ ...p, postPlan: "boost", boostDuration: "3days" }));
            }
          }}
          style={{
            borderRadius: 14, padding: 16, marginBottom: 20, cursor: "pointer",
            border: newProperty.postPlan === "boost" ? `2px solid ${colors.boost}` : `1.5px solid ${colors.border}`,
            background: newProperty.postPlan === "boost" ? `${colors.boostBg}` : colors.card,
            transition: "all 0.2s",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 22, height: 22, borderRadius: "50%",
              border: newProperty.postPlan === "boost" ? `6px solid ${colors.boost}` : `2px solid ${colors.border}`,
              transition: "all 0.2s",
            }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: colors.boost }}><Icons.Zap /></span>
                <p style={{ fontWeight: 700, fontSize: 15, color: colors.text }}>{t.boostPlan}</p>
              </div>
              <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{t.boostPlanLabel}</p>
            </div>
          </div>

          {/* Boost Duration Options */}
          {newProperty.postPlan === "boost" && (
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { key: "3days", label: t.boost3Days, priceIQD: 2000, priceUSD: 2 },
                { key: "7days", label: t.boost15Days, priceIQD: 5000, priceUSD: 4 },
                { key: "20days", label: t.boost20Days, priceIQD: 10000, priceUSD: 8 },
              ].map(opt => (
                <div key={opt.key}
                  onClick={e => { e.stopPropagation(); setNewProperty(p => ({ ...p, boostDuration: opt.key })); }}
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "12px 14px", borderRadius: 10, cursor: "pointer",
                    border: newProperty.boostDuration === opt.key ? `2px solid ${colors.boost}` : `1px solid ${colors.border}`,
                    background: newProperty.boostDuration === opt.key ? `${colors.boost}10` : colors.card,
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 16, height: 16, borderRadius: "50%",
                      border: newProperty.boostDuration === opt.key ? `5px solid ${colors.boost}` : `2px solid ${colors.border}`,
                    }} />
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{opt.label}</span>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 14, color: newProperty.boostDuration === opt.key ? colors.boost : colors.text }}>
                    {currency === "IQD" ? `${opt.priceIQD.toLocaleString()} ${t.IQD}` : `$${opt.priceUSD}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pro Plan Option - Only for personal accounts */}
        {isProActive && !isBusinessAccount && (
          <div
            onClick={() => setNewProperty(p => ({ ...p, postPlan: "pro", boostDuration: "" }))}
            style={{
              borderRadius: 14, padding: 16, marginBottom: 20, cursor: "pointer",
              border: newProperty.postPlan === "pro" ? `2px solid ${colors.secondary}` : `1.5px solid ${colors.border}`,
              background: newProperty.postPlan === "pro" ? `${colors.secondary}08` : colors.card,
              transition: "all 0.2s",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 22, height: 22, borderRadius: "50%",
                border: newProperty.postPlan === "pro" ? `6px solid ${colors.secondary}` : `2px solid ${colors.border}`,
                transition: "all 0.2s",
              }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 16 }}>👑</span>
                  <p style={{ fontWeight: 700, fontSize: 15, color: colors.text }}>{t.proPlan}</p>
                </div>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{t.proPlanLabel}</p>
              </div>
            </div>
            {newProperty.postPlan === "pro" && (
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <div style={{ flex: 1, background: `${colors.success}08`, borderRadius: 8, padding: 8, textAlign: "center" }}>
                  <p style={{ fontSize: 10, color: colors.textSecondary }}>{t.proPlanFeature1}</p>
                  <p style={{ fontSize: 14, fontWeight: 700 }}>{proPostsCount}/10</p>
                </div>
                <div style={{ flex: 1, background: `${colors.boost}08`, borderRadius: 8, padding: 8, textAlign: "center" }}>
                  <p style={{ fontSize: 10, color: colors.textSecondary }}>{t.proBoostsRemaining}</p>
                  <p style={{ fontSize: 14, fontWeight: 700 }}>{2 - proBoostsUsed}/2</p>
                </div>
              </div>
            )}
          </div>
        )}

        <button onClick={() => {
          if (newProperty.photos.length < 6) {
            showToast(t.minPhotos, "error");
            return;
          }
          if (!newProperty.postPlan) {
            showToast(t.selectPostPlan, "error");
            return;
          }
          if (newProperty.postPlan === "free" && hasFreePost) {
            showToast(t.mustDeleteFirst, "error");
            return;
          }
          // Calculate expiry date
          let expiryDays = 20; // free plan = 21 days
          if (newProperty.postPlan === "boost") {
            if (newProperty.boostDuration === "3days") expiryDays = 3;
            else if (newProperty.boostDuration === "7days") expiryDays = 7;
        else if (newProperty.boostDuration === "20days") expiryDays = 20;
            else if (newProperty.boostDuration === "1month") expiryDays = 30;
          }
          if (newProperty.postPlan === "pro") {
            expiryDays = getDaysRemaining(proSubscription?.expiryDate) || 30;
            if (!canProPost) {
              showToast(t.proPlanFeature1, "error");
              return;
            }
          }
          const expiryDate = new Date();
          expiryDate.setDate(expiryDate.getDate() + expiryDays);

          const newPost = {
            id: Date.now(),
            title: newProperty.title || getLocName(LOCATIONS[newProperty.governorate], lang),
            type: newProperty.type,
            purpose: newProperty.purpose,
            price: newProperty.price,
            area: newProperty.area,
            bedrooms: newProperty.bedrooms,
            bathrooms: newProperty.bathrooms,
            plan: newProperty.postPlan,
            boostDuration: newProperty.boostDuration,
            createdAt: new Date().toISOString(),
            expiryDate: expiryDate.toISOString(),
            governorate: newProperty.governorate,
            city: newProperty.city,
            neighborhood: newProperty.neighborhood,
            isBusinessPost: isBusinessAccount,
            projectId: newProperty.projectId || null,
            projectName: newProperty.projectName || null,
          };
          // Save to Firestore
          if (user?.uid) {
            const postData = {
              id: "post_" + Date.now(),
              title: newProperty.title || getLocName(LOCATIONS[newProperty.governorate], lang),
              type: newProperty.type, purpose: newProperty.purpose,
              price: newProperty.price, priceIQD: newProperty.price,
              area: newProperty.area, bedrooms: newProperty.bedrooms, bathrooms: newProperty.bathrooms,
              plan: newProperty.postPlan, boostDuration: newProperty.boostDuration,
              createdAt: new Date().toISOString(), expiryDate: expiryDate.toISOString(),
              governorate: newProperty.governorate, city: newProperty.city,
              neighborhood: newProperty.neighborhood, description: newProperty.description || "",
              condition: newProperty.condition, amenities: newProperty.amenities || [],
              photos: newProperty.photos.filter(p => p.url && !p.uploading).map(p => ({ url: p.url, publicId: p.publicId || "" })),
              videos: newProperty.videos || [],
              isBusinessPost: isBusinessAccount,
              owner: user.uid, ownerName: user.name || "", ownerPhone: user.phone || "",
            };
            addDoc(collection(db, "posts"), postData).catch(() => {});
          }
          setMyPosts(prev => [...prev, newPost]);
          showToast(t.success);
          setNewProperty({
            type: "apartment", purpose: "sale", condition: "new", title: "", price: "", area: "",
            bedrooms: "", bathrooms: "", governorate: "erbil", city: "erbil_city",
            neighborhood: "", customNeighborhood: "", description: "", amenities: [],
            mapLocation: null,
            buildingName: "", floor: "", apartmentNumber: "", photos: [],
            videos: [], postPlan: "", boostDuration: "",
          });
          setActiveTab("home");
        }} style={{
          ...btnPrimary, width: "100%",
          opacity: (newProperty.photos.length < 6 || !newProperty.postPlan) ? 0.6 : 1,
        }}>
          {newProperty.postPlan === "boost" ? `${t.payNow} — ${t.publish}` : newProperty.postPlan === "pro" ? `👑 ${t.proPlan} — ${t.publish}` : t.publish}
        </button>
          </>);
        })()}
      </div>
    );
  }

  // Property Card
  const PropertyCard = ({ property, compact }) => (
    <div onClick={() => setSelectedProperty(property)} style={{
      background: colors.card, borderRadius: 16, overflow: "hidden",
      boxShadow: "0 2px 12px rgba(0,0,0,0.06)", cursor: "pointer",
      transition: "transform 0.2s, box-shadow 0.2s",
      width: compact ? 260 : "100%",
      flexShrink: compact ? 0 : 1,
      border: property.boosted ? `1.5px solid ${colors.boost}40` : `1px solid ${colors.border}`,
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; }}
    onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.06)"; }}
    >
      {/* Image area */}
      <div style={{
        height: compact ? 150 : 180, background: `linear-gradient(135deg, ${colors.secondary}20, ${colors.primary}15)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative", fontSize: compact ? 50 : 64,
      }}>
        {property.images[0]}
        {/* Sold Overlay */}
        {property.sold && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ background: "#10B981", color: "#fff", padding: "6px 16px", borderRadius: 10, fontSize: 14, fontWeight: 800, transform: "rotate(-8deg)" }}>
              ✅ {t.sold}
            </div>
          </div>
        )}
        {property.boosted && (
          <div style={{
            position: "absolute", top: 10, [isRTL ? "right" : "left"]: 10,
            background: colors.boost, color: "#fff", padding: "4px 10px",
            borderRadius: 8, fontSize: 11, fontWeight: 700,
            display: "flex", alignItems: "center", gap: 4,
          }}>
            <Icons.Zap /> BOOST
          </div>
        )}
        <div style={{
          position: "absolute", top: 10, [isRTL ? "left" : "right"]: 10,
          background: property.purpose === "sale" ? colors.primary : colors.secondary,
          color: "#fff", padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600,
        }}>
          {property.purpose === "sale" ? t.forSale : t.forRent}
        </div>
        <button onClick={e => { e.stopPropagation(); toggleSave(property.id); }} style={{
          position: "absolute", bottom: 10, [isRTL ? "left" : "right"]: 10,
          background: "rgba(255,255,255,0.9)", border: "none", borderRadius: "50%",
          width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", color: savedProperties.includes(property.id) ? "#ef4444" : colors.textLight,
        }}>
          <Icons.Heart filled={savedProperties.includes(property.id)} />
        </button>
      </div>

      {/* Info */}
      <div style={{ padding: compact ? "12px 14px" : "14px 18px" }}>
        <p style={{
          fontWeight: 700, fontSize: compact ? 15 : 17, color: colors.primary, marginBottom: 6,
        }}>
          {getPropertyPrice(property)}
          {property.purpose === "rent" && <span style={{ fontSize: 12, fontWeight: 400, color: colors.textSecondary }}> / {lang === "en" ? "mo" : lang === "ku" ? "مانگ" : "شهر"}</span>}
        </p>
        <p style={{
          fontSize: compact ? 13 : 14, fontWeight: 500, color: colors.text,
          marginBottom: 8, lineHeight: 1.4,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {getPropertyTitle(property)}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 4, color: colors.textSecondary, fontSize: 12, marginBottom: 8 }}>
          <Icons.MapPin /> {getLocName(LOCATIONS[property.governorate], lang)} — {getLocName(LOCATIONS[property.governorate]?.cities?.[property.city], lang)}{property.neighborhood ? ` — ${getLocName(LOCATIONS[property.governorate]?.cities?.[property.city]?.neighborhoods?.[property.neighborhood], lang)}` : ""}
        </div>
        <div style={{ display: "flex", gap: 12, fontSize: 12, color: colors.textSecondary }}>
          {property.agencyName && (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 4,
              background: `${colors.secondary}08`, borderRadius: 6, padding: "2px 7px",
            }}>
              <span style={{ fontSize: 10 }}>🏢</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: colors.secondary }}>{property.agencyName}</span>
            </div>
          )}
          {property.condition && property.type !== "land" && (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 4,
              background: property.condition === "new" ? `${colors.success}10` : `${colors.secondary}10`,
              borderRadius: 6, padding: "2px 7px",
            }}>
              <span style={{ fontSize: 10 }}>{property.condition === "new" ? "✨" : "🏠"}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: property.condition === "new" ? colors.success : colors.secondary }}>
                {property.condition === "new" ? t.conditionNew : t.conditionUsed}
              </span>
            </div>
          )}
          {property.bedrooms > 0 && (
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Icons.Bed /> {property.bedrooms}
            </span>
          )}
          {property.bathrooms > 0 && (
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Icons.Bath /> {property.bathrooms}
            </span>
          )}
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Icons.Maximize /> {property.area} {t.sqm}
          </span>
        </div>
        {property.staffName && (
          <div style={{ fontSize: 10, color: colors.secondary, fontWeight: 600, marginTop: 4, display: "flex", alignItems: "center", gap: 3 }}>
            👤 {property.staffName}
            {property.branchName && <span style={{ color: colors.textLight }}> · 🏢 {property.branchName}</span>}
          </div>
        )}
      </div>
    </div>
  );

  // Property Detail
  const PropertyDetail = ({ property }) => {
    const detailRef = useRef(null);
    useEffect(() => {
      if (detailRef.current) detailRef.current.scrollTop = 0;
    }, [property]);
    return (
    <div ref={detailRef} style={{
      position: "fixed", inset: 0, background: colors.bg, zIndex: 1100,
      overflowY: "auto", maxWidth: 430, margin: "0 auto",
      direction: t.dir,
    }}>
      {/* Header Image */}
      <div style={{
        height: 280, background: `linear-gradient(135deg, ${colors.secondary}30, ${colors.primary}20)`,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80,
        position: "relative",
      }}>
        {property.images[0]}
        <button onClick={() => setSelectedProperty(null)} style={{
          position: "absolute", top: 16, [isRTL ? "right" : "left"]: 16,
          background: "rgba(255,255,255,0.9)", border: "none", borderRadius: "50%",
          width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer",
        }}>
          <Icons.ArrowLeft />
        </button>
        <button onClick={() => toggleSave(property.id)} style={{
          position: "absolute", top: 16, [isRTL ? "left" : "right"]: 16,
          background: "rgba(255,255,255,0.9)", border: "none", borderRadius: "50%",
          width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", color: savedProperties.includes(property.id) ? "#ef4444" : colors.textLight,
        }}>
          <Icons.Heart filled={savedProperties.includes(property.id)} />
        </button>
        {/* Share Button */}
        <button onClick={() => setShowShareMenu(true)} style={{
          position: "absolute", top: 16, [isRTL ? "left" : "right"]: 62,
          background: "rgba(255,255,255,0.9)", border: "none", borderRadius: "50%",
          width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", color: colors.primary, fontSize: 18,
        }}>
          📤
        </button>
        {/* Compare Button */}
        <button onClick={() => {
          if (compareList.find(c => c.id === property.id)) {
            setCompareList(prev => prev.filter(c => c.id !== property.id));
          } else if (compareList.length < 3) {
            setCompareList(prev => [...prev, property]);
            showToast(t.addToCompare);
          } else {
            showToast(t.compareMax, "error");
          }
        }} style={{
          position: "absolute", top: 64, [isRTL ? "left" : "right"]: 16,
          background: compareList.find(c => c.id === property.id) ? colors.success : "rgba(255,255,255,0.9)",
          border: "none", borderRadius: "50%",
          width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", fontSize: 16,
          color: compareList.find(c => c.id === property.id) ? "#fff" : colors.textLight,
        }}>
          ⚖️
        </button>
        {/* Report Button */}
        <button onClick={() => { setShowReportModal(property); setReportReason(""); setReportDetails(""); }} style={{
          position: "absolute", top: 64, [isRTL ? "left" : "right"]: 58,
          background: "rgba(255,255,255,0.9)", border: "none", borderRadius: "50%",
          width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", fontSize: 16, color: colors.textLight,
        }}>
          🚩
        </button>
        {property.boosted && (
          <div style={{
            position: "absolute", bottom: 16, [isRTL ? "right" : "left"]: 16,
            background: colors.boost, color: "#fff", padding: "6px 14px",
            borderRadius: 10, fontSize: 12, fontWeight: 700,
            display: "flex", alignItems: "center", gap: 4,
          }}>
            <Icons.Zap /> BOOSTED
          </div>
        )}
      </div>

      <div style={{ padding: "20px 20px 100px" }}>
        {/* Price */}
        <p style={{ fontSize: 28, fontWeight: 800, color: colors.primary, marginBottom: 4 }}>
          {getPropertyPrice(property)}
          {property.purpose === "rent" && <span style={{ fontSize: 14, fontWeight: 400, color: colors.textSecondary }}> / {lang === "en" ? "month" : lang === "ku" ? "مانگ" : "شهر"}</span>}
        </p>
        {currency === "IQD" && (
          <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>
            ≈ ${property.priceUSD.toLocaleString()} USD
          </p>
        )}
        {currency === "USD" && (
          <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>
            ≈ {property.priceIQD.toLocaleString()} IQD
          </p>
        )}

        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12, lineHeight: 1.4 }}>
          {getPropertyTitle(property)}
        </h2>

        {/* Condition Badge */}
        {property.condition && property.type !== "land" && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "6px 14px", borderRadius: 10, marginBottom: 14,
            background: property.condition === "new" ? `${colors.success}10` : `${colors.secondary}10`,
            border: `1.5px solid ${property.condition === "new" ? `${colors.success}30` : `${colors.secondary}30`}`,
          }}>
            <span style={{ fontSize: 16 }}>{property.condition === "new" ? "✨" : "🏠"}</span>
            <span style={{
              fontSize: 14, fontWeight: 700,
              color: property.condition === "new" ? colors.success : colors.secondary,
            }}>
              {property.condition === "new" ? t.conditionNew : t.conditionUsed}
            </span>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 6, color: colors.textSecondary, fontSize: 14, marginBottom: 20 }}>
          <Icons.MapPin /> {getLocName(LOCATIONS[property.governorate], lang)} — {getLocName(LOCATIONS[property.governorate]?.cities?.[property.city], lang)}{property.neighborhood ? ` — ${getLocName(LOCATIONS[property.governorate]?.cities?.[property.city]?.neighborhoods?.[property.neighborhood], lang)}` : ""}
        </div>

        {/* Stats Grid */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24,
        }}>
          {property.bedrooms > 0 && (
            <div style={statBox}>
              <span style={{ fontSize: 22, marginBottom: 4 }}>🛏️</span>
              <span style={{ fontWeight: 700, fontSize: 18 }}>{property.bedrooms}</span>
              <span style={{ fontSize: 11, color: colors.textSecondary }}>{t.bedrooms}</span>
            </div>
          )}
          {property.bathrooms > 0 && (
            <div style={statBox}>
              <span style={{ fontSize: 22, marginBottom: 4 }}>🚿</span>
              <span style={{ fontWeight: 700, fontSize: 18 }}>{property.bathrooms}</span>
              <span style={{ fontSize: 11, color: colors.textSecondary }}>{t.bathrooms}</span>
            </div>
          )}
          <div style={statBox}>
            <span style={{ fontSize: 22, marginBottom: 4 }}>📐</span>
            <span style={{ fontWeight: 700, fontSize: 18 }}>{property.area}</span>
            <span style={{ fontSize: 11, color: colors.textSecondary }}>{t.sqm}</span>
          </div>
        </div>

        {/* Amenities */}
        {property.amenities.length > 0 && (
          <>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>{t.amenities}</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
              {property.amenities.map(a => (
                <span key={a} style={{
                  background: `${colors.secondary}08`, color: colors.secondary,
                  padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 500,
                }}>
                  {t[a]}
                </span>
              ))}
            </div>
          </>
        )}

        {/* Location Map */}
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>📍 {t.locationMap}</h3>
        <div style={{
          borderRadius: 14, overflow: "hidden", marginBottom: 24,
          border: `1px solid ${colors.border}`,
        }}>
          <div style={{
            height: 160, position: "relative",
            background: `linear-gradient(135deg, #E8F4F8, #D4E6DC, #E8F0D4)`,
          }}>
            {[1,2,3,4].map(i => (
              <div key={`h${i}`} style={{ position: "absolute", top: `${i*20}%`, left: 0, right: 0, height: 1, background: "rgba(0,0,0,0.06)" }} />
            ))}
            {[1,2,3,4].map(i => (
              <div key={`v${i}`} style={{ position: "absolute", left: `${i*20}%`, top: 0, bottom: 0, width: 1, background: "rgba(0,0,0,0.06)" }} />
            ))}
            <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 2, background: "rgba(180,160,120,0.3)" }} />
            <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, background: "rgba(180,160,120,0.3)" }} />
            <div style={{ position: "absolute", top: 8, [isRTL ? "right" : "left"]: 8, background: "rgba(255,255,255,0.9)", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, color: colors.primary }}>
              📍 {getLocName(LOCATIONS[property.governorate], lang)}
            </div>
            {/* Pin */}
            <div style={{ position: "absolute", left: "50%", top: "45%", transform: "translate(-50%, -100%)" }}>
              <div style={{ fontSize: 32, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}>📍</div>
            </div>
          </div>
          <div style={{ padding: "10px 14px", background: colors.card, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: colors.primary }}><Icons.MapPin /></span>
            <p style={{ fontSize: 13, color: colors.text }}>
              {getLocName(LOCATIONS[property.governorate], lang)} — {getLocName(LOCATIONS[property.governorate]?.cities?.[property.city], lang)}
              {property.neighborhood && property.neighborhood !== "custom" ? ` — ${getLocName(LOCATIONS[property.governorate]?.cities?.[property.city]?.neighborhoods?.[property.neighborhood], lang)}` : ""}
            </p>
          </div>
        </div>

        {/* Seller Info */}
        <div style={{
          background: colors.card, borderRadius: 16, padding: 20,
          border: `1px solid ${colors.border}`, marginBottom: 24,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div onClick={() => setShowSellerProfile(property)} style={{
              width: 48, height: 48, borderRadius: "50%", background: `${colors.primary}15`,
              display: "flex", alignItems: "center", justifyContent: "center", color: colors.primary,
              fontWeight: 700, fontSize: 18, cursor: "pointer",
            }}>
              {property.owner[0]}
            </div>
            <div style={{ flex: 1 }}>
              <p onClick={() => setShowSellerProfile(property)} style={{ fontWeight: 600, fontSize: 15, cursor: "pointer" }}>{property.owner}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                {property.verified && (
                  <span style={{ color: colors.success, display: "flex", alignItems: "center", gap: 2 }}>
                    <Icons.Check /> {t.verified}
                  </span>
                )}
                <span style={{ color: "#F59E0B" }}>⭐ 4.5</span>
              </div>
              {property.staffName && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11, background: `${colors.secondary}10`, color: colors.secondary, padding: "2px 8px", borderRadius: 6, fontWeight: 600 }}>👤 {property.staffName}</span>
                  {property.branchName && <span style={{ fontSize: 11, background: `${colors.primary}08`, color: colors.primary, padding: "2px 8px", borderRadius: 6, fontWeight: 600 }}>🏢 {property.branchName}</span>}
                </div>
              )}
            </div>
            <button onClick={() => setShowSellerProfile(property)} style={{
              background: `${colors.primary}08`, border: `1px solid ${colors.border}`, borderRadius: 10,
              padding: "6px 12px", fontSize: 11, fontWeight: 600, color: colors.primary, cursor: "pointer",
            }}>
              {t.sellerProfile} {isRTL ? "‹" : "›"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => {
              const phone = (property.phone || "").replace(/\s/g, "");
              window.open(`https://wa.me/${phone}`, "_blank");
            }} style={{
              flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              padding: "12px", borderRadius: 12, background: "#25D366", color: "#fff",
              border: "none", fontWeight: 600, fontSize: 14, cursor: "pointer",
            }}>
              <Icons.Phone /> {t.call}
            </button>
            <button onClick={() => {
              const phone = (property.phone || "").replace(/\s/g, "");
              const text = encodeURIComponent(`${lang === "ku" ? "سڵاو، پرسیارم هەیە دەربارەی" : lang === "ar" ? "مرحباً، لدي استفسار عن" : "Hi, I have a question about"}: ${getPropertyTitle(property)} — ${getPropertyPrice(property)}`);
              window.open(`https://wa.me/${phone}?text=${text}`, "_blank");
            }} style={{
              flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              padding: "12px", borderRadius: 12, background: colors.secondary, color: "#fff",
              border: "none", fontWeight: 600, fontSize: 14, cursor: "pointer",
            }}>
              💬 {t.message}
            </button>
          </div>
          {/* Chat & Price Alert */}
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => { setShowChat({ id: `chat-${property.id}`, userName: property.owner || "فرۆشیار", propertyTitle: getPropertyTitle(property) }); setSelectedProperty(null); }} style={{
              flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              padding: "10px", borderRadius: 12, background: `${colors.primary}10`, color: colors.primary,
              border: `1px solid ${colors.primary}20`, fontWeight: 600, fontSize: 12, cursor: "pointer",
            }}>
              💬 {lang === "ku" ? "چات ناوەکی" : "In-App Chat"}
            </button>
            <button onClick={() => setShowPriceAlertModal(property.id)} style={{
              flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              padding: "10px", borderRadius: 12,
              background: priceAlerts.includes(property.id) ? `${colors.success}10` : `${colors.secondary}10`,
              color: priceAlerts.includes(property.id) ? colors.success : colors.secondary,
              border: `1px solid ${priceAlerts.includes(property.id) ? colors.success : colors.secondary}20`,
              fontWeight: 600, fontSize: 12, cursor: "pointer",
            }}>
              {priceAlerts.includes(property.id) ? "✅" : "🔔"} {lang === "ku" ? "ئاگاداری نرخ" : "Price Alert"}
            </button>
          </div>
        </div>
      </div>

      {/* Share Menu */}
      {showShareMenu && (
        <div onClick={() => setShowShareMenu(false)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1100,
          display: "flex", alignItems: "flex-end", justifyContent: "center",
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: colors.bg, width: "100%", maxWidth: 430, borderRadius: "24px 24px 0 0",
            padding: "20px 20px 36px", animation: "slideUp 0.3s ease",
          }}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: colors.border, margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, textAlign: "center" }}>📤 {t.share}</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
              {[
                { name: "Facebook", icon: "📘", color: "#1877F2", bg: "#1877F215", url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`AQARAT: ${getPropertyTitle(property)} - ${getPropertyPrice(property)}`)}` },
                { name: "Instagram", icon: "📸", color: "#E4405F", bg: "#E4405F15", url: "https://www.instagram.com/" },
                { name: "TikTok", icon: "🎵", color: "#010101", bg: "#01010110", url: "https://www.tiktok.com/" },
                { name: "WhatsApp", icon: "💬", color: "#25D366", bg: "#25D36615", url: `https://wa.me/?text=${encodeURIComponent(`🏠 ${getPropertyTitle(property)}\n💰 ${getPropertyPrice(property)}\n📍 ${getLocName(LOCATIONS[property.governorate], lang)}\n\nAQARAT App`)}` },
                { name: "Telegram", icon: "✈️", color: "#0088CC", bg: "#0088CC15", url: `https://t.me/share/url?url=AQARAT&text=${encodeURIComponent(`🏠 ${getPropertyTitle(property)}\n💰 ${getPropertyPrice(property)}`)}` },
              ].map((s, i) => (
                <button key={i} onClick={() => { window.open(s.url, "_blank"); setShowShareMenu(false); }} style={{
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                  padding: "14px 4px", borderRadius: 16, background: s.bg,
                  border: "none", cursor: "pointer",
                }}>
                  <span style={{ fontSize: 28 }}>{s.icon}</span>
                  <span style={{ fontSize: 10, fontWeight: 600, color: s.color }}>{s.name}</span>
                </button>
              ))}
            </div>

            {/* Copy Link */}
            <button onClick={() => {
              const text = `🏠 ${getPropertyTitle(property)}\n💰 ${getPropertyPrice(property)}\n📍 ${getLocName(LOCATIONS[property.governorate], lang)}\n📞 ${property.phone}\n\nAQARAT`;
              navigator.clipboard?.writeText?.(text);
              showToast(t.success);
              setShowShareMenu(false);
            }} style={{
              width: "100%", marginTop: 14, padding: "14px", borderRadius: 14,
              background: `${colors.primary}08`, border: `1.5px solid ${colors.border}`,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              fontSize: 14, fontWeight: 600, color: colors.primary,
            }}>
              📋 {lang === "ku" ? "کۆپیکردنی زانیاری" : lang === "ar" ? "نسخ المعلومات" : "Copy Info"}
            </button>
          </div>
        </div>
      )}
    </div>
    );
  };

  // Home Screen
  const HomeScreen = () => (
    <div style={{ paddingBottom: 100 }}>
      {/* Clean Header */}
      <div style={{ background: colors.card, padding: "14px 20px", borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ color: "#fff", fontSize: 11, fontWeight: 800, fontFamily: "'Noto Sans Arabic', sans-serif" }}>عقارات</span>
            </div>
            <h1 style={{ fontSize: 18, fontWeight: 800, letterSpacing: 1.5, fontFamily: "'DM Sans', sans-serif", direction: "ltr", color: colors.primary }}>AQARAT</h1>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {user && (<>
              <button onClick={() => setShowNotifications(true)} style={{
                background: `${colors.primary}08`, border: `1px solid ${colors.border}`, borderRadius: 10,
                width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", position: "relative", fontSize: 16,
              }}>
                🔔
                {notifications.length > 0 && (
                  <span style={{ position: "absolute", top: -2, right: -2, width: 16, height: 16, borderRadius: "50%", background: "#EF4444", color: "#fff", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{notifications.length}</span>
                )}
              </button>
              <button onClick={() => setShowChatList(true)} style={{
                background: `${colors.primary}08`, border: `1px solid ${colors.border}`, borderRadius: 10,
                width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", position: "relative", fontSize: 16,
              }}>
                💬
                {chatList.filter(c => c.unread > 0).length > 0 && (
                  <span style={{ position: "absolute", top: -2, right: -2, width: 16, height: 16, borderRadius: "50%", background: colors.secondary, color: "#fff", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{chatList.filter(c => c.unread > 0).length}</span>
                )}
              </button>
            </>)}
            <button onClick={() => setShowLangPicker(true)} style={{
              background: `${colors.primary}08`, border: `1px solid ${colors.border}`, borderRadius: 10,
              width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: colors.primary,
            }}><Icons.Globe /></button>
            {user ? (
              <button onClick={() => setActiveTab("profile")} style={{
                background: `${colors.primary}08`, border: `1px solid ${colors.border}`, borderRadius: 10,
                width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", color: colors.primary,
              }}><Icons.User /></button>
            ) : (
              <button onClick={() => setShowAuth(true)} style={{
                background: colors.primary, border: "none", borderRadius: 10,
                padding: "8px 14px", cursor: "pointer", color: "#fff", fontSize: 12, fontWeight: 600,
              }}>{t.login}</button>
            )}
          </div>
        </div>

        {/* Search */}
        <div style={{
          background: colors.bg, borderRadius: 12, padding: "10px 14px",
          display: "flex", alignItems: "center", gap: 10, border: `1px solid ${colors.border}`,
        }}>
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            style={{ background: "none", border: "none", outline: "none", flex: 1, color: colors.text, fontSize: 14, direction: t.dir }}
          />
          <div style={{
            background: colors.secondary, borderRadius: 8, width: 34, height: 34,
            display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", cursor: "pointer",
          }}><Icons.Search /></div>
        </div>
      </div>

      <div style={{ padding: "14px 20px 0" }}>
        {/* ── Featured Projects Slider ── */}
        {featuredSlides.length > 0 && (() => {
          const slide = featuredSlides[featuredIdx];
          const proj = SAMPLE_PROJECTS.find(p => p.id === slide.projectId);
          return (
            <div style={{ marginBottom: 22 }}>
              {/* Slide */}
              <div
                onClick={() => proj && setSelectedProject(proj)}
                style={{
                  borderRadius: 18, overflow: "hidden", cursor: "pointer",
                  background: slide.bgColor || colors.primary,
                  position: "relative", height: 240,
                  boxShadow: "0 4px 24px rgba(0,0,0,0.2)",
                  margin: "0 -20px",
                }}
              >
                {/* Background image / emoji */}
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 100, opacity: 0.25,
                }}>
                  {slide.image}
                </div>

                {/* Gradient overlay */}
                <div style={{
                  position: "absolute", inset: 0,
                  background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%)",
                }} />

                {/* Large centered image */}
                <div style={{
                  position: "absolute", inset: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 80,
                }}>
                  {slide.image}
                </div>

                {/* Text */}
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0,
                  padding: "16px 18px",
                }}>
                  <p style={{ color: "#fff", fontWeight: 800, fontSize: 18, marginBottom: 3, textShadow: "0 1px 4px rgba(0,0,0,0.5)" }}>
                    {slide.title}
                  </p>
                  <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, fontWeight: 500 }}>
                    {slide.subtitle}
                  </p>
                </div>

                {/* Dot indicators */}
                <div style={{
                  position: "absolute", top: 12, [isRTL ? "left" : "right"]: 12,
                  display: "flex", gap: 5,
                }}>
                  {featuredSlides.map((_, i) => (
                    <div
                      key={i}
                      onClick={(e) => { e.stopPropagation(); setFeaturedIdx(i); }}
                      style={{
                        width: i === featuredIdx ? 18 : 6, height: 6,
                        borderRadius: 3, cursor: "pointer",
                        background: i === featuredIdx ? "#fff" : "rgba(255,255,255,0.45)",
                        transition: "all 0.3s",
                      }}
                    />
                  ))}
                </div>

                {/* Progress bar */}
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0, height: 3,
                  background: "rgba(255,255,255,0.2)",
                }}>
                  <div style={{
                    height: "100%", background: colors.secondary,
                    animation: "progressBar 5s linear infinite",
                    width: "100%",
                  }} />
                </div>
              </div>

              {/* Slide count */}
              <p style={{ textAlign: "center", fontSize: 11, color: colors.textSecondary, marginTop: 6 }}>
                {featuredIdx + 1} / {featuredSlides.length}
              </p>

              <style>{`
                @keyframes progressBar {
                  from { transform: scaleX(0); transform-origin: left; }
                  to   { transform: scaleX(1); transform-origin: left; }
                }
              `}</style>
            </div>
          );
        })()}

        {/* Top Listings Title */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: colors.primary }}>{t.topListings}</h2>
          <span style={{ fontSize: 12, color: colors.textSecondary, cursor: "pointer" }}>{t.seeAll}</span>
        </div>

        {/* Governorate Filter */}
        <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 12, paddingBottom: 2 }}>
          <button onClick={() => { setFilterGovernorate("all"); setFilterCity("all"); setFilterNeighborhood("all"); }} style={{
            padding: "6px 14px", borderRadius: 16, fontSize: 12, fontWeight: 600,
            border: filterGovernorate === "all" ? `1.5px solid ${colors.secondary}` : `1px solid ${colors.border}`,
            background: filterGovernorate === "all" ? colors.secondary : colors.card,
            color: filterGovernorate === "all" ? "#fff" : colors.textSecondary,
            cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
          }}>{t.seeAll}</button>
          {["erbil", "sulaymaniyah", "baghdad", "basra", "kirkuk", "halabja"].map(key => {
            const val = LOCATIONS[key];
            if (!val) return null;
            return (
              <button key={key} onClick={() => { setFilterGovernorate(key === filterGovernorate ? "all" : key); setFilterCity("all"); setFilterNeighborhood("all"); }} style={{
                padding: "6px 14px", borderRadius: 16, fontSize: 12, fontWeight: 600,
                border: filterGovernorate === key ? `1.5px solid ${colors.primary}` : `1px solid ${colors.border}`,
                background: filterGovernorate === key ? `${colors.primary}10` : colors.card,
                color: filterGovernorate === key ? colors.primary : colors.textSecondary,
                cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
              }}>{getLocName(val, lang)}</button>
            );
          })}
        </div>

        {/* Property Type Filter */}
        <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 12, paddingBottom: 2 }}>
          {[
            { key: "all", label: t.seeAll },
            { key: "apartment", label: t.apartment, icon: "🏢" },
            { key: "house", label: t.house, icon: "🏠" },
            { key: "villa", label: t.villa, icon: "🏡" },
            { key: "land", label: t.land, icon: "🏗️" },
            { key: "commercial", label: t.commercial, icon: "🏪" },
          ].map(f => (
            <button key={f.key} onClick={() => setFilterType(f.key)} style={{
              padding: "6px 12px", borderRadius: 16, fontSize: 12, fontWeight: 600,
              border: filterType === f.key ? `1.5px solid ${colors.secondary}` : `1px solid ${colors.border}`,
              background: filterType === f.key ? `${colors.secondary}10` : colors.card,
              color: filterType === f.key ? colors.secondary : colors.textSecondary,
              cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
              display: "flex", alignItems: "center", gap: 4,
            }}>
              {f.icon && <span style={{ fontSize: 13 }}>{f.icon}</span>}
              {f.label}
            </button>
          ))}
        </div>

        {/* City filter */}
        {filterGovernorate !== "all" && (
          <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 10, paddingBottom: 2 }}>
            <button onClick={() => { setFilterCity("all"); setFilterNeighborhood("all"); }} style={{
              padding: "5px 10px", borderRadius: 12, fontSize: 11, fontWeight: 500,
              border: filterCity === "all" ? `1.5px solid ${colors.secondary}` : `1px solid ${colors.border}`,
              background: filterCity === "all" ? `${colors.secondary}10` : "transparent",
              color: filterCity === "all" ? colors.secondary : colors.textSecondary,
              cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
            }}>{t.allCities}</button>
            {Object.entries(LOCATIONS[filterGovernorate]?.cities || {}).map(([key, val]) => (
              <button key={key} onClick={() => { setFilterCity(key); setFilterNeighborhood("all"); }} style={{
                padding: "5px 10px", borderRadius: 12, fontSize: 11, fontWeight: 500,
                border: filterCity === key ? `1.5px solid ${colors.secondary}` : `1px solid ${colors.border}`,
                background: filterCity === key ? `${colors.secondary}10` : "transparent",
                color: filterCity === key ? colors.secondary : colors.textSecondary,
                cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
              }}>{getLocName(val, lang)}</button>
            ))}
          </div>
        )}

        {/* Neighborhood filter */}
        {filterCity !== "all" && (
          <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 10, paddingBottom: 2 }}>
            <button onClick={() => setFilterNeighborhood("all")} style={{
              padding: "5px 10px", borderRadius: 12, fontSize: 11, fontWeight: 500,
              border: filterNeighborhood === "all" ? `1.5px solid ${colors.accent}` : `1px solid ${colors.border}`,
              background: filterNeighborhood === "all" ? `${colors.accent}10` : "transparent",
              color: filterNeighborhood === "all" ? colors.accent : colors.textSecondary,
              cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
            }}>{t.allNeighborhoods}</button>
            {Object.entries(LOCATIONS[filterGovernorate]?.cities?.[filterCity]?.neighborhoods || {}).map(([key, val]) => (
              <button key={key} onClick={() => setFilterNeighborhood(key)} style={{
                padding: "5px 10px", borderRadius: 12, fontSize: 11, fontWeight: 500,
                border: filterNeighborhood === key ? `1.5px solid ${colors.accent}` : `1px solid ${colors.border}`,
                background: filterNeighborhood === key ? `${colors.accent}10` : "transparent",
                color: filterNeighborhood === key ? colors.accent : colors.textSecondary,
                cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
              }}>{getLocName(val, lang)}</button>
            ))}
          </div>
        )}

        {/* Companies Section */}
        {(() => {
          const fc = SAMPLE_BUSINESSES.filter(b => b.type === "company" && b.planActive && (filterGovernorate === "all" || b.governorate === filterGovernorate))
            .sort((a, b) => (b.totalViews || 0) - (a.totalViews || 0));
          if (fc.length === 0) return null;
          return (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>🏗️ {t.companies}</h3>
                <span onClick={() => setShowAllCompanies(true)} style={{ fontSize: 11, color: colors.primary, fontWeight: 600, cursor: "pointer" }}>{t.seeAll}</span>
              </div>
              <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
                {fc.map(biz => (
                  <div key={biz.id} onClick={() => { setSelectedBusiness(biz); setBizProfileTab(biz.type === "company" ? "projects" : "posts"); setSelectedProject(null); setBizPostFilter("all"); }} style={{
                    minWidth: 190, background: colors.card, borderRadius: 12, padding: 12,
                    border: `1px solid ${colors.primary}15`, flexShrink: 0, cursor: "pointer",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: 10, background: `${colors.primary}10`,
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
                      }}>{biz.logo}</div>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: 13 }}>{biz.name[lang] || biz.name.en}</p>
                        <p style={{ fontSize: 10, color: colors.primary }}>{t.companyAccount}</p>
                      </div>
                    </div>
                    <p style={{ fontSize: 10, color: colors.textSecondary, marginBottom: 6 }}>📍 {biz.address[lang] || biz.address.en}</p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 10, fontWeight: 600, background: `${colors.primary}10`, color: colors.primary, padding: "2px 7px", borderRadius: 6 }}>{biz.projects} {t.projectsCount}</span>
                      <span style={{ fontSize: 10, color: colors.secondary, fontWeight: 600 }}>{t.viewProfile} ←</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* New Projects Section - Company Projects */}
        {(() => {
          const fp = SAMPLE_PROJECTS.filter(p => filterGovernorate === "all" || p.governorate === filterGovernorate);
          if (fp.length === 0) return null;
          return (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: colors.primary }}>🏗️ {lang === "ku" ? "پرۆژەکان" : lang === "ar" ? "المشاريع" : "Projects"}</h3>
                <span onClick={() => setShowAllProjects(true)} style={{ fontSize: 11, color: colors.primary, fontWeight: 600, cursor: "pointer" }}>{lang === "ku" ? "زیاتر" : "More"}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {fp.slice(0, 4).map(proj => (
                  <div key={proj.id} onClick={() => { setSelectedProject(proj); setProjTab("info"); setProjImgIdx(0); }} style={{
                    background: colors.card, borderRadius: 16, overflow: "hidden",
                    border: `1px solid ${colors.border}`, cursor: "pointer",
                  }}>
                    {/* Image */}
                    <div style={{ height: 120, background: `linear-gradient(135deg, ${colors.primary}12, ${colors.secondary}08)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, position: "relative" }}>
                      {proj.image}
                      {/* Units badge */}
                      <div style={{ position: "absolute", bottom: 6, [isRTL ? "left" : "right"]: 6, background: "rgba(0,0,0,0.6)", color: "#fff", padding: "3px 8px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>
                        {proj.units} {lang === "ku" ? "یەکە" : "units"}
                      </div>
                      {/* Status */}
                      {proj.status === "completed" && (
                        <div style={{ position: "absolute", top: 6, [isRTL ? "right" : "left"]: 6, background: "#10B981", color: "#fff", padding: "2px 8px", borderRadius: 6, fontSize: 9, fontWeight: 700 }}>
                          {lang === "ku" ? "تەواو بووە" : "Completed"}
                        </div>
                      )}
                      {proj.status === "under_construction" && (
                        <div style={{ position: "absolute", top: 6, [isRTL ? "right" : "left"]: 6, background: "#DC2626", color: "#fff", padding: "2px 8px", borderRadius: 6, fontSize: 9, fontWeight: 700 }}>
                          {lang === "ku" ? "لە قۆناغی دروستکردندایە" : "Building"}
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div style={{ padding: "10px 12px" }}>
                      <p style={{ fontSize: 14, fontWeight: 800, marginBottom: 2 }}>{proj.name}</p>
                      <p style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 6 }}>{proj.company}</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {(proj.services || []).slice(0, 3).map(s => (
                          <span key={s} style={{ background: `${colors.primary}06`, color: colors.primary, padding: "2px 6px", borderRadius: 6, fontSize: 9, fontWeight: 600 }}>{t[s] || s}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Agencies Section — horizontal logo slider */}
        {(() => {
          const fa = SAMPLE_BUSINESSES.filter(b => b.type === "agency" && b.planActive && (filterGovernorate === "all" || b.governorate === filterGovernorate))
            .sort((a, b) => (b.posts || 0) - (a.posts || 0))
            .slice(0, 10);
          if (fa.length === 0) return null;
          return (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>🏠 {t.agencies}</h3>
                <span onClick={() => setShowAllAgencies(true)} style={{ fontSize: 11, color: colors.primary, fontWeight: 600, cursor: "pointer" }}>
                  {lang === "ku" ? "زیاتر" : lang === "ar" ? "المزيد" : "More"}
                </span>
              </div>
              <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 6, scrollbarWidth: "none" }}>
                {fa.map((biz, idx) => (
                  <div key={biz.id} onClick={() => { setSelectedBusiness(biz); setBizProfileTab(biz.type === "company" ? "projects" : "posts"); setSelectedProject(null); setBizPostFilter("all"); }} style={{
                    flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center",
                    gap: 7, cursor: "pointer", width: 76,
                  }}>
                    {/* Logo circle */}
                    <div style={{
                      width: 62, height: 62, borderRadius: "50%",
                      background: idx === 0
                        ? `linear-gradient(135deg, ${colors.secondary}, ${colors.secondaryLight || colors.secondary}cc)`
                        : `${colors.secondary}12`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 28, flexShrink: 0, position: "relative",
                      border: idx === 0 ? `2.5px solid ${colors.secondary}` : `2px solid ${colors.border}`,
                      boxShadow: idx === 0 ? `0 4px 14px ${colors.secondary}35` : "none",
                    }}>
                      {biz.logo}
                      {/* Rank badge for top 3 */}
                      {idx < 3 && (
                        <div style={{
                          position: "absolute", bottom: -2, [isRTL ? "left" : "right"]: -2,
                          width: 18, height: 18, borderRadius: "50%",
                          background: idx === 0 ? "#F59E0B" : idx === 1 ? "#9CA3AF" : "#CD7C3C",
                          color: "#fff", fontSize: 9, fontWeight: 800,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          border: `2px solid ${colors.card}`,
                        }}>
                          {idx + 1}
                        </div>
                      )}
                    </div>
                    {/* Name */}
                    <p style={{
                      fontSize: 10, fontWeight: 700, textAlign: "center",
                      overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical", lineHeight: 1.3,
                      color: colors.text, width: "100%",
                    }}>
                      {biz.name[lang] || biz.name.en}
                    </p>
                    {/* Post count */}
                    <span style={{
                      fontSize: 9, fontWeight: 700, color: colors.secondary,
                      background: `${colors.secondary}12`, padding: "2px 7px", borderRadius: 20,
                    }}>
                      {biz.posts} {t.postsCount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* ===== چالاکترین راوێژکارەکان ===== */}
        {(() => {
          // Count real posts per staffId from SAMPLE_PROPERTIES
          const staffPostCount = {};
          SAMPLE_PROPERTIES.forEach(p => {
            if (p.staffId) staffPostCount[p.staffId] = (staffPostCount[p.staffId] || 0) + 1;
          });

          // Collect all staff from active agencies (filtered by governorate), attach real post count
          const allStaff = SAMPLE_BUSINESSES
            .filter(b => b.type === "agency" && b.planActive && (filterGovernorate === "all" || b.governorate === filterGovernorate) && b.staff?.length)
            .flatMap(b => b.staff.map(s => ({
              ...s,
              agencyId: b.id,
              agencyName: b.name,
              agencyLogo: b.logo,
              postCount: staffPostCount[s.id] || 0,
            })))
            .sort((a, b) => b.postCount - a.postCount)
            .slice(0, 10);

          if (allStaff.length === 0) return null;
          return (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                  🌟 {lang === "ku" ? "چالاکترین راوێژکارەکان" : lang === "ar" ? "أكثر المستشارين نشاطاً" : "Top Advisors"}
                </h3>
                <span style={{ fontSize: 11, color: colors.textSecondary }}>
                </span>
              </div>
              <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 6, scrollbarWidth: "none" }}>
                {allStaff.map((s, idx) => (
                  <div key={s.id} onClick={() => setShowSellerProfile({ owner: s.name, verified: true, staffObj: s })} style={{
                    flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center",
                    gap: 6, width: 80, cursor: "pointer",
                  }}>
                    {/* Avatar circle */}
                    <div style={{ position: "relative" }}>
                      <div style={{
                        width: 62, height: 62, borderRadius: "50%",
                        background: idx === 0
                          ? `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight || colors.primary}bb)`
                          : `${colors.primary}0e`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: s.isPhoto ? 0 : 30, flexShrink: 0,
                        border: idx === 0 ? `2.5px solid ${colors.primary}` : `2px solid ${colors.border}`,
                        boxShadow: idx === 0 ? `0 4px 14px ${colors.primary}30` : "none",
                        overflow: "hidden",
                        ...(s.isPhoto && s.avatar ? { backgroundImage: `url(${s.avatar})`, backgroundSize: "cover", backgroundPosition: "center" } : {}),
                      }}>
                        {!s.isPhoto && s.avatar}
                      </div>
                      {/* Agency logo badge */}
                      <div style={{
                        position: "absolute", bottom: -2, [isRTL ? "right" : "left"]: -2,
                        width: 22, height: 22, borderRadius: "50%",
                        background: colors.card,
                        border: `2px solid ${colors.border}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 11,
                      }}>
                        {s.agencyLogo}
                      </div>
                      {/* Rank badge top 3 */}
                      {idx < 3 && (
                        <div style={{
                          position: "absolute", top: -3, [isRTL ? "left" : "right"]: -3,
                          width: 18, height: 18, borderRadius: "50%",
                          background: idx === 0 ? "#F59E0B" : idx === 1 ? "#9CA3AF" : "#CD7C3C",
                          color: "#fff", fontSize: 9, fontWeight: 800,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          border: `2px solid ${colors.card}`,
                        }}>
                          {idx + 1}
                        </div>
                      )}
                    </div>
                    {/* Name */}
                    <p style={{
                      fontSize: 11, fontWeight: 700, textAlign: "center",
                      color: colors.text, lineHeight: 1.3,
                      overflow: "hidden", display: "-webkit-box",
                      WebkitLineClamp: 1, WebkitBoxOrient: "vertical",
                      width: "100%",
                    }}>
                      {s.name}
                    </p>
                    {/* Agency name */}
                    <p style={{
                      fontSize: 9, color: colors.textSecondary, textAlign: "center",
                      overflow: "hidden", display: "-webkit-box",
                      WebkitLineClamp: 1, WebkitBoxOrient: "vertical",
                      width: "100%", lineHeight: 1.2,
                    }}>
                      {s.agencyName?.[lang] || s.agencyName?.en}
                    </p>
                    {/* Properties count */}
                    <span style={{
                      fontSize: 9, fontWeight: 700, color: colors.primary,
                      background: `${colors.primary}10`, padding: "2px 7px", borderRadius: 20,
                    }}>
                      {s.postCount} {lang === "ku" ? "پۆست" : lang === "ar" ? "منشور" : "posts"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Property Grid - 2 columns like design */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {filteredProperties.length === 0 ? (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 40, color: colors.textSecondary }}>
              <span style={{ fontSize: 40 }}>🏠</span>
              <p style={{ marginTop: 10, fontSize: 14 }}>{t.noResults}</p>
            </div>
          ) : (
            filteredProperties.map(p => (
              <div key={p.id} onClick={() => setSelectedProperty(p)} style={{
                background: colors.card, borderRadius: 12, overflow: "hidden",
                border: `1px solid ${colors.border}`, cursor: "pointer",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}>
                {/* Image */}
                <div style={{
                  height: 110, background: `linear-gradient(135deg, ${colors.primary}15, ${colors.secondary}10)`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40,
                  position: "relative",
                }}>
                  {p.images?.[0] || "🏠"}
                  {/* Sold Overlay */}
                  {p.sold && (
                    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}>
                      <div style={{ background: "#10B981", color: "#fff", padding: "4px 12px", borderRadius: 8, fontSize: 11, fontWeight: 800, transform: "rotate(-8deg)" }}>
                        ✅ {t.sold}
                      </div>
                    </div>
                  )}
                  {p.boosted && !p.sold && (
                    <div style={{
                      position: "absolute", top: 6, [isRTL ? "right" : "left"]: 6,
                      background: colors.boost, color: "#fff", padding: "2px 7px",
                      borderRadius: 5, fontSize: 9, fontWeight: 700,
                      display: "flex", alignItems: "center", gap: 3,
                    }}><Icons.Zap /> BOOST</div>
                  )}
                  {/* Governorate badge */}
                  <div style={{
                    position: "absolute", top: 6, [isRTL ? "left" : "right"]: 6,
                    background: "rgba(0,0,0,0.5)", color: "#fff", padding: "2px 7px",
                    borderRadius: 5, fontSize: 9, fontWeight: 500,
                  }}>{getLocName(LOCATIONS[p.governorate], lang)}</div>
                  {/* Property type badge */}
                  <div style={{
                    position: "absolute", bottom: 6, [isRTL ? "right" : "left"]: 6,
                    background: "rgba(255,255,255,0.9)", color: colors.primary, padding: "2px 8px",
                    borderRadius: 5, fontSize: 9, fontWeight: 700,
                  }}>{t[p.type] || p.type}</div>
                  <button onClick={e => { e.stopPropagation(); toggleSave(p.id); }} style={{
                    position: "absolute", bottom: 6, [isRTL ? "left" : "right"]: 6,
                    background: "rgba(255,255,255,0.85)", border: "none", borderRadius: "50%",
                    width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", color: savedProperties.includes(p.id) ? "#ef4444" : colors.textLight,
                  }}><Icons.Heart filled={savedProperties.includes(p.id)} /></button>
                </div>
                {/* Info */}
                <div style={{ padding: "8px 10px 10px" }}>
                  <p style={{ fontSize: 12, fontWeight: 500, color: colors.text, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {getPropertyTitle(p)}
                  </p>
                  {p.agencyName && (
                    <p style={{ fontSize: 9, color: colors.secondary, fontWeight: 600, marginBottom: 3 }}>🏢 {p.agencyName}</p>
                  )}
                  {p.condition && p.type !== "land" && (
                    <span style={{
                      display: "inline-block", fontSize: 9, fontWeight: 700, marginBottom: 4,
                      padding: "2px 8px", borderRadius: 6,
                      background: p.condition === "new" ? `${colors.success}12` : `${colors.secondary}12`,
                      color: p.condition === "new" ? colors.success : colors.secondary,
                    }}>
                      {p.condition === "new" ? `✨ ${t.conditionNew}` : `🏠 ${t.conditionUsed}`}
                    </span>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: colors.textSecondary, marginBottom: 6 }}>
                    {p.bedrooms > 0 && <span style={{ display: "flex", alignItems: "center", gap: 2 }}><Icons.Bed /> {p.bedrooms}</span>}
                    {p.bathrooms > 0 && <span style={{ display: "flex", alignItems: "center", gap: 2 }}><Icons.Bath /> {p.bathrooms}</span>}
                    {p.area > 0 && <span style={{ display: "flex", alignItems: "center", gap: 2 }}><Icons.Maximize /> {p.area}</span>}
                    <span style={{ marginLeft: "auto" }}><Icons.Phone /></span>
                  </div>
                  {p.staffName && (
                    <div style={{ fontSize: 10, color: colors.secondary, fontWeight: 600, marginBottom: 4, display: "flex", alignItems: "center", gap: 3 }}>
                      👤 {p.staffName}
                    </div>
                  )}
                  <div style={{
                    background: p.purpose === "rent" ? `${colors.secondary}` : colors.primary,
                    color: "#fff", padding: "4px 8px", borderRadius: 6,
                    fontSize: 11, fontWeight: 700, textAlign: "center",
                  }}>
                    {getPropertyPrice(p)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  // Search Screen
  const activeFilterCount = [filterPriceMin, filterPriceMax, filterAreaMin, filterAreaMax].filter(Boolean).length
    + (filterBedrooms !== "all" ? 1 : 0) + (filterBathrooms !== "all" ? 1 : 0) + (filterCondition !== "all" ? 1 : 0)
    + (filterType !== "all" ? 1 : 0) + (filterPurpose !== "all" ? 1 : 0);

  const resetAdvancedFilters = () => {
    setFilterPriceMin(""); setFilterPriceMax(""); setFilterAreaMin(""); setFilterAreaMax("");
    setFilterBedrooms("all"); setFilterBathrooms("all"); setFilterCondition("all");
    setFilterType("all"); setFilterPurpose("all"); setFilterGovernorate("all");
    setSearchQuery("");
  };

  const SearchScreen = () => (
    <div style={{ padding: "16px 20px 100px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>{t.search}</h2>
        <button onClick={() => setShowMapView(true)} style={{
          display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 12,
          background: `${colors.primary}10`, color: colors.primary,
          border: `1.5px solid ${colors.primary}30`,
          fontWeight: 700, fontSize: 12, cursor: "pointer",
        }}>
          🗺️ {lang === "ku" ? "نەخشە" : "Map"}
        </button>
      </div>

      {/* Search Bar */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <div style={{
          flex: 1, background: colors.card, borderRadius: 14, padding: "12px 16px",
          display: "flex", alignItems: "center", gap: 10,
          border: `1.5px solid ${colors.border}`,
        }}>
          <span style={{ color: colors.textLight }}><Icons.Search /></span>
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder} autoFocus
            style={{ background: "none", border: "none", outline: "none", flex: 1, fontSize: 15, direction: t.dir, color: colors.text }} />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} style={{ background: "none", border: "none", cursor: "pointer", color: colors.textLight, fontSize: 16 }}>✕</button>
          )}
        </div>
        <button onClick={() => setShowAdvancedSearch(!showAdvancedSearch)} style={{
          background: showAdvancedSearch || activeFilterCount > 0 ? colors.primary : `${colors.primary}08`,
          color: showAdvancedSearch || activeFilterCount > 0 ? "#fff" : colors.primary,
          border: `1.5px solid ${showAdvancedSearch || activeFilterCount > 0 ? colors.primary : colors.border}`,
          borderRadius: 14, width: 48, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", position: "relative", fontSize: 18,
        }}>
          🔧
          {activeFilterCount > 0 && (
            <span style={{ position: "absolute", top: -4, right: -4, width: 18, height: 18, borderRadius: "50%", background: "#EF4444", color: "#fff", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{activeFilterCount}</span>
          )}
        </button>
      </div>

      {/* Advanced Search Panel */}
      {showAdvancedSearch && (
        <div style={{ background: colors.card, borderRadius: 16, padding: 18, marginBottom: 16, border: `1px solid ${colors.border}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>🔧 {t.advancedSearch}</h3>
            <button onClick={resetAdvancedFilters} style={{ background: "none", border: "none", color: "#DC2626", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
              🗑️ {t.resetFilters}
            </button>
          </div>

          {/* Purpose: Sale / Rent */}
          <p style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 6 }}>{t.forSale} / {t.forRent}</p>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {[{ k: "all", l: t.anyCount }, { k: "sale", l: t.forSale }, { k: "rent", l: t.forRent }].map(o => (
              <button key={o.k} onClick={() => setFilterPurpose(o.k)} style={{
                flex: 1, padding: "8px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
                border: filterPurpose === o.k ? `2px solid ${colors.secondary}` : `1px solid ${colors.border}`,
                background: filterPurpose === o.k ? `${colors.secondary}10` : "transparent",
                color: filterPurpose === o.k ? colors.secondary : colors.textSecondary,
              }}>{o.l}</button>
            ))}
          </div>

          {/* Type */}
          <p style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 6 }}>{t.propertyType}</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
            {[{ k: "all", l: t.anyCount }, { k: "apartment", l: t.apartment }, { k: "house", l: t.house }, { k: "villa", l: t.villa }, { k: "land", l: t.land }, { k: "commercial", l: t.commercial }].map(o => (
              <button key={o.k} onClick={() => setFilterType(o.k)} style={{
                padding: "6px 12px", borderRadius: 10, fontSize: 11, fontWeight: 600, cursor: "pointer",
                border: filterType === o.k ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                background: filterType === o.k ? `${colors.primary}10` : "transparent",
                color: filterType === o.k ? colors.primary : colors.textSecondary,
              }}>{o.l}</button>
            ))}
          </div>

          {/* Price Range */}
          <p style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 6 }}>💰 {t.priceRange} (IQD)</p>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input value={filterPriceMin} onChange={e => setFilterPriceMin(e.target.value)} type="number" placeholder={t.priceFrom}
              style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${colors.border}`, fontSize: 13, background: colors.bg, color: colors.text, direction: "ltr" }} />
            <span style={{ alignSelf: "center", color: colors.textLight }}>—</span>
            <input value={filterPriceMax} onChange={e => setFilterPriceMax(e.target.value)} type="number" placeholder={t.priceTo}
              style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${colors.border}`, fontSize: 13, background: colors.bg, color: colors.text, direction: "ltr" }} />
          </div>

          {/* Area Range */}
          <p style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 6 }}>📐 {t.areaRange}</p>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input value={filterAreaMin} onChange={e => setFilterAreaMin(e.target.value)} type="number" placeholder={t.areaFrom}
              style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${colors.border}`, fontSize: 13, background: colors.bg, color: colors.text, direction: "ltr" }} />
            <span style={{ alignSelf: "center", color: colors.textLight }}>—</span>
            <input value={filterAreaMax} onChange={e => setFilterAreaMax(e.target.value)} type="number" placeholder={t.areaTo}
              style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${colors.border}`, fontSize: 13, background: colors.bg, color: colors.text, direction: "ltr" }} />
          </div>

          {/* Bedrooms */}
          <p style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 6 }}>🛏️ {t.bedroomsFilter}</p>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {["all", "1", "2", "3", "4", "5"].map(n => (
              <button key={n} onClick={() => setFilterBedrooms(n)} style={{
                flex: 1, padding: "8px 4px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
                border: filterBedrooms === n ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                background: filterBedrooms === n ? `${colors.primary}10` : "transparent",
                color: filterBedrooms === n ? colors.primary : colors.textSecondary,
              }}>{n === "all" ? t.anyCount : n === "5" ? "5+" : n}</button>
            ))}
          </div>

          {/* Bathrooms */}
          <p style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 6 }}>🚿 {t.bathroomsFilter}</p>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {["all", "1", "2", "3", "4"].map(n => (
              <button key={n} onClick={() => setFilterBathrooms(n)} style={{
                flex: 1, padding: "8px 4px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
                border: filterBathrooms === n ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                background: filterBathrooms === n ? `${colors.primary}10` : "transparent",
                color: filterBathrooms === n ? colors.primary : colors.textSecondary,
              }}>{n === "all" ? t.anyCount : n === "4" ? "4+" : n}</button>
            ))}
          </div>

          {/* Condition */}
          <p style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 6 }}>{t.condition}</p>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {[{ k: "all", l: t.anyCount }, { k: "new", l: `✨ ${t.conditionNew}` }, { k: "used", l: `🏠 ${t.conditionUsed}` }].map(o => (
              <button key={o.k} onClick={() => setFilterCondition(o.k)} style={{
                flex: 1, padding: "8px", borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: "pointer",
                border: filterCondition === o.k ? `2px solid ${colors.success}` : `1px solid ${colors.border}`,
                background: filterCondition === o.k ? `${colors.success}10` : "transparent",
                color: filterCondition === o.k ? colors.success : colors.textSecondary,
              }}>{o.l}</button>
            ))}
          </div>

          <button onClick={() => setShowAdvancedSearch(false)} style={{
            width: "100%", padding: 12, borderRadius: 12, border: "none",
            background: colors.primary, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
          }}>
            ✓ {t.applyFilters} {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
          </button>
        </div>
      )}

      {/* Active Filters Tags */}
      {activeFilterCount > 0 && !showAdvancedSearch && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {filterPurpose !== "all" && <span onClick={() => setFilterPurpose("all")} style={{ background: `${colors.secondary}10`, color: colors.secondary, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{filterPurpose === "sale" ? t.forSale : t.forRent} ✕</span>}
          {filterType !== "all" && <span onClick={() => setFilterType("all")} style={{ background: `${colors.primary}10`, color: colors.primary, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{t[filterType]} ✕</span>}
          {filterPriceMin && <span onClick={() => setFilterPriceMin("")} style={{ background: `${colors.success}10`, color: colors.success, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>💰 {Number(filterPriceMin).toLocaleString()}+ ✕</span>}
          {filterPriceMax && <span onClick={() => setFilterPriceMax("")} style={{ background: `${colors.success}10`, color: colors.success, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>💰 {Number(filterPriceMax).toLocaleString()}- ✕</span>}
          {filterBedrooms !== "all" && <span onClick={() => setFilterBedrooms("all")} style={{ background: `${colors.primary}10`, color: colors.primary, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>🛏️ {filterBedrooms} ✕</span>}
          {filterBathrooms !== "all" && <span onClick={() => setFilterBathrooms("all")} style={{ background: `${colors.primary}10`, color: colors.primary, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>🚿 {filterBathrooms} ✕</span>}
          {filterCondition !== "all" && <span onClick={() => setFilterCondition("all")} style={{ background: `${colors.success}10`, color: colors.success, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>{filterCondition === "new" ? t.conditionNew : t.conditionUsed} ✕</span>}
          <span onClick={resetAdvancedFilters} style={{ background: "#dc262610", color: "#dc2626", padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>🗑️ {t.resetFilters}</span>
        </div>
      )}

      {/* Results */}
      <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 14 }}>
        {filteredProperties.length} {t.results}
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {filteredProperties.map(p => (
          <PropertyCard key={p.id} property={p} />
        ))}
        {filteredProperties.length === 0 && (
          <div style={{ textAlign: "center", padding: 40 }}>
            <span style={{ fontSize: 48 }}>🔍</span>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginTop: 10 }}>{t.noResults}</p>
            <button onClick={resetAdvancedFilters} style={{ marginTop: 12, background: colors.primary, color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              🗑️ {t.resetFilters}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // Profile Screen
  const [showSettings, setShowSettings] = useState(false);
  const [faceIdEnabled, setFaceIdEnabled] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [autoLocation, setAutoLocation] = useState(true);

  const ProfileScreen = () => {
    if (!user) {
      return (
        <div style={{ padding: 24, textAlign: "center", marginTop: 80 }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>👤</div>
          <p style={{ fontSize: 16, color: colors.textSecondary, marginBottom: 20 }}>{t.loginRequired}</p>
          <button onClick={() => setShowAuth(true)} style={btnPrimary}>{t.login}</button>
        </div>
      );
    }

    if (showSettings) {
      return (
        <div style={{ padding: "16px 20px 100px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <button onClick={() => setShowSettings(false)} style={{ background: `${colors.primary}08`, border: "none", borderRadius: 10, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: colors.primary }}>
              <Icons.ArrowLeft />
            </button>
            <h2 style={{ fontSize: 20, fontWeight: 800 }}>⚙️ {t.settings}</h2>
          </div>

          {/* Security */}
          <p style={{ fontSize: 12, fontWeight: 700, color: colors.textSecondary, marginBottom: 8, textTransform: "uppercase" }}>
            🔒 {lang === "ku" ? "ئاسایش" : lang === "ar" ? "الأمان" : "Security"}
          </p>
          <div style={{ background: colors.card, borderRadius: 14, overflow: "hidden", marginBottom: 20, border: `1px solid ${colors.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: `1px solid ${colors.border}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>🔐</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>Face ID</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }}>{lang === "ku" ? "چوونەژوورەوە بە ناسینی دەموچاو" : lang === "ar" ? "تسجيل الدخول بالتعرف على الوجه" : "Login with Face Recognition"}</p>
                </div>
              </div>
              <div onClick={() => setFaceIdEnabled(!faceIdEnabled)} style={{
                width: 48, height: 28, borderRadius: 14, cursor: "pointer",
                background: faceIdEnabled ? colors.success : colors.border,
                position: "relative", transition: "background 0.3s",
              }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%", background: "#fff",
                  position: "absolute", top: 3,
                  [isRTL ? "right" : "left"]: faceIdEnabled ? 23 : 3,
                  transition: "all 0.3s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                }} />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: `1px solid ${colors.border}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>🔑</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "گۆڕینی وشەی نهێنی" : lang === "ar" ? "تغيير كلمة المرور" : "Change Password"}</p>
                </div>
              </div>
              <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>📱</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "دووفاکتەر" : lang === "ar" ? "المصادقة الثنائية" : "Two-Factor Auth"}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }}>{lang === "ku" ? "ئاسایشی زیاتر بۆ ئەکاونتەکەت" : lang === "ar" ? "أمان إضافي لحسابك" : "Extra security for your account"}</p>
                </div>
              </div>
              <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
            </div>
          </div>

          {/* Notifications */}
          <p style={{ fontSize: 12, fontWeight: 700, color: colors.textSecondary, marginBottom: 8, textTransform: "uppercase" }}>
            🔔 {lang === "ku" ? "ئاگاداریەکان" : lang === "ar" ? "الإشعارات" : "Notifications"}
          </p>
          <div style={{ background: colors.card, borderRadius: 14, overflow: "hidden", marginBottom: 20, border: `1px solid ${colors.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: `1px solid ${colors.border}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>🔔</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "ئاگاداری پوش" : lang === "ar" ? "إشعارات الدفع" : "Push Notifications"}</p>
                </div>
              </div>
              <div onClick={() => setNotificationsEnabled(!notificationsEnabled)} style={{
                width: 48, height: 28, borderRadius: 14, cursor: "pointer",
                background: notificationsEnabled ? colors.success : colors.border,
                position: "relative", transition: "background 0.3s",
              }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%", background: "#fff",
                  position: "absolute", top: 3,
                  [isRTL ? "right" : "left"]: notificationsEnabled ? 23 : 3,
                  transition: "all 0.3s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                }} />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>📧</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "ئاگاداری ئیمەیڵ" : lang === "ar" ? "إشعارات البريد" : "Email Notifications"}</p>
                </div>
              </div>
              <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
            </div>
          </div>

          {/* Appearance */}
          <p style={{ fontSize: 12, fontWeight: 700, color: colors.textSecondary, marginBottom: 8, textTransform: "uppercase" }}>
            🎨 {lang === "ku" ? "ڕواڵەت" : lang === "ar" ? "المظهر" : "Appearance"}
          </p>
          <div style={{ background: colors.card, borderRadius: 14, overflow: "hidden", marginBottom: 20, border: `1px solid ${colors.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: `1px solid ${colors.border}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>🌙</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "دۆخی تاریک" : lang === "ar" ? "الوضع الداكن" : "Dark Mode"}</p>
                </div>
              </div>
              <div onClick={() => setDarkMode(!darkMode)} style={{
                width: 48, height: 28, borderRadius: 14, cursor: "pointer",
                background: darkMode ? colors.success : colors.border,
                position: "relative", transition: "background 0.3s",
              }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%", background: "#fff",
                  position: "absolute", top: 3,
                  [isRTL ? "right" : "left"]: darkMode ? 23 : 3,
                  transition: "all 0.3s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                }} />
              </div>
            </div>
            <button onClick={() => setShowLangPicker(true)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", width: "100%", background: "none", border: "none", cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>🌐</span>
                <p style={{ fontWeight: 600, fontSize: 14, color: colors.text }}>{t.language}</p>
              </div>
              <span style={{ fontSize: 13, color: colors.secondary, fontWeight: 600 }}>{lang === "ku" ? "کوردی" : lang === "ar" ? "العربية" : "English"}</span>
            </button>
          </div>

          {/* Location */}
          <p style={{ fontSize: 12, fontWeight: 700, color: colors.textSecondary, marginBottom: 8, textTransform: "uppercase" }}>
            📍 {lang === "ku" ? "شوێن" : lang === "ar" ? "الموقع" : "Location"}
          </p>
          <div style={{ background: colors.card, borderRadius: 14, overflow: "hidden", marginBottom: 20, border: `1px solid ${colors.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>📍</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "شوێنی خۆکارانە" : lang === "ar" ? "الموقع التلقائي" : "Auto Location"}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }}>{lang === "ku" ? "پۆستی نزیکت نیشانبدات" : lang === "ar" ? "عرض الإعلانات القريبة" : "Show nearby listings"}</p>
                </div>
              </div>
              <div onClick={() => setAutoLocation(!autoLocation)} style={{
                width: 48, height: 28, borderRadius: 14, cursor: "pointer",
                background: autoLocation ? colors.success : colors.border,
                position: "relative", transition: "background 0.3s",
              }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%", background: "#fff",
                  position: "absolute", top: 3,
                  [isRTL ? "right" : "left"]: autoLocation ? 23 : 3,
                  transition: "all 0.3s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                }} />
              </div>
            </div>
          </div>

          {/* About — Personal accounts only */}
          {!isBusinessAccount && (<>

          {/* FAQ */}
          <p style={{ fontSize: 12, fontWeight: 700, color: colors.textSecondary, marginBottom: 8, textTransform: "uppercase" }}>
            ❓ {lang === "ku" ? "پرسیارە باوەکان" : lang === "ar" ? "الأسئلة الشائعة" : "FAQ"}
          </p>
          <div style={{ background: colors.card, borderRadius: 14, overflow: "hidden", marginBottom: 20, border: `1px solid ${colors.border}` }}>
            {appSettings.faq.map((item, i, arr) => (
              <details key={i} style={{ borderBottom: i < arr.length - 1 ? `1px solid ${colors.border}` : "none" }}>
                <summary style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", cursor: "pointer", listStyle: "none" }}>
                  <span style={{ width: 24, height: 24, borderRadius: 8, background: `${colors.secondary}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: colors.secondary, flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ flex: 1, fontWeight: 600, fontSize: 13 }}>{item.q[lang] || item.q.ku}</span>
                  <span style={{ color: colors.textLight, fontSize: 12, flexShrink: 0 }}>▼</span>
                </summary>
                <div style={{ padding: "4px 16px 14px 50px", fontSize: 13, color: colors.textSecondary, lineHeight: 1.8 }}>
                  {item.a[lang] || item.a.ku}
                </div>
              </details>
            ))}
          </div>

          <p style={{ fontSize: 12, fontWeight: 700, color: colors.textSecondary, marginBottom: 8, textTransform: "uppercase" }}>
            ℹ️ {lang === "ku" ? "دەربارە" : lang === "ar" ? "حول" : "About"}
          </p>
          <div style={{ background: colors.card, borderRadius: 14, overflow: "hidden", marginBottom: 20, border: `1px solid ${colors.border}` }}>
            {/* Terms */}
            <details style={{ borderBottom: `1px solid ${colors.border}` }}>
              <summary style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", cursor: "pointer", listStyle: "none" }}>
                <span style={{ fontSize: 20 }}>📄</span>
                <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "مەرجەکان" : lang === "ar" ? "الشروط والأحكام" : "Terms & Conditions"}</span>
                <span style={{ color: colors.textLight, fontSize: 12 }}>▼</span>
              </summary>
              <div style={{ padding: "0 16px 16px", fontSize: 13, color: colors.textSecondary, lineHeight: 2 }}>
                {(appSettings.terms[lang] || appSettings.terms.ku).split("\n").map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </details>

            {/* Privacy Policy */}
            <details style={{ borderBottom: `1px solid ${colors.border}` }}>
              <summary style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", cursor: "pointer", listStyle: "none" }}>
                <span style={{ fontSize: 20 }}>🔒</span>
                <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "سیاسەتی تایبەتمەندی" : lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}</span>
                <span style={{ color: colors.textLight, fontSize: 12 }}>▼</span>
              </summary>
              <div style={{ padding: "0 16px 16px", fontSize: 13, color: colors.textSecondary, lineHeight: 2 }}>
                {lang === "ku" ? (
                  <>
                    <p style={{ fontWeight: 700, color: colors.text, marginBottom: 6 }}>تایبەتمەندی:</p>
                    <p>• ئێمە زانیاری کەسیت بەکاردەهێنین تەنها بۆ باشترکردنی خزمەتگوزارییەکان.</p>
                    <p>• ژمارەی تەلەفۆن و ئیمەیڵ تەنها بۆ پەیوەندی بەکاردەهێنرێت.</p>
                    <p>• زانیاریەکانت بە هیچ لایەنی سێیەم نادرێت.</p>
                    <p>• شوێنی GPS تەنها بۆ نیشاندانی پۆستە نزیکەکان بەکاردەهێنرێت.</p>
                    <p>• وێنەکانی ناسنامە تەنها بۆ ڤێریفای بەکاردەهێنرێت.</p>
                    <p>• ئێمە SSL encryption بەکاردەهێنین بۆ پاراستنی داتاکان.</p>
                  </>
                ) : lang === "ar" ? (
                  <>
                    <p style={{ fontWeight: 700, color: colors.text, marginBottom: 6 }}>الخصوصية:</p>
                    <p>• نستخدم معلوماتك الشخصية فقط لتحسين خدماتنا.</p>
                    <p>• رقم الهاتف والبريد الإلكتروني يُستخدمان للتواصل فقط.</p>
                    <p>• لن تتم مشاركة بياناتك مع أي طرف ثالث.</p>
                    <p>• يُستخدم GPS فقط لعرض الإعلانات القريبة.</p>
                    <p>• صور الهوية تُستخدم للتحقق فقط.</p>
                    <p>• نستخدم تشفير SSL لحماية البيانات.</p>
                  </>
                ) : (
                  <>
                    <p style={{ fontWeight: 700, color: colors.text, marginBottom: 6 }}>Privacy:</p>
                    <p>• We use personal info only to improve our services.</p>
                    <p>• Phone and email are used for communication only.</p>
                    <p>• Your data will not be shared with third parties.</p>
                    <p>• GPS location is only used to show nearby listings.</p>
                    <p>• ID photos are used for verification only.</p>
                    <p>• We use SSL encryption to protect your data.</p>
                  </>
                )}
              </div>
            </details>

            {/* Support */}
            <details style={{ borderBottom: `1px solid ${colors.border}` }}>
              <summary style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", cursor: "pointer", listStyle: "none" }}>
                <span style={{ fontSize: 20 }}>💬</span>
                <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "پشتگیری" : lang === "ar" ? "الدعم" : "Support"}</span>
                <span style={{ color: colors.textLight, fontSize: 12 }}>▼</span>
              </summary>
              <div style={{ padding: "0 16px 16px" }}>
                <div style={{ display: "grid", gap: 10 }}>
                  {[
                    { icon: "📞", label: lang === "ku" ? "پەیوەندی تەلەفۆنی" : lang === "ar" ? "اتصل بنا" : "Call Us", value: "+964 750 000 0000" },
                    { icon: "📧", label: lang === "ku" ? "ئیمەیڵ" : lang === "ar" ? "البريد" : "Email", value: "support@aqarat.iq" },
                    { icon: "💬", label: lang === "ku" ? "واتسئاپ" : lang === "ar" ? "واتساب" : "WhatsApp", value: "+964 750 000 0000" },
                    { icon: "📍", label: lang === "ku" ? "ئۆفیس" : lang === "ar" ? "المكتب" : "Office", value: lang === "ku" ? "هەولێر، ١٠٠ مەتری" : lang === "ar" ? "أربيل، ١٠٠ متري" : "Erbil, 100m Street" },
                  ].map((c, i) => (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "12px 14px",
                      background: `${colors.primary}05`, borderRadius: 12, border: `1px solid ${colors.border}`,
                    }}>
                      <span style={{ fontSize: 20 }}>{c.icon}</span>
                      <div>
                        <p style={{ fontSize: 12, color: colors.textSecondary }}>{c.label}</p>
                        <p style={{ fontSize: 13, fontWeight: 600, color: colors.text, direction: "ltr" }}>{c.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 12, background: `${colors.secondary}08`, borderRadius: 12, padding: 14, textAlign: "center" }}>
                  <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 6 }}>
                    {lang === "ku" ? "کاتی کارکردن" : lang === "ar" ? "ساعات العمل" : "Working Hours"}
                  </p>
                  <p style={{ fontSize: 14, fontWeight: 700 }}>
                    {lang === "ku" ? "شەممە - پێنجشەممە | ٩ بەیانی - ٦ ئێوارە" : lang === "ar" ? "السبت - الخميس | ٩ صباحاً - ٦ مساءً" : "Sat - Thu | 9AM - 6PM"}
                  </p>
                </div>
              </div>
            </details>

            {/* Rate Us */}
            <details>
              <summary style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", cursor: "pointer", listStyle: "none" }}>
                <span style={{ fontSize: 20 }}>⭐</span>
                <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{lang === "ku" ? "هەڵسەنگاندنمان بکە" : lang === "ar" ? "قيمنا" : "Rate Us"}</span>
                <span style={{ color: colors.textLight, fontSize: 12 }}>▼</span>
              </summary>
              <div style={{ padding: "0 16px 16px", textAlign: "center" }}>
                <p style={{ fontSize: 40, marginBottom: 8 }}>⭐⭐⭐⭐⭐</p>
                <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                  {lang === "ku" ? "ئایا حەزت لە عقارات هەیە؟" : lang === "ar" ? "هل تحب عقارات؟" : "Do you like AQARAT?"}
                </p>
                <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 14 }}>
                  {lang === "ku" ? "تکایە هەڵسەنگاندنمان بکە لە ستۆرەکاندا" : lang === "ar" ? "يرجى تقييمنا في المتجر" : "Please rate us on the app store"}
                </p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                  <div style={{
                    flex: 1, padding: "12px", borderRadius: 12, cursor: "pointer",
                    background: "#000", color: "#fff", textAlign: "center",
                  }}>
                    <p style={{ fontSize: 18 }}>🍎</p>
                    <p style={{ fontSize: 11, fontWeight: 600, marginTop: 4 }}>App Store</p>
                  </div>
                  <div style={{
                    flex: 1, padding: "12px", borderRadius: 12, cursor: "pointer",
                    background: "#1a7340", color: "#fff", textAlign: "center",
                  }}>
                    <p style={{ fontSize: 18 }}>▶️</p>
                    <p style={{ fontSize: 11, fontWeight: 600, marginTop: 4 }}>Google Play</p>
                  </div>
                </div>
              </div>
            </details>
          </div>

          <p style={{ textAlign: "center", fontSize: 11, color: colors.textLight, marginBottom: 8 }}>AQARAT v2.0.0</p>
          <p style={{ textAlign: "center", fontSize: 10, color: colors.textLight }}>© 2026 AQARAT. {lang === "ku" ? "هەموو مافەکان پارێزراون" : lang === "ar" ? "جميع الحقوق محفوظة" : "All rights reserved"}</p>

          </>)} {/* end personal-only FAQ + About */}
        </div>
      );
    }

    return (
      <div style={{ padding: "16px 20px 100px" }}>
        {/* Profile Card */}
        <div style={{
          background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
          borderRadius: 20, padding: 24, color: "#fff", marginBottom: 20,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
            <div style={{
              width: 60, height: 60, borderRadius: isBusinessAccount ? 14 : "50%", background: "rgba(255,255,255,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 24, fontWeight: 700, overflow: "hidden",
            }}>
              {user.logo && user.logo !== true ? (
                <img src={user.logo} alt="logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : user.name[0]}
            </div>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>{user.name}</h2>
              <p style={{ fontSize: 13, opacity: 0.8 }}>{user.email}</p>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1, background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "12px", textAlign: "center" }}>
              <p style={{ fontSize: 10, opacity: 0.7, marginBottom: 4 }}>
                {isBusinessAccount ? (lang === "ku" ? "بار" : lang === "ar" ? "الحالة" : "Status") : (user.verified ? t.verified : t.notVerified)}
              </p>
              {isBusinessAccount ? (
                <p style={{ fontSize: 11, fontWeight: 700 }}>
                  {user.pendingApproval ? "⏳" : !isBusinessPlanActive && !user.pendingApproval ? "🔴" : "✅"}
                  {" "}
                  {user.pendingApproval
                    ? (lang === "ku" ? "چاوەڕوان" : lang === "ar" ? "قيد المراجعة" : "Pending")
                    : !isBusinessPlanActive
                    ? (lang === "ku" ? "شاردراو" : lang === "ar" ? "مخفي" : "Hidden")
                    : (lang === "ku" ? "ئەپرووڤکراو" : lang === "ar" ? "معتمد" : "Approved")}
                </p>
              ) : (
                <p style={{ fontSize: 18 }}>{user.verified ? "✅" : "⏳"}</p>
              )}
            </div>
            <div style={{ flex: 1, background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "12px", textAlign: "center" }}>
              <p style={{ fontSize: 10, opacity: 0.7, marginBottom: 4 }}>{t.currentPlan}</p>
              {isBusinessAccount ? (
                <>
                  <p style={{ fontSize: 12, fontWeight: 700 }}>
                    {user.plan === "standard" ? t.standard || "ستاندارد" : user.plan === "agencyPro" ? t.agencyPro || "پێشکەوتووی عقارات" : user.plan === "company" ? t.company || "کۆمپانیا" : t.freePlan}
                  </p>
                  <p style={{ fontSize: 9, opacity: 0.6, marginTop: 2 }}>
                    {user.plan === "standard" ? "50,000 IQD" : user.plan === "agencyPro" ? "75,000 IQD" : user.plan === "company" ? "200,000 IQD" : ""} {user.plan !== "free" && user.plan !== "none" ? `/ ${t.monthlyPlan}` : ""}
                  </p>
                </>
              ) : (
                <p style={{ fontSize: 14, fontWeight: 700 }}>{user.plan === "free" ? t.freePlan : user.plan === "pro" ? t.proPlan : t.boostPlan}</p>
              )}
            </div>
            <div style={{ flex: 1, background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "12px", textAlign: "center" }}>
              <p style={{ fontSize: 10, opacity: 0.7, marginBottom: 4 }}>{isBusinessAccount && user.businessType === "company" ? t.projectCount : t.myPostsTab}</p>
              <p style={{ fontSize: 18, fontWeight: 700 }}>{isBusinessAccount && user.businessType === "company" ? (user.projects?.length || 0) : activePosts.length}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {!isBusinessAccount && !user.verified && (
            <button onClick={() => setShowVerifyModal(true)} style={menuItem}>
              <span style={{ color: colors.warning }}>🛡️</span>
              <span style={{ flex: 1 }}>{t.verifyAccount}</span>
              <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
            </button>
          )}
          {isBusinessAccount && user.pendingApproval && (
            <div style={{ ...menuItem, background: `${colors.warning}06`, cursor: "default" }}>
              <span style={{ color: colors.warning }}>⏳</span>
              <span style={{ flex: 1, color: colors.warning, fontWeight: 600 }}>
                {lang === "ku" ? "چاوەڕوانی ئەپرووڤی ئەدمین" : lang === "ar" ? "في انتظار موافقة الإدارة" : "Pending Admin Approval"}
              </span>
            </div>
          )}
          {/* Agency/Business Dashboard */}
          {isBusinessAccount && !user.pendingApproval && (
            <button onClick={() => setShowAgencyDashboard(true)} style={menuItem}>
              <span>📊</span>
              <span style={{ flex: 1 }}>{lang === "ku" ? "داشبۆردی ئامار" : lang === "ar" ? "لوحة الإحصائيات" : "Stats Dashboard"}</span>
              <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
            </button>
          )}
          {/* Branch & Staff Management */}
          {isBusinessAccount && !user.pendingApproval && user?.businessType === "agency" && (<>
            <button onClick={() => setShowAddBranch(true)} style={menuItem}>
              <span>🏢</span>
              <span style={{ flex: 1 }}>{lang === "ku" ? "بەڕێوەبردنی لقەکان" : "Manage Branches"}</span>
              <span style={{ fontSize: 11, color: colors.primary, fontWeight: 600 }}>{myBranches.length}</span>
              <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
            </button>
            <button onClick={() => setShowAddStaff(true)} style={menuItem}>
              <span>👥</span>
              <span style={{ flex: 1 }}>{lang === "ku" ? "بەڕێوەبردنی راوێژکارەکان" : "Manage Advisors"}</span>
              <span style={{ fontSize: 11, color: colors.secondary, fontWeight: 600 }}>{myStaff.length}</span>
              <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
            </button>
          </>)}
          {/* Chat */}
          <button onClick={() => setShowChatList(true)} style={menuItem}>
            <span>💬</span>
            <span style={{ flex: 1 }}>{lang === "ku" ? "نامەکان" : lang === "ar" ? "الرسائل" : "Messages"}</span>
            {chatList.filter(c => c.unread > 0).length > 0 && <span style={{ background: colors.secondary, color: "#fff", padding: "1px 7px", borderRadius: 10, fontSize: 10, fontWeight: 700 }}>{chatList.filter(c => c.unread > 0).length}</span>}
            <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
          </button>
          <button onClick={() => {
            if (proSubscription && !isProActive) { setShowProExpiredModal(true); }
            else { setShowPlans(true); }
          }} style={menuItem}>
            <span>⚡</span>
            <span style={{ flex: 1 }}>{t.plans}</span>
            <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
          </button>
          <button onClick={() => setShowLangPicker(true)} style={menuItem}>
            <span>🌐</span>
            <span style={{ flex: 1 }}>{t.language}</span>
            <span style={{ color: colors.textLight }}>{lang === "ku" ? "کوردی" : lang === "ar" ? "العربية" : "English"}</span>
          </button>
          <button style={menuItem}>
            <span>❤️</span>
            <span style={{ flex: 1 }}>{t.saved} ({savedProperties.length})</span>
            <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
          </button>
          <button onClick={() => setShowSettings(true)} style={menuItem}>
            <span>⚙️</span>
            <span style={{ flex: 1 }}>{t.settings}</span>
            <span style={{ color: colors.textLight }}>{isRTL ? "‹" : "›"}</span>
          </button>
          <button onClick={() => { signOut(auth).catch(()=>{}); setUser(null); setMyPosts([]); setSavedProperties([]); setProSubscription(null); setBusinessSubscription(null); setFreeTrialUsed(false); setActiveTab("home"); try { ["aqarat_user","aqarat_posts","aqarat_saved","aqarat_pro","aqarat_bizsub","aqarat_freetrial"].forEach(k => localStorage.removeItem(k)); } catch {} showToast(t.success); }} style={{
            ...menuItem, color: "#dc2626", marginTop: 8,
          }}>
            <span>🚪</span>
            <span style={{ flex: 1 }}>{t.logout}</span>
          </button>
        </div>
      </div>
    );
  };

  // Shared styles
  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 12, border: `1.5px solid ${colors.border}`,
    fontSize: 14, outline: "none", background: colors.card, marginBottom: 14,
    boxSizing: "border-box", direction: t.dir, color: colors.text,
    transition: "border-color 0.2s",
  };

  const btnPrimary = {
    background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
    color: "#fff", border: "none", padding: "14px 28px", borderRadius: 14,
    fontSize: 15, fontWeight: 700, cursor: "pointer",
    boxShadow: `0 4px 16px ${colors.primary}40`,
  };

  const btnSecondary = {
    background: "transparent", color: colors.textSecondary,
    border: `1.5px solid ${colors.border}`, padding: "12px 24px", borderRadius: 14,
    fontSize: 14, fontWeight: 600, cursor: "pointer",
  };

  const labelStyle = {
    fontSize: 13, color: colors.textSecondary, display: "block", marginBottom: 6, fontWeight: 500,
  };

  const statBox = {
    background: colors.card, borderRadius: 14, padding: 14, textAlign: "center",
    border: `1px solid ${colors.border}`, display: "flex", flexDirection: "column",
    alignItems: "center", gap: 2,
  };

  const menuItem = {
    display: "flex", alignItems: "center", gap: 12, width: "100%",
    padding: "14px 16px", background: colors.card, border: "none",
    borderBottom: `1px solid ${colors.border}`, cursor: "pointer",
    fontSize: 14, fontWeight: 500, color: colors.text, textAlign: isRTL ? "right" : "left",
    direction: t.dir,
  };

  return (
    <div style={phoneFrame}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        @font-face {
          font-family: 'NRT';
          src: url('data:font/truetype;base64,AAEAAAAQAQAABAAARFNJRwAAAAEAAMnoAAAACEdERUYGYgURAADJ8AAAADBHUE9TC8fN5AAAyiAAAAmCR1NVQmvAcsAAANOkAAADIk9TLzLAJXqBAAABiAAAAGBjbWFwjYEZ2gAABzAAAAWwZ2FzcP//AAQAAMngAAAACGdseWZHkz1iAAAPiAAAothoZWFk9AF9DAAAAQwAAAA2aGhlYRHLCYMAAAFEAAAAJGhtdHjbKDgIAAAB6AAABUZrZXJuaHFpxwAAsmAAAAyKbG9jYSbdTiYAAAzgAAACqG1heHABWQCUAAABaAAAACBuYW1l5dYouAAAvuwAAAHscG9zdAANsPkAAMDYAAAJBQABAAAAAQAA40GVPF8PPPUAAggAAAAAALjfg0YAAAAA0eawQP8p/PEK/AeaAAAABgACAAAAAAAAAAEAAAej+/AAAA1B/yn/AQr8AAEAAAAAAAAAAAAAAAAAAAFQAAEAAAFTAJMABQAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAwSXAZAABQAMBZoFMwAAASUFmgUzAAADoABmAhIIAAILBgQDBQQEAgSAACAHkAAgSgAAAAgAAAAAQUxUUwBAACD+/Aej+/AAAAejA+gAAAABAAAAAAQmBboAAAAgAAIGAAEAAAAAAAKAAAACgAAAAhIAmANoAN8EcwBGBHMAMwgAALwFVgBYAjkA1wISAGACEv/sAtEAMQTNAGICOQCqAx0AZgI5AKoCqv/bBHMAVQRzAN8EcwA8BHMAVgRzABoEcwBVBHMATQRzAGEEcwBTBHMAVQI5AKoCOQCqBM0AXgTNAGIEzQBeBHMAbwZmAFYFVv/9BVYAlgXHAGYFxwCeBVYAogTjAKgGOQBtBccApAI5AL8EAAA3BVYAlgRzAJYGqgCYBccAnAY5AGMFVgCeBjkAWAXHAKEFVgBcBOMAMAXHAKEFVgAJB40AGQVWAAkFVgAGBOMAKQISAJMCqv/bAhIAAATNADYEAAAAAcf/0ARMAEoEcwCGBAAAUARzAEYEcwBLAjkAEwRzAEIEcwCHAccAiAHH/6IEAACIAccAgwaqAIcEcwCHBHMARARzAIcEcwBIAqoAhQQAAD8COQAkBHMAgwQAABoFxwAGBAAADwQAACEEAAAoAqwAOQIUALwCrAAvBKwAVwXHAGgEAABQBHMASwI5/+UEcwBEBHMAgwRzAGsEcwAbBHMAUQOjAHIETAABBeUAAwXlAAMIAADhAqoA3gRkAE4EZABNBGQATQRz//0EcwCGBHMAjAQAAAQIAAAAAqoAUwKqAEcBxwCAAccAbARkAE4D+gBoBHP/5AKqAFwCqgBcAjkAuQVWAKICOf/gBccAoQHHAJ4EzQBiBM0AkAVWAFwEAAA/ApEA3QTVALEC1gBwCSAAlwRzAEoCxQCgAsEAqgSYALYAAP8pAQf/rgJ5AHgCKf/7A7QAZgQJAGADRgAeBAkAWgN1AAQDmv+yA5r/9gOaAEoE0QBkApMAWAO6AB4DmgBUA5oAUAOaAM0EaP+uCEwAMgRQ/64HNQAyB2IAMgJz/64CqP+uCDUAMgTf//ME2AAfBFP/rgRZ/64CcQAoAp8AKAcUADIHeAAyA6n/rgQB/64HFAAyBzIAnQPN/64EAf+uBhcAMgXgADIC3QA1Acb/hQHP/4UBxgAoAc8AKAQLAHgEIAB4AcYAFAHPACIGFwAyBeAAMgJz/64CqP+uAcYAjAHPAIwHNQAyB2IAMgJz/64CqP+uA7oAHgPJAB4HNQAyB2IAMgJz/64CqP+uBzUAMgdiADICc/+uAqj/rgTSAB4E2AAfBFn/rgRZ/64E0gAeBNgAHwRT/64EWf+uBNgAHwTYAB8EU/+uBFn/rgOfAD0D0wA9A58APQPTAD0CcQAoAp8AKAJxACgCnwAoCVYAMgmEADIGdv+uBqT/rglWADIJhAAyBnb/rgak/64KkwAyCqoAMgdm/64Hff+uCpMAMgqqADIHZv+uB33/rgYK/64GPP+uBgr/rgYh/64GCv+uBjwAHgYK/64GIf+uBCoAHgQRAB4D0v+uBDX/rgQoAB4EEQAeA9v/rgQ1/64INQAyCEwAMgRQ/64EaP+uBgAAMgYVADIEUP+uBGj/rgcUADIHeAAyA6n/rgQB/64FIgAyBU0AMgI1/64Ccv+uBNoAMgT3ADIEqP+uBHX/rgUiADIFTQAyAnP/rgKo/64DugAeA8kAHgUH/64EJf+uBAsAeAQgAHgGFwAyBeAAMgYXADIF4AAyAnP/rgKo/64E6QAqBRcAMwTpAEYFFwBGBOkARgUXAEYE6QBGBRcARgQLAHgEIAB4AnEAMgKfADIFIgAyBU0AMgI1/64Ccf+uBAsAjAQgAJYGFwAyBeAAMgJz/64CqP+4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HicWFyceEQIXKkczHQUKDQkBbBgzT/5bCx4yT21JbpddKf21KzwmEScrMyUSL089EBUEYRYnHhERHicWFyceEREeJxcWJx4RER4nFhcnHhERHicAAAMAMgAABqkEXwARACUAOQAAKQEiLgI1ETMRFB4CMyERMyU0PgIzMh4CFRQOAiMiLgIlND4CMzIeAhUUDgIjIi4CBqn7J3efYCiuHkt/YgPRrvvfER4nFxYnHhERHicWFyceEQEKER4nFxYnHhERHicWFyceESBIclEBPf8AP0soDAJq3xYnHhERHicWFyceEREeJxcWJx4RER4nFhcnHhERHicAAwAyAAAHrQRfACsAPwBTAAAhIi4CNREzERQeAjMhMj4CNREzERQeAjMyFhUUBiMiLgInDgMjATQ+AjMyHgIVFA4CIyIuAiU0PgIzMh4CFRQOAiMiLgIB0HefYCiuHkt/YgMrJT4rGLAOJ0U2KignKyE/NSkMFD9ITSL8+xEeJxcWJx4RER4nFhcnHhEBChEeJxcWJx4RER4nFhcnHhEgSHJRAT3/AD9LKAwIHjwzAdX+dzNUOiAnKzMlER8qGSUtGQgD8xYnHhERHicWFyceEREeJxcWJx4RER4nFhcnHhERHicAA/+uAAACbATZAAoAHgAyAAAxIiY1NDYzIREzEQE0PgIzMh4CFRQOAiMiLgIlND4CMzIeAhUUDgIjIi4CKignKwE5rv6iER4nFxYnHhERHicWFyceEQEKER4nFxYnHhERHicWFyceEScrMyUCavzsBG0WJx4RER4nFhcnHhERHicXFiceEREeJxYXJx4RER4nAAAAAAP/rgAAAvoE2QAkADgATAAAMSImNTQ2OwEyPgI1ETMRFB4CMzIWFRQGIyIuAicOAyMDND4CMzIeAhUUDgIjIi4CJTQ+AjMyHgIVFA4CIyIuAiooJyuaJT4rGLARKkc2KignKyFCOCsMFD9ITSIqER4nFxYnHhERHicWFyceEQEKER4nFxYnHhERHicWFyceEScrMyUIHjwzAdX+dzNUOiAnKzMlER8qGSUtGQgEbRYnHhERHicWFyceEREeJxcWJx4RER4nFhcnHhERHicAAAAEADIAAAapBVUAEQAlADkATQAAKQEiLgI1ETMRFB4CMyERMyU0PgIzMh4CFRQOAiMiLgIlND4CMzIeAhUUDgIjIi4CAzQ+AjMyHgIVFA4CIyIuAgap+yd3n2Aorh5Lf2ID0a772REeJxcWJx4RER4nFhcnHhEBChEeJxcWJx4RER4nFhcnHhGBER4nFxYnHhERHicWFyceESBIclEBPf8AP0soDAJq3xYnHhERHicWFyceEREeJxcWJx4RER4nFhcnHhERHicBDBYoHhERHigWFiceEREeJwAEADIAAAetBVUAKwA/AFMAZwAAISIuAjURMxEUHgIzITI+AjURMxEUHgIzMhYVFAYjIi4CJw4DIwE0PgIzMh4CFRQOAiMiLgIlND4CMzIeAhUUDgIjIi4CAzQ+AjMyHgIVFA4CIyIuAgHQd59gKK4eS39iAyslPisYsA4nRTYqKCcrIT81KQwUP0hNIvz9ER4nFxYnHhERHicWFyceEQEKER4nFxYnHhERHicWFyceEYERHicXFiceEREeJxYXJx4RIEhyUQE9/wA/SygMCB48MwHV/nczVDogJyszJREfKhklLRkIA/MWJx4RER4nFhcnHhERHicXFiceEREeJxYXJx4RER4nAQwWKB4RER4oFhYnHhERHicABP+uAAACbgXPAAoAHgAyAEYAADEiJjU0NjMhETMRATQ+AjMyHgIVFA4CIyIuAiU0PgIzMh4CFRQOAiMiLgIDND4CMzIeAhUUDgIjIi4CKignKwE5rv6kER4nFxYnHhERHicWFyceEQEKER4nFxYnHhERHicWFyceEYERHicXFiceEREeJxYXJx4RJyszJQJq/OwEbRYnHhERHicWFyceEREeJxcWJx4RER4nFhcnHhERHicBDBYoHhERHigWFiceEREeJwAAAAAE/64AAAL6Bc8AJAA4AEwAYAAAMSImNTQ2OwEyPgI1ETMRFB4CMzIWFRQGIyIuAicOAyMDND4CMzIeAhUUDgIjIi4CJTQ+AjMyHgIVFA4CIyIuAgM0PgIzMh4CFRQOAiMiLgIqKCcrmiU+KxiwESpHNiooJyshQjgrDBQ/SE0iJhEeJxcWJx4RER4nFhcnHhEBChEeJxcWJx4RER4nFhcnHhGBER4nFxYnHhERHicWFyceEScrMyUIHjwzAdX+dzNUOiAnKzMlER8qGSUtGQgEbRYnHhERHicWFyceEREeJxcWJx4RER4nFhcnHhERHicBDBYoHhERHigWFiceEREeJwAAAAIAHv35BGQDMQAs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AHz/NwAXAA//7AAXABH/7AAaAA//agAaABH/agAdAHj/fQAkABD/0QAkADb//AAkADf/jQAkADj/9gAkADn/yQAkADr/0QAkADz/tAAkAFf/8gAkAFj/9gAkAFn/5QAkAFr/9gAkAFz/5QAkAHf/0QAkAHj/0QAkAHn/0QAkAHr/jQAkAHv/0QAkAHz/jQAlAA//7gAlABAACgAlABH/7gAlACYACgAlACoACgAlADIACgAlADQACgAlADf/yQAlAEQACgAlAEgACgAlAEsADAAlAEwACgAlAE0ACgAlAE8ADAAlAFIACgAlAFUACgAlAFgACgAlAFoACgAlAFwAAgAlAHcACgAlAHgACgAmABD/0QAmAHf/0QAmAHj/0QAnAA//0QAnABH/0QAnAC3/7AAnADf/0QAnADr/7gAnADv/9gAnADz/7gAnAD3/7gApAA/+4wApABH+4wApAB3/yQApAB7/yQApACIANwApACT/ogApAC3/xQApADcAHQApAET/ogApAEj/0QApAFL/0QAsABD/4wAsAET/7AAsAEb/5wAsAEf/7AAsAEj/5wAsAEr/7AAsAFD/9gAsAFH/9gAsAFL/5wAsAFP/9gAsAFX/9gAsAFb/7AAsAFn/4QAsAHf/4wAsAHj/4wAtAA//7gAtABH/7gAtACT/9gAuABD/mAAuADL/7gAuAET/0wAuAEj/xwAuAFL/xwAuAFj/1wAuAFn/yQAuAFr/xwAuAFz/yQAuAHf/mAAuAHj/mAAvAAr/jQAvABD/aAAvACT/1wAvACb/7gAvACr/7gAvAC0AXgAvADL/7gAvADT/7gAvADf/XgAvADn/mAAvADr/ogAvADz/aAAvAFn/mAAvAFz/mAAvAGL/7gAvAHf/aAAvAHj/aAAvAHr/aAAvAHz/aAAyAA//4wAyABH/4wAyAC3/+AAyADf/0QAyADv/9gAyADz/7gAyAD3/7gAzAA/+4wAzABH+4wAzACT/0QAzAC3/ugAzADwAEgAzAET/0QAzAEj/0QAzAFL/0QA0AA//4wA0ABH/4wA1ABD/ogA1ADf/yQA1ADz/7gA1AET/7gA1AEj/2wA1AFL/2wA1AFj/9AA1AFz/0QA1AHf/ogA1AHj/ogA1AHr/vAA1AHz/vAA2AA//7gA2ABH/7gA2ACT/8gA2ADb/6QA2AEYABAA2AEgABAA2AFIABAA2AFQABgA2AFn/4wA2AFr/7gA2AFz/4wA3AAwAFAA3AA/+7AA3ABD/cQA3ABH+7AA3AB3/QgA3AB7/QgA3ACIANwA3ACT/jQA3ACb/2QA3ACr/2QA3AC3/xQA3ADL/0QA3ADb/9gA3ADf/nAA3ADz/ugA3AEAAFAA3AET/HQA3AEb/LwA3AEj/LwA3AEr/NwA3AFL/LwA3AFX/QgA3AFb/VgA3AFj/QgA3AFn/QgA3AFr/QgA3AFz/QgA3AF3/XgA3AGAAFAA3AGL/2QA3AHf/cQA3AHj/cQA4AA//7gA4ABH/7gA4ACT/9gA5AA/+7AA5ABD/0QA5ABH+7AA5AB3/tAA5AB7/tAA5ACT/yQA5AET/ogA5AEj/ogA5AFL/ogA5AFj/yQA5AFz/wQA5AHf/0QA5AHj/0QA6AA/+7AA6ABD/0QA6ABH/LwA6AB3/tAA6AB7/tAA6ACT/0QA6AET/tAA6AEj/tAA6AFL/tAA6AFX/2wA6AFj/2wA6AFz/ywA6AHf/0QA6AHj/0QA7ABD/tAA7ACb/9gA7ACr/9gA7ADL/9gA7AET/2wA7AEj/0wA7AFL/0wA7AFj/4wA7AFz/vgA7AGL/9gA7AHf/tAA7AHj/tAA8AA/+7AA8ABD/fQA8ABH+7AA8AB3/QgA8AB7/QgA8ACT/tAA8AC3/xQA8ADL/7gA8AET/fQA8AEf/jQA8AEj/hQA8AEr/hQA8AFD/ogA8AFH/ogA8AFL/hQA8AFP/ogA8AFT/hQA8AFX/ogA8AFb/mAA8AFj/mAA8AFn/ogA8AHf/fQA8AHj/fQA9ABD/yQA9ACb/7gA9ACr/7gA9ADL/7gA9AD3/9gA9AET/0QA9AEj/yQA9AFL/yQA9AFr/2QA9AFz/wQA9AGL/7gA9AHf/0QA9AHj/0QA+ADcAFAA+AE0AMQBEAFn/8gBEAFr/9gBEAFz/8gBFAA//4wBFABH/7gBFAFz//ABGABD/7gBGADf/oABGAEb/+gBGAGP/+gBGAHf/7gBGAHj/7gBIADf/fQBJAAUAVgBJAAoAVgBJAAwAZABJAA0ARABJAA//agBJABD/vABJABH/agBJACIAcwBJAD8AXgBJAEAAZABJAET/5wBJAEb/7ABJAEj/7ABJAEn/8gBJAEr/9gBJAE3/7ABJAFD/9gBJAFH/9gBJAFL/7ABJAFP/9gBJAFT/9gBJAFX/9gBJAFb/6QBJAFj/7ABJAFz/5wBJAGAAZABJAGUAeQBJAHf/vABJAHj/vABJAHoARABJAHwARABKAE0ADABLAFn/7gBLAFr/9gBLAFz/7gBMAEkABABMAEwAAgBMAE8AAgBMAFcABABOABD/ogBOAEj/7gBOAFL/7gBOAHf/ogBOAHj/ogBPAEkAAgBPAEwAAgBPAE8ABgBPAFcABABPAGUACgBPAIL/rABQAFn/7gBQAFr/9gBQAFz/7gBRAFn/7gBRAFr/9gBRAFz/7gBSAA//4wBSABH/7gBSAFn/9ABSAFv/7gBSAFz/9ABTAA//4wBTABH/7gBTAFz//ABVAA/+7ABVABD/5wBVABH+7ABVAET/3QBVAEb/9gBVAEf/9gBVAEj/9gBVAEr/9gBVAFL/9gBVAFT/9gBVAGP/9gBVAHf/7gBVAHj/7gBVAHoAHQBVAHwAHQBXABD/2QBXAFf/8ABXAFn/7ABXAFz/7ABXAHf/2QBXAHj/2QBXAHoAEgBXAHwAEgBZAA//VgBZABD/2QBZABH/VgBZAET/2QBZAEj/8ABZAFL/8ABZAHf/2QBZAHj/2QBZAHwAHwBaAA//vABaABD/7gBaABH/vABaAET/7gBaAHf/7gBaAHj/7gBaAHwAFABbABD/0QBbAEb/7gBbAEf/9gBbAEj/5wBbAEr/9gBbAFL/5wBbAGP/7gBbAHf/0QBbAHj/0QBcAA//TABcABD/2QBcABH/TABcAET/2QBcAEb/8ABcAEf/9gBcAEj/8ABcAEr/9gBcAFL/8ABcAFT/9gBcAGP/8ABcAHf/2QBcAHj/2QBcAHwAHwBdABD/7gBdAEb/9gBdAEf/9gBdAEj/9gBdAEr/9gBdAFL/9gBdAFT/9gBdAGP/9gBdAHf/7gBdAHj/7gBeADcAFABeAE0AMQBiABD/0QBiAHf/0QBiAHj/0QBjABD/7gBjAHf/7gBjAHj/7gBlAE8ACgB3ACT/0QB3ACz/4wB3AC3/ogB3ADb/7gB3ADf/cQB3ADn/0QB3ADr/0QB3ADv/tAB3ADz/fQB3AD3/9gB3AET/7gB3AFn/2QB3AFr/7gB3AFv/0QB3AFz/2QB3AF3/2QB4ACT/0QB4ACz/4wB4AC3/ogB4ADb/7gB4ADf/cQB4ADn/0QB4ADr/0QB4ADv/tAB4ADz/fQB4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dW5pMDZBOQd1bmlGQjhGB3VuaUZCOTAHdW5pRkI5MQd1bmkwNkFGB3VuaUZCOTMHdW5pRkI5NAd1bmlGQjk1B3VuaTA2Q0MHdW5pRkJGRAd1bmlGRTgwB3VuaTA2MjIHdW5pRkU4Mgd1bmkwNjIzB3VuaUZFODQHdW5pMDYyNAd1bmlGRTg2B3VuaTA2MjUHdW5pRkU4OAd1bmkwNjI2B3VuaUZFOEEHdW5pRkU4Qgd1bmlGRThDB3VuaTA2MjcHdW5pRkU4RQd1bmkwNjI4B3VuaUZFOTAHdW5pRkU5MQd1bmlGRTkyB3VuaTA2MjkHdW5pRkU5NAd1bmkwNjJBB3VuaUZFOTYHdW5pRkU5Nwd1bmlGRTk4B3VuaTA2MkIHdW5pRkU5QQd1bmlGRTlCB3VuaUZFOUMHdW5pMDYyQwd1bmlGRTlFB3VuaUZFOUYHdW5pRkVBMAd1bmkwNjJEB3VuaUZFQTIHdW5pRkVBMwd1bmlGRUE0B3VuaTA2MkUHdW5pRkVBNgd1bmlGRUE3B3VuaUZFQTgHdW5pMDYyRgd1bmlGRUFBB3VuaTA2MzAHdW5pRkVBQwd1bmkwNjMxB3VuaUZFQUUHdW5pMDYzMgd1bmlGRUIwB3VuaTA2MzMHdW5pRkVCMgd1bmlGRUIzB3VuaUZFQjQHdW5pMDYzNAd1bmlGRUI2B3VuaUZFQjcHdW5pRkVCOAd1bmkwNjM1B3VuaUZFQkEHdW5pRkVCQgd1bmlGRUJDB3VuaTA2MzYHdW5pRkVCRQd1bmlGRUJGB3VuaUZFQzAHdW5pMDYzNwd1bmlGRUMyB3VuaUZFQzMHdW5pRkVDNAd1bmkwNjM4B3VuaUZFQzYHdW5pRkVDNwd1bmlGRUM4B3VuaTA2MzkHdW5pRkVDQQd1bmlGRUNCB3VuaUZFQ0MHdW5pMDYzQQd1bmlGRUNFB3VuaUZFQ0YHdW5pRkVEMAd1bmkwNjQxB3VuaUZFRDIHdW5pRkVEMwd1bmlGRUQ0B3VuaTA2NDIHdW5pRkVENgd1bmlGRUQ3B3VuaUZFRDgHdW5pMDY0Mwd1bmlGRURBB3VuaUZFREIHdW5pRkVEQwd1bmkwNjQ0B3VuaUZFREUHdW5pRkVERgd1bmlGRUUwB3VuaTA2NDUHdW5pRkVFMgd1bmlGRUUzB3VuaUZFRTQHdW5pMDY0Ngd1bmlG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ADkAXgA6ADcAPABoAEsAKQBMACkATwApAFb/vABXACcAZQCgAHkAtAB6ACkAewC0AAEAT/+sAAIAFAAEAAQAAAAKAAsAAQAPABEAAwAXABcABgAaABoABwAdAB0ACAAkACcACQApACkADQAsAC8ADgAyAD4AEgBEAEYAHwBIAEwAIgBOAFMAJwBVAFUALQBXAFcALgBZAF4ALwBiAGMANQBlAGUANwB3AHwAOACCAIIAPgAAAAEAAAAKADYAdAACYXJhYgAObGF0bgAiAAQAAAAA//8ABQABAAIAAwAEAAAABAAAAAD//wAAAAVmaW5hACBpbml0ACZpc29sACxtZWRpADJybGlnADgAAAABAAQAAAABAAAAAAABAAEAAAABAAIAAAABAAMABQAMABQAHAAkACwAAQABAAEAKAABAAEAAQCqAAEAAQABALAABAABAAEBMgABAAEAAQGcAAIARgAgAKoApwCvALUAuQFNAMgAzgDUANgA3ADgAOQA8AD0APgA/AEAAQQBCAEMARABFAEYARwBIAEkASgBMAFAAUYBUQABACAAqACsAK0AswC3ALsAxgDMANIA1gDaAN4A4gDuAPIA9gD6AP4BAgEGAQoBDgESARYBGgEeASIBJgEuAT4BRAFPAAIACAABASYAAQABASYAAgBGACAAqwClALAAtgC6AU4AyQDPANUA2QDdAOEA5QDxAPUA+QD9AQEBBQEJAQ0BEQEVARkBHQEhASUBKQExAUEBRwFSAAEAIACoAKwArQCzALcAuwDGAMwA0gDWANoA3gDiAO4A8gD2APoA/gECAQYBCgEOARIBFgEaAR4BIgEmAS4BPgFEAU8AAQBmAAQADgAwAFIAXAAEAAoAEAAWABwBMgACAL8BNAACAMEBNgACAMUBOAACAMsABAAKABAAFgAcATMAAgC/ATUAAgDBATcAAgDFATkAAgDLAAEABAFLAAIAywABAAQBTAACAMsAAQAEARwBHQFAAUEAAgB0ADcAvQFIAKkApgCuALIAtAC4ALwAvwDBAMMAxQDHAMsAzQDRANMA1wDbAN8A4wDnAOkA6wDtAO8A8wD3APsA/wEDAQcBCwEPARMBFwEbAR8BIwEnASsBLQEvATMBNQE3ATkBOwE9AT8BQwFFAUwBUAABADcAkwChAKgArACtALEAswC3ALsAvgDAAMIAxADGAMoAzADQANIA1gDaAN4A4gDmAOgA6gDsAO4A8gD2APoA/gECAQYBCgEOARIBFgEaAR4BIgEmASoBLAEuATIBNAE2ATgBOgE8AT4BQgFEAUsBTwAA') format('truetype');
          font-weight: normal;
          font-style: normal;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        [dir="rtl"], [dir="rtl"] * { font-family: 'NRT', sans-serif !important; }
        [dir="ltr"] { font-family: 'DM Sans', sans-serif; }
        input::placeholder, textarea::placeholder { color: #9CA3AF; }
        input:focus, textarea:focus, select:focus { border-color: #C8553D !important; }
        ::-webkit-scrollbar { display: none; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes slideDown { from { transform: translateY(-20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Main Content */}
      {activeTab === "home" && <HomeScreen />}
      {activeTab === "search" && <SearchScreen />}
      {activeTab === "projects" && (
        <div style={{ padding: "16px 20px 100px" }}>
          {/* Search */}
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <div style={{ flex: 1, background: colors.card, borderRadius: 14, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, border: `1.5px solid ${colors.border}` }}>
              <Icons.Search />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 14 }} placeholder={lang === "ku" ? "گەڕان بەدوای پرۆژەیەکدا" : "Search projects"} />
            </div>
            <button style={{ background: `${colors.primary}08`, border: `1px solid ${colors.border}`, borderRadius: 14, width: 48, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative" }}>
              <Icons.Filter />
            </button>
          </div>

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800 }}>
              {lang === "ku" ? "پرۆژەکان" : "Projects"} ({SAMPLE_PROJECTS.filter(p => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.nameKu || "").includes(searchQuery)).length})
            </h2>
            <button onClick={() => setBizSortBy(bizSortBy === "new" ? "price" : "new")} style={{ background: `${colors.primary}08`, border: `1px solid ${colors.border}`, borderRadius: 10, padding: "6px 12px", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
              ↕️
            </button>
          </div>

          {/* Project Cards */}
          <div style={{ display: "grid", gap: 16 }}>
            {SAMPLE_PROJECTS
              .filter(p => !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || (p.nameKu || "").includes(searchQuery))
              .map(proj => (
              <div key={proj.id} onClick={() => { setSelectedProject(proj); setProjTab("info"); setProjImgIdx(0); }} style={{
                background: colors.card, borderRadius: 20, overflow: "hidden",
                border: `1px solid ${colors.border}`, cursor: "pointer",
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              }}>
                {/* Image Area */}
                <div style={{ height: 180, background: `linear-gradient(135deg, ${colors.primary}18, ${colors.secondary}12)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, position: "relative" }}>
                  {proj.image}

                  {/* Status Badge */}
                  <div style={{
                    position: "absolute", top: 12, left: 12,
                    background: proj.status === "completed" ? "#10B981" : proj.status === "under_construction" ? "#DC2626" : "#F59E0B",
                    color: "#fff", padding: "4px 12px", borderRadius: 8, fontSize: 11, fontWeight: 700,
                  }}>
                    {proj.status === "completed" ? (lang === "ku" ? "تەواو بووە" : "Completed") :
                     proj.status === "under_construction" ? (lang === "ku" ? "لە قۆناغی دروستکردندایە" : "Under Construction") :
                     (lang === "ku" ? "پێشفرۆشتن" : "Pre-sale")}
                  </div>

                  {/* Heart */}
                  <button onClick={e => { e.stopPropagation(); toggleSave(proj.id); }} style={{
                    position: "absolute", top: 12, right: 12, width: 36, height: 36, borderRadius: "50%",
                    background: "rgba(255,255,255,0.9)", border: "none", display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", fontSize: 16,
                  }}>
                    {savedItems.includes(proj.id) ? "❤️" : "🤍"}
                  </button>
                </div>

                {/* Info */}
                <div style={{ padding: 16 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 2, textAlign: isRTL ? "right" : "left" }}>
                    {lang === "ku" ? (proj.nameKu || proj.name) : proj.name}
                  </h3>
                  <p style={{ fontSize: 12, color: colors.textSecondary, display: "flex", alignItems: "center", gap: 4, marginBottom: 8 }}>
                    📍 {getLocName(LOCATIONS[proj.governorate], lang)} - {proj.name} ({lang === "ku" ? (proj.nameKu || proj.name) : proj.name})
                  </p>

                  {/* Price */}
                  <p style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>
                    ${proj.priceMin?.toLocaleString()} - ${proj.priceMax?.toLocaleString()}
                  </p>

                  {/* Units info */}
                  {proj.availableUnits > 0 ? (
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `${colors.primary}08`, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, color: colors.primary }}>
                      🏠 {proj.availableUnits} {lang === "ku" ? "یەکەی نیشتەجێبوون" : "available units"}
                    </div>
                  ) : (
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `${colors.success}08`, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, color: colors.success }}>
                      ✅ {lang === "ku" ? "هەموو فرۆشراوە" : "Sold out"}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === "add" && renderAddProperty()}
      {activeTab === "myPosts" && (
        <div style={{ padding: "16px 20px 100px" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>📋 {t.myPostsTab}</h2>

          {/* Company Projects Section */}
          {user && isBusinessAccount && user.businessType === "company" && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                  🏗️ {t.manageProjects}
                </h3>
                <span style={{ fontSize: 12, fontWeight: 600, color: colors.primary }}>
                  {myProjects.length}/5 {t.projectCount}
                </span>
              </div>

              {/* Plan Info Banner */}
              <div style={{
                background: `linear-gradient(135deg, ${colors.primary}10, ${colors.secondary}08)`,
                borderRadius: 14, padding: 14, marginBottom: 12,
                border: `1px solid ${colors.primary}20`, display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: colors.primary }}>
                    {user.plan === "company" ? (lang === "ku" ? "پلانی کۆمپانیا" : lang === "ar" ? "خطة الشركة" : "Company Plan") : t.currentPlan}
                  </p>
                  <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>
                    200,000 IQD / {t.monthlyPlan} · {lang === "ku" ? "بێسنوور" : lang === "ar" ? "غير محدود" : "Unlimited"}
                  </p>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: colors.success, background: `${colors.success}10`, padding: "4px 10px", borderRadius: 8 }}>
                  {lang === "ku" ? "چالاک" : lang === "ar" ? "نشط" : "Active"} ✓
                </span>
              </div>

              {/* Projects List */}
              {myProjects.length === 0 ? (
                <div style={{ textAlign: "center", padding: 30, background: colors.card, borderRadius: 14, border: `1px solid ${colors.border}` }}>
                  <span style={{ fontSize: 36 }}>🏗️</span>
                  <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 8 }}>{t.noProjects}</p>
                </div>
              ) : (
                <div style={{ display: "grid", gap: 10 }}>
                  {myProjects.map(proj => (
                    <div key={proj.id} style={{
                      background: colors.card, borderRadius: 14, padding: 16,
                      border: `1px solid ${colors.border}`,
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: 15 }}>🏗️ {proj.name}</p>
                          <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                            {proj.units} {lang === "ku" ? "یەکە" : lang === "ar" ? "وحدة" : "units"}
                          </p>
                        </div>
                        <span style={{
                          background: proj.status === "active" ? `${colors.success}10` : `${colors.warning}10`,
                          color: proj.status === "active" ? colors.success : colors.warning,
                          padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 700,
                        }}>
                          {proj.status === "active" ? "● " + (lang === "ku" ? "چالاک" : lang === "ar" ? "نشط" : "Active") : "⏳"}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button style={{
                          flex: 1, background: `${colors.primary}08`, color: colors.primary, border: `1px solid ${colors.primary}20`,
                          borderRadius: 8, padding: "6px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer",
                        }}>✏️ {t.editProject}</button>
                        <button onClick={() => setMyProjects(prev => prev.filter(p => p.id !== proj.id))} style={{
                          background: "#dc262608", color: "#dc2626", border: "1px solid #dc262620",
                          borderRadius: 8, padding: "6px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer",
                        }}>🗑️ {t.deleteProject}</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Project Button */}
              {myProjects.length < 5 && (
                <button onClick={() => setMyProjects(prev => [...prev, {
                  id: Date.now(),
                  name: lang === "ku" ? `پرۆژەی نوێ ${prev.length + 1}` : lang === "ar" ? `مشروع جديد ${prev.length + 1}` : `New Project ${prev.length + 1}`,
                  units: 0, status: "active",
                }])} style={{
                  width: "100%", marginTop: 10, padding: "12px", borderRadius: 12,
                  border: `2px dashed ${colors.border}`, background: "transparent",
                  color: colors.primary, fontSize: 13, fontWeight: 600, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                }}>
                  + {lang === "ku" ? "پرۆژەی نوێ زیاد بکە" : lang === "ar" ? "إضافة مشروع جديد" : "Add New Project"}
                </button>
              )}

              <div style={{ height: 1, background: colors.border, margin: "20px 0" }} />
            </div>
          )}
          {!user ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <span style={{ fontSize: 48 }}>🔐</span>
              <p style={{ fontSize: 14, color: colors.textSecondary, margin: "16px 0" }}>{t.loginRequired}</p>
              <button onClick={() => setShowAuth(true)} style={btnPrimary}>{t.login}</button>
            </div>
          ) : myPosts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <span style={{ fontSize: 48 }}>📭</span>
              <p style={{ fontSize: 15, fontWeight: 600, marginTop: 16, color: colors.text }}>{t.noResults}</p>
              <p style={{ fontSize: 13, color: colors.textSecondary, margin: "8px 0 20px" }}>
                {lang === "ku" ? "هیچ پۆستێکت نییە، یەکەم پۆستت دروست بکە!" : lang === "ar" ? "لا يوجد إعلانات، أنشئ أول إعلان!" : "No posts yet, create your first one!"}
              </p>
              <button onClick={() => setActiveTab("add")} style={btnPrimary}>
                + {t.addPost}
              </button>
            </div>
          ) : (
            <div>
              {/* Active Posts */}
              {activePosts.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: colors.success, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                    🟢 {lang === "ku" ? "پۆستە چالاکەکان" : lang === "ar" ? "الإعلانات النشطة" : "Active Posts"} ({activePosts.length})
                  </p>
                  {activePosts.map(post => (
                    <div key={post.id} style={{
                      background: colors.card, borderRadius: 14, padding: 16, marginBottom: 10,
                      border: `1px solid ${colors.border}`,
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: 14 }}>{post.title || t[post.type] || post.type}</p>
                          <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                            📍 {getLocName(LOCATIONS[post.governorate], lang)}
                          </p>
                        </div>
                        <span style={{
                          background: `${colors.success}12`, color: colors.success,
                          padding: "3px 10px", borderRadius: 10, fontSize: 11, fontWeight: 700,
                        }}>
                          {getDaysRemaining(post.expiryDate)} {t.daysRemaining}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 8, fontSize: 12, color: colors.textSecondary, marginBottom: 10 }}>
                        {post.bedrooms > 0 && <span>{post.bedrooms} 🛏️</span>}
                        {post.bathrooms > 0 && <span>{post.bathrooms} 🚿</span>}
                        {post.area > 0 && <span>{post.area} م²</span>}
                        <span style={{ marginRight: "auto", fontWeight: 700, color: colors.secondary }}>
                          {post.priceIQD ? `${post.priceIQD.toLocaleString("en")} IQD` : ""}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {post.boosted && (
                          <span style={{ background: `${colors.boost}15`, color: colors.boost, padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", gap: 3 }}>
                            <Icons.Zap /> BOOST
                          </span>
                        )}
                        <span style={{ background: `${colors.primary}12`, color: colors.primary, padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700 }}>
                          {post.plan === "free" ? t.freePlan : post.plan === "boost" ? t.boostPlan : post.plan === "pro" ? t.proPlan : post.plan}
                        </span>
                        {/* Boost button for free/non-boosted posts */}
                        {!post.boosted && (
                          <button onClick={() => setBoostPostId(post.id)} style={{
                            background: `linear-gradient(135deg, ${colors.boost}, #E8A817)`, color: "#fff",
                            border: "none", borderRadius: 6, padding: "3px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer",
                            display: "flex", alignItems: "center", gap: 3,
                          }}>
                            <Icons.Zap /> {lang === "ku" ? "بووست بکە" : lang === "ar" ? "عزز الإعلان" : "Boost"}
                          </button>
                        )}
                        <button onClick={() => setShowPostStats(post.id)} style={{
                          background: `${colors.primary}10`, color: colors.primary,
                          border: "none", borderRadius: 6, padding: "3px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer",
                        }}>📊</button>
                        <button onClick={() => deleteMyPost(post.id)} style={{
                          marginRight: "auto", background: "#dc262610", color: "#dc2626",
                          border: "none", borderRadius: 6, padding: "3px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer",
                        }}>🗑️</button>
                      </div>

                      {/* Sold / Available Toggle */}
                      {post.sold ? (
                        <div style={{ marginTop: 10 }}>
                          <div style={{ background: `${colors.success}08`, borderRadius: 10, padding: "8px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div>
                              <span style={{ fontSize: 12, fontWeight: 700, color: colors.success }}>✅ {t.soldTag}</span>
                              {isSoldExpired(post) ? (
                                <p style={{ fontSize: 10, color: "#EF4444", marginTop: 2 }}>🔴 {t.soldHidden}</p>
                              ) : (
                                <p style={{ fontSize: 10, color: colors.textSecondary, marginTop: 2 }}>
                                  👁️ {lang === "ku" ? `${getDaysRemaining(new Date(new Date(post.soldAt).getTime() + 2*24*60*60*1000).toISOString())} ڕۆژ دەمێنێت` : `${getDaysRemaining(new Date(new Date(post.soldAt).getTime() + 2*24*60*60*1000).toISOString())} days left visible`}
                                </p>
                              )}
                            </div>
                            <button onClick={() => setMyPosts(prev => prev.map(p => p.id === post.id ? { ...p, sold: false, soldAt: null } : p))} style={{
                              background: `${colors.primary}10`, color: colors.primary, border: "none",
                              borderRadius: 8, padding: "4px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer",
                            }}>↩️ {t.stillAvailable}</button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                          <button onClick={() => setMyPosts(prev => prev.map(p => p.id === post.id ? { ...p, sold: true, soldAt: new Date().toISOString() } : p))} style={{
                            flex: 1, background: `${colors.success}08`, color: colors.success,
                            border: `1.5px solid ${colors.success}30`, borderRadius: 10,
                            padding: "8px", fontSize: 12, fontWeight: 700, cursor: "pointer",
                          }}>✅ {t.sold}</button>
                          <button disabled style={{
                            flex: 1, background: `${colors.primary}06`, color: colors.primary,
                            border: `1.5px solid ${colors.primary}20`, borderRadius: 10,
                            padding: "8px", fontSize: 12, fontWeight: 600, cursor: "default", opacity: 0.5,
                          }}>📢 {t.stillAvailable}</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Expired Posts */}
              {expiredPosts.length > 0 && (
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: colors.textLight, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                    ⏰ {lang === "ku" ? "بەسەرچووەکان" : lang === "ar" ? "المنتهية" : "Expired"} ({expiredPosts.length})
                  </p>
                  {expiredPosts.map(post => (
                    <div key={post.id} style={{
                      background: colors.card, borderRadius: 14, padding: 16, marginBottom: 10,
                      border: `1px solid ${colors.border}`, opacity: 0.6,
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <p style={{ fontWeight: 600, fontSize: 14 }}>{post.title || t[post.type] || post.type}</p>
                        <span style={{ background: "#dc262612", color: "#dc2626", padding: "3px 10px", borderRadius: 10, fontSize: 11, fontWeight: 700 }}>
                          {t.expired}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      {activeTab === "profile" && <ProfileScreen />}

      {/* Bottom Navigation */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 430, background: colors.card,
        borderTop: `1px solid ${colors.border}`,
        display: "flex", justifyContent: "space-around", padding: "8px 0 20px",
        zIndex: 500, direction: t.dir,
      }}>
        {[
          { key: "home", icon: <Icons.Home />, label: t.home },
          { key: "search", icon: <Icons.Search />, label: t.search },
          { key: "add", icon: <Icons.Plus />, label: t.addPost, special: true },
          { key: "myPosts", icon: <Icons.ClipboardList />, label: t.myPostsTab },
          { key: "profile", icon: <Icons.User />, label: t.profile },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            background: "none", border: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            color: tab.special ? "#fff" : activeTab === tab.key ? colors.primary : colors.textLight,
            fontSize: 11, fontWeight: activeTab === tab.key ? 600 : 400,
            position: "relative",
          }}>
            {tab.special ? (
              <div style={{
                background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
                borderRadius: 16, width: 48, height: 48, display: "flex",
                alignItems: "center", justifyContent: "center",
                boxShadow: `0 4px 16px ${colors.primary}40`,
                marginTop: -24,
              }}>
                {tab.icon}
              </div>
            ) : (
              <div style={{ padding: 4 }}>{tab.icon}</div>
            )}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Modals */}
      {showAuth && <AuthModal key="auth-modal-stable"
        colors={colors} t={t} lang={lang} isRTL={isRTL}
        btnPrimary={btnPrimary} inputStyle={inputStyle} Icons={Icons}
        showToast={showToast} setUser={setUser} setShowAuth={setShowAuth}
        registeredAccounts={registeredAccounts} setRegisteredAccounts={setRegisteredAccounts}
        IRAQ_GOVERNORATES={IRAQ_GOVERNORATES}
      />}
      {showVerifyModal && <VerifyModal />}
      {showPlans && <PlansModal />}
      {/* Payment Method Modal */}
      {paymentModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 1100,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }}>
          <div style={{
            background: colors.bg, width: "100%", maxWidth: 400, borderRadius: 24,
            padding: 24, animation: "slideUp 0.3s ease", maxHeight: "90vh", overflowY: "auto",
          }}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontSize: 19, fontWeight: 800 }}>💳 {t.paymentMethod}</h2>
              <button onClick={() => setPaymentModal(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20 }}>✕</button>
            </div>

            {/* Order Summary */}
            <div style={{
              background: colors.card, borderRadius: 14, padding: 16, marginBottom: 20,
              border: `1px solid ${colors.border}`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: colors.textSecondary }}>{t.planName}</span>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{paymentModal.planName}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, color: colors.textSecondary }}>{t.planAmount}</span>
                <span style={{ fontSize: 18, fontWeight: 800, color: colors.secondary }}>{paymentModal.amount} {t.IQD}</span>
              </div>
            </div>

            {/* Payment Methods */}
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>{t.selectPaymentMethod}</p>
            <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
              {[
                { key: "fastpay", label: t.fastPay, icon: "⚡", color: "#FF6B00", desc: "FastPay Wallet" },
                { key: "zaincash", label: t.zainCash, icon: "📱", color: "#6C3FB5", desc: "Zain Cash Mobile" },
                { key: "qicard", label: t.qiCard, icon: "💳", color: "#0066CC", desc: "Qi Card / Visa / MasterCard" },
                { key: "cash", label: t.cashOnDelivery, icon: "🏢", color: "#10B981", desc: t.cashOnDeliveryDesc },
              ].map(m => (
                <div key={m.key} onClick={() => setPaymentMethod(m.key)} style={{
                  display: "flex", alignItems: "center", gap: 14, padding: "14px 16px",
                  borderRadius: 14, cursor: "pointer", transition: "all 0.2s",
                  border: paymentMethod === m.key ? `2.5px solid ${m.color}` : `1.5px solid ${colors.border}`,
                  background: paymentMethod === m.key ? `${m.color}08` : colors.card,
                }}>
                  <div style={{
                    width: 46, height: 46, borderRadius: 12,
                    background: `${m.color}12`, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 22,
                  }}>{m.icon}</div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 700, fontSize: 14, color: colors.text }}>{m.label}</p>
                    <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>{m.desc}</p>
                  </div>
                  <div style={{
                    width: 22, height: 22, borderRadius: "50%",
                    border: paymentMethod === m.key ? `6px solid ${m.color}` : `2px solid ${colors.border}`,
                    transition: "all 0.2s",
                  }} />
                </div>
              ))}
            </div>

            {/* Warning + Upload Receipt */}
            {paymentMethod && paymentMethod !== "cash" && (
              <div style={{ marginBottom: 18 }}>
                {/* Warning */}
                <div style={{
                  background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: 12,
                  padding: "12px 14px", marginBottom: 14, display: "flex", alignItems: "flex-start", gap: 10,
                }}>
                  <span style={{ fontSize: 20, flexShrink: 0 }}>⚠️</span>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#92400E", lineHeight: 1.6 }}>
                    {t.uploadReceiptWarning}
                  </p>
                </div>

                {/* Upload Area */}
                <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>📸 {t.uploadReceipt}</p>
                <label style={{
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  padding: paymentReceipt ? "12px" : "24px 16px",
                  borderRadius: 14, cursor: "pointer", transition: "all 0.2s",
                  border: paymentReceipt ? `2px solid ${colors.success}` : `2px dashed ${colors.border}`,
                  background: paymentReceipt ? `${colors.success}06` : colors.card,
                }}>
                  <input type="file" accept="image/*" style={{ display: "none" }}
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => setPaymentReceipt(ev.target.result);
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  {paymentReceipt ? (
                    <div style={{ textAlign: "center" }}>
                      <img src={paymentReceipt} alt="receipt" style={{ maxWidth: "100%", maxHeight: 160, borderRadius: 10, marginBottom: 8 }} />
                      <p style={{ fontSize: 12, color: colors.success, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                        ✅ {t.receiptUploaded}
                      </p>
                      <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{t.chooseFile}</p>
                    </div>
                  ) : (
                    <>
                      <span style={{ fontSize: 32, marginBottom: 6 }}>📤</span>
                      <p style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>{t.chooseFile}</p>
                      <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>PNG, JPG</p>
                    </>
                  )}
                </label>
              </div>
            )}

            {/* Confirm Button */}
            <button
              disabled={!paymentMethod || (paymentMethod !== "cash" && !paymentReceipt)}
              onClick={() => {
                if (paymentModal.type === "pro") activateProPlan();
                showToast(t.paymentSuccess);
                setPaymentModal(null);
                setShowPlans(false);
                setPaymentMethod("");
                setPaymentReceipt(null);
              }}
              style={{
                width: "100%", padding: "14px", borderRadius: 14, border: "none",
                background: (paymentMethod && (paymentMethod === "cash" || paymentReceipt)) ? `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})` : colors.border,
                color: (paymentMethod && (paymentMethod === "cash" || paymentReceipt)) ? "#fff" : colors.textLight,
                fontSize: 15, fontWeight: 700, cursor: (paymentMethod && (paymentMethod === "cash" || paymentReceipt)) ? "pointer" : "default",
                transition: "all 0.2s",
              }}
            >
              {!paymentMethod ? t.selectPaymentMethod : (paymentMethod !== "cash" && !paymentReceipt) ? `📸 ${t.receiptRequired}` : `✓ ${t.confirmPayment}`}
            </button>
          </div>
        </div>
      )}
      {showLangPicker && <LangPicker />}
      {showBoostModal && <BoostModal />}

      {/* Boost Existing Post Modal */}
      {boostPostId && (
        <div onClick={() => { setBoostPostId(null); setBoostDurationPick(""); }} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1100,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: colors.bg, width: "100%", maxWidth: 380, borderRadius: 20, padding: 24, direction: t.dir,
          }}>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <span style={{ fontSize: 40 }}>⚡</span>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginTop: 8, color: colors.boost }}>
                {lang === "ku" ? "بووستکردنی پۆست" : lang === "ar" ? "تعزيز الإعلان" : "Boost Post"}
              </h3>
              <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>
                {lang === "ku" ? "پۆستەکەت دەچێتە سەرەوەی لیست" : lang === "ar" ? "إعلانك سيظهر في أعلى القائمة" : "Your post will appear at the top"}
              </p>
            </div>

            <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
              {[
                { key: "3days", label: t.boost3Days, price: "2,000" },
                { key: "15days", label: t.boost15Days, price: "20,000" },
                { key: "1month", label: t.boost1Month, price: "50,000" },
              ].map(opt => (
                <div key={opt.key} onClick={() => setBoostDurationPick(opt.key)} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "14px 16px", borderRadius: 12, cursor: "pointer",
                  border: boostDurationPick === opt.key ? `2px solid ${colors.boost}` : `1.5px solid ${colors.border}`,
                  background: boostDurationPick === opt.key ? `${colors.boost}08` : colors.card,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 18, height: 18, borderRadius: "50%",
                      border: boostDurationPick === opt.key ? `5px solid ${colors.boost}` : `2px solid ${colors.border}`,
                    }} />
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{opt.label}</span>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 14, color: boostDurationPick === opt.key ? colors.boost : colors.text }}>
                    {opt.price} {t.IQD}
                  </span>
                </div>
              ))}
            </div>

            <button disabled={!boostDurationPick} onClick={() => {
              setMyPosts(prev => prev.map(p => p.id === boostPostId ? { ...p, boosted: true, plan: "boost", boostDuration: boostDurationPick } : p));
              setPaymentModal({
                planName: `${t.boostPlan} — ${boostDurationPick === "3days" ? t.boost3Days : boostDurationPick === "15days" ? t.boost15Days : t.boost1Month}`,
                amount: boostDurationPick === "3days" ? "2,000" : boostDurationPick === "7days" ? "5,000" : "10,000",
                type: "boost",
              });
              setPaymentMethod("");
              setBoostPostId(null);
              setBoostDurationPick("");
            }} style={{
              width: "100%", padding: 14, borderRadius: 14, border: "none",
              background: boostDurationPick ? `linear-gradient(135deg, ${colors.boost}, #E8A817)` : colors.border,
              color: boostDurationPick ? "#fff" : colors.textLight,
              fontSize: 15, fontWeight: 700, cursor: boostDurationPick ? "pointer" : "default",
            }}>
              ⚡ {lang === "ku" ? "بووست بکە" : lang === "ar" ? "عزز الآن" : "Boost Now"}
            </button>
          </div>
        </div>
      )}
      {renewPostId && <RenewModal />}
      {showProExpiredModal && <ProExpiredModal />}

      {/* ========== ALL COMPANIES PAGE ========== */}
      {showAllCompanies && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 900, maxWidth: 430, margin: "0 auto", overflowY: "auto", direction: t.dir }}>
          {/* Header */}
          <div style={{ position: "sticky", top: 0, background: colors.card, borderBottom: `1px solid ${colors.border}`, zIndex: 10 }}>
            <div style={{ padding: "14px 20px", display: "flex", alignItems: "center", gap: 12 }}>
              <button onClick={() => setShowAllCompanies(false)} style={{ background: `${colors.primary}10`, border: "none", borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: colors.primary, flexShrink: 0 }}>
                <Icons.ArrowLeft />
              </button>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 800 }}>🏗️ {t.companies}</h2>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>
                  {SAMPLE_BUSINESSES.filter(b => b.type === "company" && b.planActive && (filterGovernorate === "all" || b.governorate === filterGovernorate)).length} {lang === "ku" ? "کۆمپانیا" : lang === "ar" ? "شركة" : "companies"}
                </p>
              </div>
            </div>
            {/* Governorate Filter */}
            <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "0 16px 12px", scrollbarWidth: "none" }}>
              <button onClick={() => { setFilterGovernorate("all"); setFilterCity("all"); setFilterNeighborhood("all"); }} style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, border: filterGovernorate === "all" ? `1.5px solid ${colors.primary}` : `1px solid ${colors.border}`, background: filterGovernorate === "all" ? colors.primary : colors.card, color: filterGovernorate === "all" ? "#fff" : colors.textSecondary, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}>
                {t.allGovernorates}
              </button>
              {Object.entries(LOCATIONS).map(([key, val]) => (
                <button key={key} onClick={() => { setFilterGovernorate(key === filterGovernorate ? "all" : key); setFilterCity("all"); setFilterNeighborhood("all"); }} style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, border: filterGovernorate === key ? `1.5px solid ${colors.primary}` : `1px solid ${colors.border}`, background: filterGovernorate === key ? `${colors.primary}12` : colors.card, color: filterGovernorate === key ? colors.primary : colors.textSecondary, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {getLocName(val, lang)}
                </button>
              ))}
            </div>
          </div>
          {/* List */}
          <div style={{ padding: "16px 20px 100px" }}>
            {SAMPLE_BUSINESSES.filter(b => b.type === "company" && b.planActive && (filterGovernorate === "all" || b.governorate === filterGovernorate))
              .sort((a, b) => (b.totalViews || 0) - (a.totalViews || 0))
              .map((biz, idx) => (
              <div key={biz.id} onClick={() => { setSelectedBusiness(biz); setBizProfileTab(biz.type === "company" ? "projects" : "posts"); setSelectedProject(null); setBizPostFilter("all"); setShowAllCompanies(false); }} style={{
                background: colors.card, borderRadius: 16, padding: 16, marginBottom: 12,
                border: idx === 0 ? `2px solid ${colors.primary}40` : `1px solid ${colors.border}`,
                cursor: "pointer", display: "flex", gap: 14, alignItems: "center",
                boxShadow: idx === 0 ? `0 4px 20px ${colors.primary}15` : "none",
                position: "relative",
              }}>
                {idx === 0 && (
                  <div style={{ position: "absolute", top: -8, [isRTL ? "left" : "right"]: 12, background: colors.primary, color: "#fff", padding: "2px 10px", borderRadius: 8, fontSize: 10, fontWeight: 800 }}>
                    🏆 #1
                  </div>
                )}
                <div style={{ width: 56, height: 56, borderRadius: 14, background: `${colors.primary}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0, border: `1.5px solid ${colors.primary}20` }}>
                  {biz.logo}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 800, fontSize: 15 }}>{biz.name[lang] || biz.name.en}</p>
                  <p style={{ fontSize: 11, color: colors.primary, fontWeight: 600, marginBottom: 4 }}>{t.companyAccount}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 6 }}>📍 {biz.address[lang] || biz.address.en}</p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 10, fontWeight: 700, background: `${colors.primary}10`, color: colors.primary, padding: "3px 8px", borderRadius: 6 }}>{biz.projects || 0} {lang === "ku" ? "پرۆژە" : "projects"}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, background: `${colors.secondary}10`, color: colors.secondary, padding: "3px 8px", borderRadius: 6 }}>👁️ {(biz.totalViews || 0).toLocaleString()}</span>
                  </div>
                </div>
                <div style={{ color: colors.textLight, fontSize: 16 }}>{isRTL ? "←" : "→"}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========== ALL AGENCIES PAGE ========== */}
      {showAllAgencies && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 900, maxWidth: 430, margin: "0 auto", overflowY: "auto", direction: t.dir }}>
          {/* Header */}
          <div style={{ position: "sticky", top: 0, background: colors.card, borderBottom: `1px solid ${colors.border}`, zIndex: 10 }}>
            <div style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 10 }}>
              <button onClick={() => { setShowAllAgencies(false); setAgencySearch(""); }} style={{ background: `${colors.secondary}10`, border: "none", borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: colors.secondary, flexShrink: 0 }}>
                <Icons.ArrowLeft />
              </button>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 800 }}>🏠 {t.agencies}</h2>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>
                  {SAMPLE_BUSINESSES.filter(b => b.type === "agency" && b.planActive && (filterGovernorate === "all" || b.governorate === filterGovernorate)).length} {lang === "ku" ? "عقارات" : lang === "ar" ? "وكالة" : "agencies"}
                </p>
              </div>
            </div>

            {/* Search Bar */}
            <div style={{ padding: "0 16px 10px" }}>
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <span style={{ position: "absolute", [isRTL ? "right" : "left"]: 12, fontSize: 15, pointerEvents: "none", color: colors.textSecondary }}>🔍</span>
                <input
                  value={agencySearch}
                  onChange={e => setAgencySearch(e.target.value)}
                  placeholder={lang === "ku" ? "گەڕان بۆ عقارات..." : lang === "ar" ? "ابحث عن وكالة..." : "Search agencies..."}
                  style={{
                    width: "100%", padding: `10px ${isRTL ? "12px" : "36px"} 10px ${isRTL ? "36px" : "12px"}`,
                    borderRadius: 12, border: `1.5px solid ${agencySearch ? colors.secondary : colors.border}`,
                    background: colors.bg, color: colors.text, fontSize: 13, outline: "none",
                    fontFamily: "inherit", boxSizing: "border-box", transition: "border 0.2s",
                  }}
                />
                {agencySearch && (
                  <button onClick={() => setAgencySearch("")} style={{ position: "absolute", [isRTL ? "left" : "right"]: 10, background: colors.border, border: "none", borderRadius: "50%", width: 20, height: 20, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: colors.textSecondary }}>✕</button>
                )}
              </div>
            </div>

            {/* Governorate Filter */}
            <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "0 16px 12px", scrollbarWidth: "none" }}>
              <button onClick={() => { setFilterGovernorate("all"); setFilterCity("all"); setFilterNeighborhood("all"); }} style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, border: filterGovernorate === "all" ? `1.5px solid ${colors.secondary}` : `1px solid ${colors.border}`, background: filterGovernorate === "all" ? colors.secondary : colors.card, color: filterGovernorate === "all" ? "#fff" : colors.textSecondary, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}>
                {t.allGovernorates}
              </button>
              {Object.entries(LOCATIONS).map(([key, val]) => (
                <button key={key} onClick={() => { setFilterGovernorate(key === filterGovernorate ? "all" : key); setFilterCity("all"); setFilterNeighborhood("all"); }} style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, border: filterGovernorate === key ? `1.5px solid ${colors.secondary}` : `1px solid ${colors.border}`, background: filterGovernorate === key ? `${colors.secondary}12` : colors.card, color: filterGovernorate === key ? colors.secondary : colors.textSecondary, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {getLocName(val, lang)}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div style={{ padding: "16px 16px 100px" }}>
            {(() => {
              const filtered = SAMPLE_BUSINESSES
                .filter(b => b.type === "agency" && b.planActive
                  && (filterGovernorate === "all" || b.governorate === filterGovernorate)
                  && (!agencySearch || (b.name[lang] || b.name.en || "").toLowerCase().includes(agencySearch.toLowerCase())
                      || (b.address?.[lang] || b.address?.en || "").toLowerCase().includes(agencySearch.toLowerCase()))
                )
                .sort((a, b) => (b.totalViews || 0) - (a.totalViews || 0));

              if (filtered.length === 0) return (
                <div style={{ textAlign: "center", padding: "50px 20px", color: colors.textSecondary }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
                  <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
                    {lang === "ku" ? "هیچ عقاراتێک نەدۆزرایەوە" : lang === "ar" ? "لا توجد وكالات" : "No agencies found"}
                  </p>
                  <p style={{ fontSize: 13 }}>"{agencySearch}"</p>
                  <button onClick={() => setAgencySearch("")} style={{ marginTop: 14, padding: "8px 20px", borderRadius: 20, background: colors.secondary, color: "#fff", border: "none", fontWeight: 700, cursor: "pointer", fontSize: 12 }}>
                    {lang === "ku" ? "سڕینەوەی گەڕان" : "Clear search"}
                  </button>
                </div>
              );

              return filtered.map((biz, idx) => (
                <div key={biz.id} onClick={() => { setSelectedBusiness(biz); setBizProfileTab(biz.type === "company" ? "projects" : "posts"); setSelectedProject(null); setBizPostFilter("all"); setShowAllAgencies(false); }} style={{
                  background: colors.card, borderRadius: 16, padding: 16, marginBottom: 12,
                  border: idx === 0 && !agencySearch ? `2px solid ${colors.secondary}40` : `1px solid ${colors.border}`,
                  cursor: "pointer", display: "flex", gap: 14, alignItems: "center",
                  boxShadow: idx === 0 && !agencySearch ? `0 4px 20px ${colors.secondary}15` : "none",
                  position: "relative",
                }}>
                  {idx === 0 && !agencySearch && (
                    <div style={{ position: "absolute", top: -8, [isRTL ? "left" : "right"]: 12, background: colors.secondary, color: "#fff", padding: "2px 10px", borderRadius: 8, fontSize: 10, fontWeight: 800 }}>
                      🏆 #1
                    </div>
                  )}
                  <div style={{ width: 56, height: 56, borderRadius: 14, background: `${colors.secondary}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0, border: `1.5px solid ${colors.secondary}20` }}>
                    {biz.logo}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 800, fontSize: 15 }}>{biz.name[lang] || biz.name.en}</p>
                    <p style={{ fontSize: 11, color: colors.secondary, fontWeight: 600, marginBottom: 4 }}>{t.agencyAccount}</p>
                    <p style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 6 }}>📍 {biz.address[lang] || biz.address.en}</p>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 10, fontWeight: 700, background: `${colors.secondary}10`, color: colors.secondary, padding: "3px 8px", borderRadius: 6 }}>{biz.posts || 0} {t.postsCount}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, background: `${colors.primary}10`, color: colors.primary, padding: "3px 8px", borderRadius: 6 }}>👁️ {(biz.totalViews || 0).toLocaleString()}</span>
                      {biz.rating && <span style={{ fontSize: 10, fontWeight: 700, background: "#f59e0b10", color: "#f59e0b", padding: "3px 8px", borderRadius: 6 }}>⭐ {biz.rating}</span>}
                    </div>
                  </div>
                  <div style={{ color: colors.textLight, fontSize: 16 }}>{isRTL ? "←" : "→"}</div>
                </div>
              ));
            })()}
          </div>
        </div>
      )}

      {/* ========== ALL PROJECTS PAGE ========== */}
      {showAllProjects && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 900, maxWidth: 430, margin: "0 auto", overflowY: "auto", direction: t.dir }}>
          {/* Header */}
          <div style={{ position: "sticky", top: 0, background: colors.card, borderBottom: `1px solid ${colors.border}`, zIndex: 10 }}>
            <div style={{ padding: "14px 20px", display: "flex", alignItems: "center", gap: 12 }}>
              <button onClick={() => setShowAllProjects(false)} style={{ background: `${colors.primary}10`, border: "none", borderRadius: 12, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: colors.primary, flexShrink: 0 }}>
                <Icons.ArrowLeft />
              </button>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 800 }}>🏗️ {lang === "ku" ? "هەموو پرۆژەکان" : lang === "ar" ? "جميع المشاريع" : "All Projects"}</h2>
                <p style={{ fontSize: 11, color: colors.textSecondary }}>
                  {SAMPLE_PROJECTS.filter(p => filterGovernorate === "all" || p.governorate === filterGovernorate).length} {lang === "ku" ? "پرۆژە" : lang === "ar" ? "مشروع" : "projects"}
                </p>
              </div>
            </div>
            {/* Governorate Filter */}
            <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "0 16px 12px", scrollbarWidth: "none" }}>
              <button onClick={() => { setFilterGovernorate("all"); setFilterCity("all"); setFilterNeighborhood("all"); }} style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, border: filterGovernorate === "all" ? `1.5px solid ${colors.primary}` : `1px solid ${colors.border}`, background: filterGovernorate === "all" ? colors.primary : colors.card, color: filterGovernorate === "all" ? "#fff" : colors.textSecondary, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}>
                {t.allGovernorates}
              </button>
              {Object.entries(LOCATIONS).map(([key, val]) => (
                <button key={key} onClick={() => { setFilterGovernorate(key === filterGovernorate ? "all" : key); setFilterCity("all"); setFilterNeighborhood("all"); }} style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, border: filterGovernorate === key ? `1.5px solid ${colors.primary}` : `1px solid ${colors.border}`, background: filterGovernorate === key ? `${colors.primary}12` : colors.card, color: filterGovernorate === key ? colors.primary : colors.textSecondary, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}>
                  {getLocName(val, lang)}
                </button>
              ))}
            </div>
          </div>
          {/* List */}
          <div style={{ padding: "16px 20px 100px" }}>
            {SAMPLE_PROJECTS.filter(p => filterGovernorate === "all" || p.governorate === filterGovernorate).map(proj => (
              <div key={proj.id} onClick={() => { setSelectedProject(proj); setShowAllProjects(false); setProjTab("info"); setProjImgIdx(0); }} style={{
                background: colors.card, borderRadius: 18, marginBottom: 14, overflow: "hidden",
                border: `1px solid ${colors.border}`, cursor: "pointer",
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              }}>
                {/* Image area */}
                <div style={{ height: 140, background: `linear-gradient(135deg, ${colors.primary}18, ${colors.secondary}12)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56, position: "relative" }}>
                  {proj.image}
                  <div style={{ position: "absolute", top: 10, [isRTL ? "right" : "left"]: 10, background: proj.status === "completed" ? "#10B981" : proj.status === "under_construction" ? "#DC2626" : "#F59E0B", color: "#fff", padding: "3px 10px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>
                    {proj.status === "completed" ? (lang === "ku" ? "تەواو بووە" : "Completed") : proj.status === "under_construction" ? (lang === "ku" ? "لە قۆناغی دروستکردندایە" : "Under Construction") : (lang === "ku" ? "پێشفرۆشتن" : "Pre-sale")}
                  </div>
                  <div style={{ position: "absolute", bottom: 10, [isRTL ? "left" : "right"]: 10, background: "rgba(0,0,0,0.65)", color: "#fff", padding: "3px 10px", borderRadius: 8, fontSize: 10, fontWeight: 700 }}>
                    {proj.units} {lang === "ku" ? "یەکە" : "units"}
                  </div>
                </div>
                {/* Info */}
                <div style={{ padding: "12px 16px" }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 2 }}>{lang === "ku" ? (proj.nameKu || proj.name) : proj.name}</h3>
                  <p style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 6 }}>🏢 {proj.company} · 📍 {getLocName(LOCATIONS[proj.governorate], lang)}</p>
                  <p style={{ fontSize: 15, fontWeight: 800, color: colors.primary, marginBottom: 8 }}>${proj.priceMin?.toLocaleString()} - ${proj.priceMax?.toLocaleString()}</p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {(proj.services || []).slice(0, 3).map(s => (
                      <span key={s} style={{ background: `${colors.primary}08`, color: colors.primary, padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600 }}>{t[s] || s}</span>
                    ))}
                    {proj.availableUnits > 0 ? (
                      <span style={{ background: `${colors.success}10`, color: colors.success, padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700 }}>✅ {proj.availableUnits} {lang === "ku" ? "بەردەستە" : "available"}</span>
                    ) : (
                      <span style={{ background: "#dc262610", color: "#dc2626", padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700 }}>{lang === "ku" ? "فرۆشراوە" : "Sold out"}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Business Profile Modal */}
      {selectedBusiness && (
        <div style={{
          position: "fixed", inset: 0, background: colors.bg, zIndex: 1000,
          overflowY: "auto", maxWidth: 430, margin: "0 auto", direction: t.dir,
        }}>

          {/* ── HERO HEADER ── */}
          <div style={{ position: "relative", background: colors.primary, minHeight: 200, overflow: "hidden" }}>
            {/* Background pattern */}
            <div style={{ position: "absolute", inset: 0, opacity: 0.08 }}>
              {[...Array(6)].map((_, i) => (
                <div key={i} style={{ position: "absolute", width: 160, height: 160, borderRadius: "50%", background: "#fff", top: i < 3 ? -40 + i * 60 : 60 + (i-3) * 60, [isRTL ? "right" : "left"]: i % 2 === 0 ? -60 : "auto", [isRTL ? "left" : "right"]: i % 2 !== 0 ? -60 : "auto" }} />
              ))}
            </div>

            {/* Top nav */}
            <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px" }}>
              <button onClick={() => setSelectedBusiness(null)} style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(255,255,255,0.15)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", backdropFilter: "blur(6px)" }}>
                <Icons.ArrowLeft />
              </button>
              <button onClick={() => setShowShareMenu(true)} style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(255,255,255,0.15)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", fontSize: 16, backdropFilter: "blur(6px)" }}>📤</button>
            </div>

            {/* Profile info */}
            <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: 28, paddingTop: 4 }}>
              {/* Logo */}
              <div style={{ width: 88, height: 88, borderRadius: 24, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, border: "3px solid rgba(255,255,255,0.35)", marginBottom: 14, backdropFilter: "blur(4px)", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
                {selectedBusiness.logo}
              </div>
              <h2 style={{ fontSize: 23, fontWeight: 900, color: "#fff", marginBottom: 5, textAlign: "center", textShadow: "0 1px 4px rgba(0,0,0,0.2)" }}>
                {selectedBusiness.name[lang] || selectedBusiness.name.en}
              </h2>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", background: "rgba(255,255,255,0.15)", padding: "3px 12px", borderRadius: 20, fontWeight: 600 }}>
                  {selectedBusiness.type === "company" ? (lang === "ku" ? "کۆمپانیا" : lang === "ar" ? "شركة" : "Company") : (lang === "ku" ? "عقارات" : lang === "ar" ? "وكالة" : "Agency")}
                </span>
                <span style={{ fontSize: 13, color: "#4ADE80", fontWeight: 700, background: "rgba(74,222,128,0.15)", padding: "3px 10px", borderRadius: 20 }}>✅ {lang === "ku" ? "ئەپرووڤکراو" : lang === "ar" ? "معتمد" : "Verified"}</span>
              </div>
              {/* Location */}
              {selectedBusiness.governorate && (
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", display: "flex", alignItems: "center", gap: 4 }}>
                  📍 {getLocName(LOCATIONS[selectedBusiness.governorate], lang)}
                </p>
              )}
            </div>
          </div>

          {/* ── STATS STRIP ── */}
          <div style={{ background: colors.card, borderBottom: `1px solid ${colors.border}`, display: "flex", margin: "0" }}>
            {[
              { val: selectedBusiness.type === "company" ? selectedBusiness.projects : selectedBusiness.posts, label: selectedBusiness.type === "company" ? (lang === "ku" ? "پرۆژە" : "Projects") : (lang === "ku" ? "پۆست" : "Posts"), icon: selectedBusiness.type === "company" ? "🏗️" : "🏠" },
              { val: (selectedBusiness.totalViews || 0).toLocaleString(), label: lang === "ku" ? "بینەر" : lang === "ar" ? "مشاهدة" : "Views", icon: "👁️" },
              ...(selectedBusiness.type === "agency" ? [{ val: "4.5 ★", label: lang === "ku" ? "هەڵسەنگاندن" : lang === "ar" ? "تقييم" : "Rating", icon: "⭐" }] : []),
            ].map((s, i, arr) => (
              <div key={i} style={{ flex: 1, padding: "14px 6px", textAlign: "center", borderRight: i < arr.length - 1 ? `1px solid ${colors.border}` : "none" }}>
                <p style={{ fontSize: 18, fontWeight: 900, color: colors.text }}>{s.val}</p>
                <p style={{ fontSize: 10, color: colors.textSecondary, marginTop: 2, fontWeight: 600 }}>{s.label}</p>
              </div>
            ))}
          </div>

          <div style={{ padding: "18px 18px 110px" }}>

            {/* ── CONTACT + MESSAGE BUTTONS ── */}
            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              <button onClick={() => { if (selectedBusiness.phone) window.open(`tel:${selectedBusiness.phone.replace(/\s/g,"")}`); }} style={{
                flex: 1.2, background: colors.primary, color: "#fff", border: "none", borderRadius: 14,
                padding: "14px", fontWeight: 800, fontSize: 14, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "inherit",
                boxShadow: `0 4px 14px ${colors.primary}40`,
              }}>
                📞 {lang === "ku" ? "پەیوەندی" : lang === "ar" ? "اتصال" : "Call"}
              </button>
              <button onClick={() => { setShowChat({ id: `biz-${selectedBusiness.id}`, userName: selectedBusiness.name[lang] || selectedBusiness.name.en, propertyTitle: "" }); setSelectedBusiness(null); }} style={{
                flex: 1, background: colors.card, color: colors.text, border: `1.5px solid ${colors.border}`, borderRadius: 14,
                padding: "14px", fontWeight: 700, fontSize: 14, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "inherit",
              }}>
                💬 {lang === "ku" ? "نامە" : lang === "ar" ? "رسالة" : "Message"}
              </button>
            </div>

            {/* ── BRANCHES (agency only) ── */}
            {selectedBusiness.branches?.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <p style={{ fontSize: 13, fontWeight: 800, color: colors.text, marginBottom: 10 }}>🏢 {lang === "ku" ? `لقەکان (${selectedBusiness.branches.length})` : `Branches (${selectedBusiness.branches.length})`}</p>
                <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
                  {selectedBusiness.branches.map(br => (
                    <div key={br.id} onClick={() => setBizPostFilter(bizPostFilter === br.id ? "all" : br.id)} style={{
                      minWidth: 180, background: bizPostFilter === br.id ? `${colors.primary}08` : colors.card,
                      borderRadius: 14, padding: "12px 14px", flexShrink: 0, cursor: "pointer",
                      border: `1.5px solid ${bizPostFilter === br.id ? colors.primary : colors.border}`,
                    }}>
                      <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{br.name[lang] || br.name.en}</p>
                      <p style={{ fontSize: 11, color: colors.textSecondary }}>📍 {br.address[lang] || br.address.en}</p>
                      <p style={{ fontSize: 11, color: colors.textSecondary }} dir="ltr">📞 {br.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── STAFF (agency only) ── */}
            {selectedBusiness.staff?.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <p style={{ fontSize: 13, fontWeight: 800, color: colors.text, marginBottom: 10 }}>👥 {lang === "ku" ? `راوێژکارەکان (${selectedBusiness.staff.length})` : `Advisors (${selectedBusiness.staff.length})`}</p>
                <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
                  {selectedBusiness.staff.map(s => (
                    <div key={s.id} onClick={() => { setBizStaffFilter(bizStaffFilter === s.id ? "all" : s.id); setBizProfileTab("posts"); }} style={{
                      minWidth: 100, textAlign: "center", flexShrink: 0, cursor: "pointer",
                      background: bizStaffFilter === s.id ? `${colors.primary}08` : colors.card,
                      borderRadius: 14, padding: "12px 8px",
                      border: `1.5px solid ${bizStaffFilter === s.id ? colors.primary : colors.border}`,
                    }}>
                      <div style={{ width: 52, height: 52, borderRadius: "50%", background: s.isPhoto ? "transparent" : `${colors.primary}10`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, margin: "0 auto 8px", border: `2px solid ${bizStaffFilter === s.id ? colors.primary : colors.border}`, overflow: "hidden", ...(s.isPhoto ? { backgroundImage: `url(${s.avatar})`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }}>{!s.isPhoto && s.avatar}</div>
                      <p style={{ fontWeight: 700, fontSize: 12, marginBottom: 2 }}>{s.name}</p>
                      <p style={{ fontSize: 10, color: colors.textSecondary }}>{s.role[lang] || s.role.en}</p>
                      <p style={{ fontSize: 10, color: colors.primary, fontWeight: 700, marginTop: 3 }}>🏠 {s.properties}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Posts / Projects Tabs */}
            {(() => {
              const bizPosts = SAMPLE_PROPERTIES.filter(p => p.governorate === selectedBusiness.governorate && p.agencyId)
                .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
              const bizProjects = SAMPLE_PROJECTS.filter(p => p.governorate === selectedBusiness.governorate);

              return (<>
                {/* Tab Switcher */}
                <div style={{ display: "flex", gap: 0, marginBottom: 16, background: colors.card, borderRadius: 14, overflow: "hidden", border: `1px solid ${colors.border}` }}>
                  {selectedBusiness.type !== "company" && (
                    <button onClick={() => { setBizProfileTab("posts"); setSelectedProject(null); setBizPostFilter("all"); }} style={{
                      flex: 1, padding: "11px 4px", border: "none", fontWeight: 700, fontSize: 12, cursor: "pointer",
                      background: bizProfileTab === "posts" ? colors.primary : "transparent",
                      color: bizProfileTab === "posts" ? "#fff" : colors.textSecondary,
                    }}>
                      📋 {lang === "ku" ? "پۆستەکان" : "Posts"} ({bizPosts.length})
                    </button>
                  )}
                  <button onClick={() => { setBizProfileTab("projects"); setSelectedProject(null); }} style={{
                    flex: 1, padding: "11px 4px", border: "none", fontWeight: 700, fontSize: 12, cursor: "pointer",
                    background: bizProfileTab === "projects" ? colors.secondary : "transparent",
                    color: bizProfileTab === "projects" ? "#fff" : colors.textSecondary,
                  }}>
                    🏗️ {lang === "ku" ? "پرۆژە" : "Projects"} ({[...new Set(bizPosts.filter(p => p.projectName).map(p => p.projectName))].length || bizProjects.length})
                  </button>
                  <button onClick={() => { setBizProfileTab("info"); setSelectedProject(null); }} style={{
                    flex: 1, padding: "11px 4px", border: "none", fontWeight: 700, fontSize: 12, cursor: "pointer",
                    background: bizProfileTab === "info" ? colors.primary : "transparent",
                    color: bizProfileTab === "info" ? "#fff" : colors.textSecondary,
                  }}>
                    ℹ️ {lang === "ku" ? "زانیاری" : lang === "ar" ? "معلومات" : "Info"}
                  </button>
                </div>

                {/* Posts Tab */}
                {bizProfileTab === "posts" && (
                  <div>
                    {(selectedBusiness.type === "company" || bizPosts.length === 0) ? (
                      <div style={{ textAlign: "center", padding: 30, background: colors.card, borderRadius: 14, border: `1px solid ${colors.border}` }}>
                        <span style={{ fontSize: 36 }}>📭</span>
                        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 8 }}>{t.noResults}</p>
                      </div>
                    ) : (<>
                      {/* Active Filters */}
                      {(bizStaffFilter !== "all" || bizPostFilter !== "all") && (
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10, padding: "8px 12px", background: `${colors.primary}06`, borderRadius: 10, border: `1px solid ${colors.primary}15` }}>
                          <span style={{ fontSize: 11, color: colors.primary, fontWeight: 600, flex: 1 }}>
                            {bizStaffFilter !== "all" && `👤 ${selectedBusiness.staff?.find(s => s.id === bizStaffFilter)?.name || ""}`}
                            {bizStaffFilter !== "all" && bizPostFilter !== "all" && " · "}
                            {bizPostFilter !== "all" && `🏢 ${selectedBusiness.branches?.find(b => b.id === bizPostFilter)?.name[lang] || ""}`}
                          </span>
                          <button onClick={() => { setBizStaffFilter("all"); setBizPostFilter("all"); }} style={{ background: "none", border: "none", color: "#EF4444", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>✕</button>
                        </div>
                      )}

                      {/* Filter Bar */}
                      <div style={{ display: "flex", gap: 6, marginBottom: 10, overflowX: "auto", paddingBottom: 2 }}>
                        <button onClick={() => setBizSortBy(bizSortBy === "new" ? "price" : "new")} style={{ padding: "6px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, flexShrink: 0, cursor: "pointer", background: colors.primary, color: "#fff", border: "none" }}>↕️ {bizSortBy === "new" ? (lang === "ku" ? "نوێ" : "New") : (lang === "ku" ? "نرخ" : "Price")}</button>
                        {["apartment", "house", "villa", "land", "commercial"].map(tp => (
                          <button key={tp} onClick={() => setBizTypeFilter(bizTypeFilter === tp ? "all" : tp)} style={{ padding: "5px 10px", borderRadius: 20, fontSize: 10, fontWeight: 600, flexShrink: 0, cursor: "pointer", whiteSpace: "nowrap", background: bizTypeFilter === tp ? `${colors.primary}15` : colors.card, border: bizTypeFilter === tp ? `1.5px solid ${colors.primary}` : `1px solid ${colors.border}`, color: bizTypeFilter === tp ? colors.primary : colors.textSecondary }}>{t[tp]}</button>
                        ))}
                      </div>
                      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
                        {["all", "sale", "rent"].map(pu => (
                          <button key={pu} onClick={() => setBizPurposeFilter(pu)} style={{ flex: 1, padding: "7px", borderRadius: 10, fontSize: 11, fontWeight: 600, cursor: "pointer", background: bizPurposeFilter === pu ? `${colors.secondary}12` : colors.card, border: bizPurposeFilter === pu ? `1.5px solid ${colors.secondary}` : `1px solid ${colors.border}`, color: bizPurposeFilter === pu ? colors.secondary : colors.textSecondary }}>{pu === "all" ? (lang === "ku" ? "هەمووی" : "All") : pu === "sale" ? t.forSale : t.forRent}</button>
                        ))}
                      </div>

                      {/* Post List */}
                      {(() => {
                        let posts = bizPosts;
                        if (bizPostFilter !== "all") posts = posts.filter(p => p.branchId === bizPostFilter);
                        if (bizStaffFilter !== "all") posts = posts.filter(p => p.staffId === bizStaffFilter);
                        if (bizTypeFilter !== "all") posts = posts.filter(p => p.type === bizTypeFilter);
                        if (bizPurposeFilter !== "all") posts = posts.filter(p => p.purpose === bizPurposeFilter);
                        if (bizSortBy === "price") posts = [...posts].sort((a, b) => (b.priceIQD || 0) - (a.priceIQD || 0));
                        return posts.length === 0 ? <div style={{ textAlign: "center", padding: 30 }}><span style={{ fontSize: 36 }}>📭</span><p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 6 }}>{t.noResults}</p></div> : (
                          <div style={{ display: "grid", gap: 10 }}>
                            {posts.map(p => (
                              <div key={p.id} onClick={() => setSelectedProperty(p)} style={{ display: "flex", gap: 12, background: colors.card, borderRadius: 14, overflow: "hidden", border: `1px solid ${colors.border}`, cursor: "pointer" }}>
                                <div style={{ width: 105, minHeight: 95, background: `linear-gradient(135deg, ${colors.primary}12, ${colors.secondary}08)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, position: "relative", flexShrink: 0 }}>
                                  {p.images?.[0] || "🏠"}
                                  {p.sold && <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ background: colors.success, color: "#fff", padding: "2px 6px", borderRadius: 4, fontSize: 9, fontWeight: 800 }}>✅</span></div>}
                                  {p.purpose && <div style={{ position: "absolute", top: 4, left: 4, background: p.purpose === "sale" ? "#DC2626" : colors.primary, color: "#fff", padding: "2px 6px", borderRadius: 4, fontSize: 8, fontWeight: 700 }}>{p.purpose === "sale" ? t.forSale : t.forRent}</div>}
                                </div>
                                <div style={{ flex: 1, padding: "8px 8px 8px 0" }}>
                                  <p style={{ fontSize: 12, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{getPropertyTitle(p)}</p>
                                  <p style={{ fontSize: 11, color: colors.textSecondary }}>📍 {getLocName(LOCATIONS[p.governorate], lang)}{p.projectName ? ` · 🏗️ ${p.projectName}` : ""}</p>
                                  <p style={{ fontSize: 13, fontWeight: 800, color: colors.primary, marginTop: 2 }}>{getPropertyPrice(p)}</p>
                                  <div style={{ display: "flex", gap: 6, fontSize: 10, color: colors.textSecondary, marginTop: 4, flexWrap: "wrap" }}>
                                    {p.bedrooms > 0 && <span>🛏️{p.bedrooms}</span>}
                                    {p.bathrooms > 0 && <span>🚿{p.bathrooms}</span>}
                                    <span>📐{p.area}م²</span>
                                    {p.staffName && <span style={{ color: colors.secondary }}>👤{p.staffName}</span>}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </>)}
                  </div>
                )}

                {/* Projects Tab */}
                {bizProfileTab === "projects" && (
                  <div>
                    {(() => {
                      const projectNames = [...new Set(bizPosts.filter(p => p.projectName).map(p => p.projectName))];
                      const companyProjects = bizProjects;
                      const allProjectNames = selectedBusiness.type === "agency" ? projectNames : companyProjects.map(p => p.name);

                      if (allProjectNames.length === 0) return (
                        <div style={{ textAlign: "center", padding: 30, background: colors.card, borderRadius: 14, border: `1px solid ${colors.border}` }}>
                          <span style={{ fontSize: 36 }}>🏗️</span>
                          <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 8 }}>{t.noResults}</p>
                        </div>
                      );

                      // No project selected — show project cards
                      if (!selectedProject) return (
                        <div style={{ display: "grid", gap: 12 }}>
                          {allProjectNames.map(name => {
                            const projPosts = bizPosts.filter(p => p.projectName === name);
                            const compProj = companyProjects.find(p => p.name === name);
                            return (
                              <div key={name} onClick={() => {
                                if (compProj) {
                                  // Open full ProjectDetail page directly
                                  setSelectedBusiness(null);
                                  setSelectedProject(compProj);
                                  setProjTab("info");
                                  setProjImgIdx(0);
                                } else {
                                  setSelectedProject({ name, posts: projPosts, compProj });
                                }
                              }} style={{
                                background: colors.card, borderRadius: 16, overflow: "hidden",
                                border: `1.5px solid ${colors.secondary}20`, cursor: "pointer",
                              }}>
                                <div style={{ background: `linear-gradient(135deg, ${colors.secondary}12, ${colors.primary}08)`, padding: 20 }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                      <p style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>🏗️ {name}</p>
                                      <p style={{ fontSize: 12, color: colors.textSecondary }}>
                                        {projPosts.length} {lang === "ku" ? "پۆست" : "posts"}
                                        {compProj ? ` · ${compProj.units} ${lang === "ku" ? "یەکە" : "units"}` : ""}
                                      </p>
                                    </div>
                                    <div style={{ background: colors.secondary, color: "#fff", padding: "6px 14px", borderRadius: 10, fontSize: 12, fontWeight: 700 }}>
                                      {lang === "ku" ? "بینین" : "View"} →
                                    </div>
                                  </div>
                                  {/* Mini preview of posts */}
                                  {projPosts.length > 0 && (
                                    <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                                      {projPosts.slice(0, 4).map(p => (
                                        <div key={p.id} style={{ width: 50, height: 50, borderRadius: 10, background: `${colors.primary}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: `1px solid ${colors.border}` }}>
                                          {p.images?.[0] || "🏠"}
                                        </div>
                                      ))}
                                      {projPosts.length > 4 && (
                                        <div style={{ width: 50, height: 50, borderRadius: 10, background: `${colors.primary}08`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: colors.primary }}>
                                          +{projPosts.length - 4}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );

                      // Project selected — show its posts
                      return (
                        <div>
                          <button onClick={() => setSelectedProject(null)} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: colors.primary, fontSize: 13, fontWeight: 600, marginBottom: 14 }}>
                            <Icons.ArrowLeft /> {lang === "ku" ? "گەڕانەوە بۆ پرۆژەکان" : "Back to projects"}
                          </button>

                          {/* Project Header */}
                          <div style={{ background: `linear-gradient(135deg, ${colors.secondary}12, ${colors.primary}08)`, borderRadius: 16, padding: 20, marginBottom: 16, border: `1px solid ${colors.secondary}20` }}>
                            <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>🏗️ {selectedProject.name}</h3>
                            <p style={{ fontSize: 13, color: colors.textSecondary }}>
                              {selectedProject.posts.length} {lang === "ku" ? "پۆست لەم پرۆژەیە" : "posts in this project"}
                            </p>

                            {/* Contact project */}
                            <button onClick={() => { window.open(`https://wa.me/${(selectedBusiness.phone || "").replace(/\s/g, "")}?text=${encodeURIComponent(`${lang === "ku" ? "سڵاو، پرسیارم هەیە دەربارەی پرۆژەی" : "Hi, I have a question about"} ${selectedProject.name}`)}`, "_blank"); }} style={{
                              marginTop: 12, background: "#25D366", color: "#fff", border: "none", borderRadius: 10,
                              padding: "8px 16px", fontWeight: 600, fontSize: 12, cursor: "pointer",
                              display: "flex", alignItems: "center", gap: 6,
                            }}>
                              💬 {lang === "ku" ? "پرسیار لەسەر پرۆژە" : "Ask about project"}
                            </button>
                          </div>

                          {/* Project Posts Grid */}
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                            {selectedProject.posts.map(p => (
                              <div key={p.id} onClick={() => setSelectedProperty(p)} style={{
                                background: colors.card, borderRadius: 12, overflow: "hidden",
                                border: `1px solid ${colors.border}`, cursor: "pointer",
                              }}>
                                <div style={{ height: 90, background: `linear-gradient(135deg, ${colors.primary}15, ${colors.secondary}10)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, position: "relative" }}>
                                  {p.images?.[0] || "🏠"}
                                  {p.boosted && <div style={{ position: "absolute", top: 4, left: 4, background: colors.boost, color: "#fff", padding: "1px 6px", borderRadius: 4, fontSize: 8, fontWeight: 700 }}>⚡ BOOST</div>}
                                </div>
                                <div style={{ padding: "8px 10px" }}>
                                  <p style={{ fontSize: 11, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{getPropertyTitle(p)}</p>
                                  <p style={{ fontSize: 12, fontWeight: 700, color: colors.primary, marginTop: 2 }}>{getPropertyPrice(p)}</p>
                                  <div style={{ display: "flex", gap: 4, marginTop: 4, fontSize: 9, color: colors.textSecondary }}>
                                    {p.bedrooms > 0 && <span>🛏️{p.bedrooms}</span>}
                                    {p.bathrooms > 0 && <span>🚿{p.bathrooms}</span>}
                                    <span>📐{p.area}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* ── Info Tab ── */}
                {bizProfileTab === "info" && selectedBusiness.type === "company" && (() => {
                  const biz = selectedBusiness;
                  const socialLinks = [
                    { key: "instagram", icon: "📸", label: "Instagram", color: "#E4405F", url: biz.social?.instagram ? `https://instagram.com/${biz.social.instagram}` : null },
                    { key: "facebook", icon: "📘", label: "Facebook", color: "#1877F2", url: biz.social?.facebook ? `https://facebook.com/${biz.social.facebook}` : null },
                    { key: "tiktok", icon: "🎵", label: "TikTok", color: "#000", url: biz.social?.tiktok ? `https://tiktok.com/@${biz.social.tiktok}` : null },
                    { key: "youtube", icon: "📺", label: "YouTube", color: "#FF0000", url: biz.social?.youtube ? `https://youtube.com/@${biz.social.youtube}` : null },
                  ].filter(s => s.url);

                  return (
                    <div style={{ paddingBottom: 8 }}>

                      {/* ── Company Details ── */}
                      <div style={{ background: colors.card, borderRadius: 16, overflow: "hidden", marginBottom: 14, border: `1px solid ${colors.border}` }}>
                        <div style={{ padding: "12px 16px 0", borderBottom: `1px solid ${colors.border}` }}>
                          <p style={{ fontSize: 12, fontWeight: 800, color: colors.textSecondary, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                            🏢 {lang === "ku" ? "تفاصیلی کۆمپانیا" : lang === "ar" ? "تفاصيل الشركة" : "Company Details"}
                          </p>
                        </div>
                        {[
                          {
                            icon: "📍",
                            label: lang === "ku" ? "ناونیشان" : lang === "ar" ? "العنوان" : "Address",
                            val: typeof biz.address === "object" ? (biz.address[lang] || biz.address.en) : (biz.address || "—"),
                          },
                          biz.phone && {
                            icon: "📞",
                            label: lang === "ku" ? "تەلەفۆن" : lang === "ar" ? "الهاتف" : "Phone",
                            val: <a href={`tel:${biz.phone}`} style={{ color: colors.primary, fontWeight: 700, textDecoration: "none" }} dir="ltr">{biz.phone}</a>,
                          },
                          biz.website && {
                            icon: "🌐",
                            label: lang === "ku" ? "وێبسایت" : lang === "ar" ? "الموقع" : "Website",
                            val: <a href={biz.website} target="_blank" rel="noreferrer" style={{ color: colors.primary, fontWeight: 700, textDecoration: "none", fontSize: 11 }} dir="ltr">{biz.website.replace("https://","")}</a>,
                          },
                          biz.establishedYear && {
                            icon: "📅",
                            label: lang === "ku" ? "ساڵی دامەزراندن" : lang === "ar" ? "سنة التأسيس" : "Established",
                            val: biz.establishedYear,
                          },
                          biz.numEmployees && {
                            icon: "👥",
                            label: lang === "ku" ? "ژمارەی کارمەند" : lang === "ar" ? "عدد الموظفين" : "Employees",
                            val: biz.numEmployees,
                          },
                          {
                            icon: "📊",
                            label: lang === "ku" ? "بینەر" : lang === "ar" ? "مشاهدات" : "Views",
                            val: (biz.totalViews || 0).toLocaleString(),
                          },
                        ].filter(Boolean).map((row, i, arr) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: i < arr.length - 1 ? `1px solid ${colors.border}` : "none", gap: 8 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontSize: 15 }}>{row.icon}</span>
                              <span style={{ fontSize: 12, color: colors.textSecondary, fontWeight: 600 }}>{row.label}</span>
                            </div>
                            <span style={{ fontSize: 12, fontWeight: 700, color: colors.text, textAlign: isRTL ? "left" : "right", maxWidth: "55%" }}>{row.val}</span>
                          </div>
                        ))}
                      </div>

                      {/* ── Description / About ── */}
                      {biz.description && (biz.description[lang] || biz.description.en) && (
                        <div style={{ background: colors.card, borderRadius: 16, padding: "14px 16px", marginBottom: 14, border: `1px solid ${colors.border}` }}>
                          <p style={{ fontSize: 12, fontWeight: 800, color: colors.textSecondary, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                            📝 {lang === "ku" ? "وەسف" : lang === "ar" ? "وصف الشركة" : "About"}
                          </p>
                          <p style={{ fontSize: 13, color: colors.text, lineHeight: 1.75 }}>
                            {biz.description[lang] || biz.description.en}
                          </p>
                        </div>
                      )}

                      {/* ── Social Media ── */}
                      {socialLinks.length > 0 && (
                        <div style={{ background: colors.card, borderRadius: 16, padding: "14px 16px", marginBottom: 14, border: `1px solid ${colors.border}` }}>
                          <p style={{ fontSize: 12, fontWeight: 800, color: colors.textSecondary, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                            🌐 {lang === "ku" ? "تۆرە کۆمەڵایەتیەکان" : lang === "ar" ? "منصات التواصل" : "Social Media"}
                          </p>
                          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {socialLinks.map((s, i) => (
                              <a key={i} href={s.url} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}
                                onClick={e => { e.preventDefault(); window.open(s.url, "_blank"); }}>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 12, background: `${colors.bg}`, border: `1px solid ${colors.border}`, cursor: "pointer" }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                                      {s.icon}
                                    </div>
                                    <div>
                                      <p style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{s.label}</p>
                                      <p style={{ fontSize: 10, color: colors.textSecondary, marginTop: 1 }} dir="ltr">
                                        @{s.key === "instagram" ? biz.social.instagram : s.key === "facebook" ? biz.social.facebook : s.key === "tiktok" ? biz.social.tiktok : biz.social.youtube}
                                      </p>
                                    </div>
                                  </div>
                                  <span style={{ color: colors.textSecondary, fontSize: 14 }}>{isRTL ? "←" : "→"}</span>
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ── No social message ── */}
                      {socialLinks.length === 0 && !biz.description && (
                        <div style={{ textAlign: "center", padding: 30, background: colors.card, borderRadius: 14, border: `1px solid ${colors.border}` }}>
                          <span style={{ fontSize: 32 }}>📭</span>
                          <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 8 }}>
                            {lang === "ku" ? "هیچ زانیاری زیادەیی نییە" : "No additional info available"}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* ── Agency Info Tab ── */}
                {bizProfileTab === "info" && selectedBusiness.type === "agency" && (() => {
                  const biz = selectedBusiness;
                  const socialLinks = [
                    { key: "instagram", icon: "📸", label: "Instagram", color: "#E4405F", url: biz.social?.instagram ? `https://instagram.com/${biz.social.instagram}` : null },
                    { key: "facebook", icon: "📘", label: "Facebook", color: "#1877F2", url: biz.social?.facebook ? `https://facebook.com/${biz.social.facebook}` : null },
                    { key: "tiktok", icon: "🎵", label: "TikTok", color: "#010101", url: biz.social?.tiktok ? `https://tiktok.com/@${biz.social.tiktok}` : null },
                    { key: "youtube", icon: "📺", label: "YouTube", color: "#FF0000", url: biz.social?.youtube ? `https://youtube.com/@${biz.social.youtube}` : null },
                  ].filter(s => s.url);
                  const agencyReviews = sellerReviews.filter(r => r.bizId === biz.id);

                  return (
                    <div style={{ paddingBottom: 8 }}>

                      {/* ── Details ── */}
                      <div style={{ background: colors.card, borderRadius: 16, overflow: "hidden", marginBottom: 14, border: `1px solid ${colors.border}` }}>
                        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${colors.border}` }}>
                          <p style={{ fontSize: 12, fontWeight: 800, color: colors.textSecondary, display: "flex", alignItems: "center", gap: 6 }}>
                            🏠 {lang === "ku" ? "تفاصیلی عقارات" : lang === "ar" ? "تفاصيل الوكالة" : "Agency Details"}
                          </p>
                        </div>
                        {[
                          { icon: "📍", label: lang === "ku" ? "ناونیشان" : lang === "ar" ? "العنوان" : "Address", val: typeof biz.address === "object" ? (biz.address[lang] || biz.address.en) : (biz.address || "—") },
                          biz.phone && { icon: "📞", label: lang === "ku" ? "تەلەفۆن" : lang === "ar" ? "الهاتف" : "Phone", val: <a href={`tel:${biz.phone}`} style={{ color: colors.primary, fontWeight: 700, textDecoration: "none" }} dir="ltr">{biz.phone}</a> },
                          biz.website && { icon: "🌐", label: lang === "ku" ? "وێبسایت" : lang === "ar" ? "الموقع" : "Website", val: <a href={biz.website} target="_blank" rel="noreferrer" style={{ color: colors.primary, fontWeight: 700, textDecoration: "none", fontSize: 11 }} dir="ltr">{biz.website.replace("https://", "")}</a> },
                          biz.establishedYear && { icon: "📅", label: lang === "ku" ? "ساڵی دامەزراندن" : lang === "ar" ? "سنة التأسيس" : "Established", val: biz.establishedYear },
                          biz.numEmployees && { icon: "👥", label: lang === "ku" ? "ژمارەی کارمەند" : lang === "ar" ? "الموظفون" : "Employees", val: biz.numEmployees },
                          { icon: "👁️", label: lang === "ku" ? "بینەر" : lang === "ar" ? "مشاهدات" : "Views", val: (biz.totalViews || 0).toLocaleString() },
                        ].filter(Boolean).map((row, i, arr) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: i < arr.length - 1 ? `1px solid ${colors.border}` : "none", gap: 8 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontSize: 15 }}>{row.icon}</span>
                              <span style={{ fontSize: 12, color: colors.textSecondary, fontWeight: 600 }}>{row.label}</span>
                            </div>
                            <span style={{ fontSize: 12, fontWeight: 700, color: colors.text, textAlign: isRTL ? "left" : "right", maxWidth: "55%" }}>{row.val}</span>
                          </div>
                        ))}
                      </div>

                      {/* ── Description ── */}
                      {biz.description && (biz.description[lang] || biz.description.en) && (
                        <div style={{ background: colors.card, borderRadius: 16, padding: "14px 16px", marginBottom: 14, border: `1px solid ${colors.border}` }}>
                          <p style={{ fontSize: 12, fontWeight: 800, color: colors.textSecondary, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                            📝 {lang === "ku" ? "دەربارەی عقارات" : lang === "ar" ? "عن الوكالة" : "About"}
                          </p>
                          <p style={{ fontSize: 13, color: colors.text, lineHeight: 1.75 }}>
                            {biz.description[lang] || biz.description.en}
                          </p>
                        </div>
                      )}

                      {/* ── Social Media ── */}
                      {socialLinks.length > 0 && (
                        <div style={{ background: colors.card, borderRadius: 16, padding: "14px 16px", marginBottom: 14, border: `1px solid ${colors.border}` }}>
                          <p style={{ fontSize: 12, fontWeight: 800, color: colors.textSecondary, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                            🌐 {lang === "ku" ? "تۆرە کۆمەڵایەتیەکان" : lang === "ar" ? "منصات التواصل" : "Social Media"}
                          </p>
                          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                            {socialLinks.map((s, i) => (
                              <div key={i} onClick={() => window.open(s.url, "_blank")} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 12, background: colors.bg, border: `1px solid ${colors.border}`, cursor: "pointer" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                  <div style={{ width: 36, height: 36, borderRadius: 10, background: `${s.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{s.icon}</div>
                                  <div>
                                    <p style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{s.label}</p>
                                    <p style={{ fontSize: 10, color: colors.textSecondary }} dir="ltr">@{biz.social[s.key]}</p>
                                  </div>
                                </div>
                                <span style={{ color: colors.textSecondary, fontSize: 14 }}>{isRTL ? "←" : "→"}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ── Location Map ── */}
                      <div style={{ background: colors.card, borderRadius: 16, overflow: "hidden", marginBottom: 14, border: `1px solid ${colors.border}` }}>
                        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${colors.border}` }}>
                          <p style={{ fontSize: 12, fontWeight: 800, color: colors.textSecondary, display: "flex", alignItems: "center", gap: 6 }}>
                            📍 {lang === "ku" ? "شوێن لەسەر نەخشە" : lang === "ar" ? "الموقع على الخريطة" : "Location on Map"}
                          </p>
                        </div>
                        <div style={{ height: 140, position: "relative", background: "linear-gradient(135deg, #E8F4F8, #D4E6DC, #E8F0D4)" }}>
                          {[1,2,3,4].map(i => <div key={`h${i}`} style={{ position: "absolute", top: `${i*20}%`, left: 0, right: 0, height: 1, background: "rgba(0,0,0,0.06)" }} />)}
                          {[1,2,3,4].map(i => <div key={`v${i}`} style={{ position: "absolute", left: `${i*20}%`, top: 0, bottom: 0, width: 1, background: "rgba(0,0,0,0.06)" }} />)}
                          <div style={{ position: "absolute", top: 8, [isRTL ? "right" : "left"]: 8, background: "rgba(255,255,255,0.9)", padding: "3px 10px", borderRadius: 8, fontSize: 11, fontWeight: 600, color: colors.primary }}>
                            📍 {getLocName(LOCATIONS[biz.governorate], lang)}
                          </div>
                          <div style={{ position: "absolute", left: "50%", top: "40%", transform: "translate(-50%, -100%)", fontSize: 28 }}>📍</div>
                        </div>
                      </div>

                      {/* ── Rating Section ── */}
                      <div style={{ background: colors.card, borderRadius: 16, padding: 16, marginBottom: 14, border: `1px solid ${colors.border}` }}>
                        <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                          ⭐ {lang === "ku" ? "هەڵسەنگاندن بکە" : lang === "ar" ? "قيّم الوكالة" : "Rate & Review"}
                        </h3>
                        <div style={{ display: "flex", gap: 6, marginBottom: 12, justifyContent: "center" }}>
                          {[1,2,3,4,5].map(star => (
                            <button key={star} onClick={() => setSellerRating(star)} style={{ background: "none", border: "none", fontSize: 30, cursor: "pointer", filter: star <= sellerRating ? "none" : "grayscale(1) opacity(0.25)", transition: "filter 0.15s" }}>⭐</button>
                          ))}
                        </div>
                        {sellerRating > 0 && (
                          <>
                            <input value={sellerReviewText} onChange={e => setSellerReviewText(e.target.value)}
                              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${colors.border}`, fontSize: 13, marginBottom: 10, boxSizing: "border-box", background: colors.bg, color: colors.text, outline: "none", fontFamily: "inherit" }}
                              placeholder={lang === "ku" ? "بۆچونت بنووسە..." : lang === "ar" ? "اكتب رأيك..." : "Write your review..."} />
                            <button onClick={() => {
                              if (sellerRating > 0) {
                                setSellerReviews(prev => [...prev, { bizId: biz.id, user: user?.name || (lang === "ku" ? "میوان" : "Guest"), rating: sellerRating, text: sellerReviewText, date: new Date().toISOString().slice(0,10) }]);
                                setSellerRating(0); setSellerReviewText("");
                                showToast(lang === "ku" ? "سوپاس بۆ هەڵسەنگاندنت!" : "Thanks!");
                              }
                            }} style={{ width: "100%", padding: "11px", borderRadius: 12, border: "none", background: colors.secondary, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                              {lang === "ku" ? "ناردن" : lang === "ar" ? "إرسال" : "Submit"}
                            </button>
                          </>
                        )}
                        {agencyReviews.length > 0 && (
                          <div style={{ marginTop: 14, borderTop: `1px solid ${colors.border}`, paddingTop: 12 }}>
                            {agencyReviews.slice(0, 3).map((r, i, arr) => (
                              <div key={i} style={{ padding: "8px 0", borderBottom: i < arr.length - 1 ? `1px solid ${colors.border}` : "none" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                                  <span style={{ fontSize: 13, fontWeight: 700 }}>{r.user}</span>
                                  <span style={{ fontSize: 12 }}>{"⭐".repeat(r.rating)}</span>
                                </div>
                                {r.text && <p style={{ fontSize: 12, color: colors.textSecondary }}>{r.text}</p>}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })()}

              </>);
            })()}

          </div>
        </div>
      )}

      {/* Property Detail - must render after business profile for z-index to work */}
      {selectedProperty && <PropertyDetail property={selectedProperty} />}

      {/* Notifications Modal */}
      {showNotifications && (
        <div onClick={() => setShowNotifications(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1100, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: 60 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: colors.bg, width: "100%", maxWidth: 400, borderRadius: 20, padding: 20, margin: "0 16px", maxHeight: "70vh", overflowY: "auto", direction: t.dir }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800 }}>🔔 {t.notifications}</h3>
              <button onClick={() => setShowNotifications(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18 }}>✕</button>
            </div>
            {notifications.length === 0 ? (
              <p style={{ textAlign: "center", color: colors.textSecondary, padding: 30 }}>{t.noNotifications}</p>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {notifications.map(n => (
                  <div key={n.id} style={{
                    display: "flex", gap: 12, padding: "12px 14px", borderRadius: 12, background: colors.card,
                    border: n.type === "boostExpired" || n.type === "bizPlanExpired" ? `1.5px solid #EF444430` : n.type === "postCheckin" ? `1.5px solid ${colors.secondary}30` : `1px solid ${colors.border}`,
                  }}>
                    <span style={{ fontSize: 24 }}>{n.icon}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 700 }}>
                        {n.title || (n.type === "welcome" ? t.notifWelcome : n.type === "planExpiring" ? t.notifPlanExpiring : n.type === "approved" ? t.notifApproved : n.type === "postExpired" ? t.notifPostExpired : t.notifNewMessage)}
                      </p>
                      {n.message && <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 3, lineHeight: 1.5 }}>{n.message}</p>}
                      <p style={{ fontSize: 10, color: colors.textLight, marginTop: 3 }}>{n.time}</p>
                      {/* Action buttons for check-in notifications */}
                      {n.type === "postCheckin" && n.postId && (
                        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                          <button onClick={(e) => {
                            e.stopPropagation();
                            setMyPosts(prev => prev.map(p => p.id === n.postId ? { ...p, sold: true, soldAt: new Date().toISOString() } : p));
                            setNotifications(prev => prev.filter(x => x.id !== n.id));
                            showToast(t.sold);
                          }} style={{ background: colors.success, color: "#fff", border: "none", borderRadius: 8, padding: "5px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                            ✅ {t.sold}
                          </button>
                          <button onClick={(e) => {
                            e.stopPropagation();
                            setNotifications(prev => prev.filter(x => x.id !== n.id));
                          }} style={{ background: `${colors.primary}10`, color: colors.primary, border: "none", borderRadius: 8, padding: "5px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                            📢 {t.stillAvailable}
                          </button>
                        </div>
                      )}
                      {/* Renew button for expired plans */}
                      {(n.type === "boostExpired" || n.type === "bizPlanExpired" || n.type === "boostExpiring" || n.type === "bizPlanExpiring") && (
                        <button onClick={(e) => {
                          e.stopPropagation();
                          setShowPlans(true);
                          setShowNotifications(false);
                        }} style={{ marginTop: 6, background: colors.secondary, color: "#fff", border: "none", borderRadius: 8, padding: "5px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                          🔄 {lang === "ku" ? "تازەکردنەوە" : "Renew"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div onClick={() => setShowReportModal(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1200, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: colors.bg, width: "100%", maxWidth: 380, borderRadius: 20, padding: 24, direction: t.dir }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: "#DC2626" }}>🚩 {t.reportPost}</h3>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>{t.reportReason}:</p>
            <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
              {[
                { key: "fake", label: t.reportFake, icon: "🚫" },
                { key: "price", label: t.reportWrongPrice, icon: "💰" },
                { key: "duplicate", label: t.reportDuplicate, icon: "📋" },
                { key: "scam", label: t.reportScam, icon: "⚠️" },
                { key: "other", label: t.reportOther, icon: "❓" },
              ].map(r => (
                <button key={r.key} onClick={() => setReportReason(r.key)} style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 12, cursor: "pointer",
                  border: reportReason === r.key ? `2px solid #DC2626` : `1.5px solid ${colors.border}`,
                  background: reportReason === r.key ? "#DC262608" : colors.card,
                  fontSize: 13, fontWeight: 600, color: colors.text,
                }}>
                  <span style={{ fontSize: 18 }}>{r.icon}</span> {r.label}
                </button>
              ))}
            </div>
            <textarea value={reportDetails} onChange={e => setReportDetails(e.target.value)} placeholder={t.reportDetails}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${colors.border}`, fontSize: 13, minHeight: 60, resize: "vertical", marginBottom: 16, boxSizing: "border-box", background: colors.card, color: colors.text, direction: t.dir }} />
            <button disabled={!reportReason} onClick={() => { showToast(t.reportSuccess); setShowReportModal(null); }} style={{
              width: "100%", padding: 14, borderRadius: 14, border: "none",
              background: reportReason ? "#DC2626" : colors.border, color: reportReason ? "#fff" : colors.textLight,
              fontSize: 14, fontWeight: 700, cursor: reportReason ? "pointer" : "default",
            }}>
              🚩 {t.submitReport}
            </button>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {showCompare && (
        <div onClick={() => setShowCompare(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1100, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: colors.bg, width: "100%", maxWidth: 430, borderRadius: "24px 24px 0 0", padding: "20px 16px 36px", maxHeight: "80vh", overflowY: "auto", direction: t.dir }}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: colors.border, margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16 }}>⚖️ {t.compareProperties}</h3>
            {compareList.length === 0 ? (
              <p style={{ textAlign: "center", color: colors.textSecondary, padding: 30, fontSize: 14 }}>📋 {t.compareEmpty}</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: compareList.length * 160 }}>
                  <tbody>
                    {[
                      { label: "", render: p => <div style={{ textAlign: "center" }}><span style={{ fontSize: 30 }}>{p.images?.[0] || "🏠"}</span><p style={{ fontSize: 11, fontWeight: 600, marginTop: 4 }}>{getPropertyTitle(p)}</p></div> },
                      { label: t.price, render: p => <span style={{ fontWeight: 700, color: colors.primary, fontSize: 12 }}>{getPropertyPrice(p)}</span> },
                      { label: t.area, render: p => <span>{p.area} {t.sqm}</span> },
                      { label: t.bedrooms, render: p => <span>{p.bedrooms || "—"}</span> },
                      { label: t.bathrooms, render: p => <span>{p.bathrooms || "—"}</span> },
                      { label: t.condition, render: p => <span>{p.condition === "new" ? `✨ ${t.conditionNew}` : p.condition === "used" ? `🏠 ${t.conditionUsed}` : "—"}</span> },
                      { label: "", render: p => <button onClick={() => setCompareList(prev => prev.filter(c => c.id !== p.id))} style={{ background: "#dc262610", color: "#dc2626", border: "none", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>✕ {t.removeFromCompare}</button> },
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: `1px solid ${colors.border}` }}>
                        {row.label && <td style={{ padding: "10px 8px", fontSize: 11, fontWeight: 600, color: colors.textSecondary, whiteSpace: "nowrap" }}>{row.label}</td>}
                        {!row.label && <td />}
                        {compareList.map(p => <td key={p.id} style={{ padding: "10px 8px", fontSize: 12, textAlign: "center" }}>{row.render(p)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compare FAB */}
      {compareList.length > 0 && !showCompare && (
        <button onClick={() => setShowCompare(true)} style={{
          position: "fixed", bottom: 90, [isRTL ? "left" : "right"]: 16,
          background: colors.primary, color: "#fff", border: "none", borderRadius: 16,
          padding: "10px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer",
          boxShadow: `0 4px 16px ${colors.primary}40`, zIndex: 500,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          ⚖️ {t.compare} ({compareList.length})
        </button>
      )}

      {/* Seller Profile Modal */}
      {showSellerProfile && (() => {
        const sp = showSellerProfile;
        const s = sp.staffObj;
        const agencyBiz = s ? SAMPLE_BUSINESSES.find(b => b.id === s.agencyId) : null;
        const staffPosts = SAMPLE_PROPERTIES.filter(p => s ? p.staffId === s.id : p.owner === sp.owner);
        const myReviews = sellerReviews.filter(r => r.staffId === sp.owner);
        const avgRating = myReviews.length > 0 ? (myReviews.reduce((a,r) => a + r.rating, 0) / myReviews.length).toFixed(1) : null;
        return (
          <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 1200, overflowY: "auto", maxWidth: 430, margin: "0 auto", direction: t.dir }}>

            {/* ── Hero ── */}
            <div style={{ background: `linear-gradient(150deg, ${colors.primary} 0%, #1a2a4a 100%)`, paddingBottom: 28, color: "#fff", position: "relative" }}>
              {/* Nav bar */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px 0" }}>
                <button onClick={() => setShowSellerProfile(null)} style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(255,255,255,0.15)", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff", backdropFilter: "blur(6px)" }}>
                  <Icons.ArrowLeft />
                </button>
                {agencyBiz && (
                  <button onClick={() => { setShowSellerProfile(null); setSelectedBusiness(agencyBiz); setBizProfileTab("posts"); }} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 20, padding: "7px 14px", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", backdropFilter: "blur(6px)" }}>
                    <span>{agencyBiz.logo}</span>
                    <span>{agencyBiz.name[lang] || agencyBiz.name.en}</span>
                  </button>
                )}
              </div>

              {/* Avatar + name */}
              <div style={{ textAlign: "center", padding: "22px 20px 0" }}>
                <div style={{ width: 88, height: 88, borderRadius: "50%", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: s?.isPhoto ? 0 : 44, margin: "0 auto 14px", border: "3px solid rgba(255,255,255,0.35)", overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.25)", ...(s?.isPhoto && s.avatar ? { backgroundImage: `url(${s.avatar})`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }}>
                  {!s?.isPhoto && (s?.avatar || sp.owner[0])}
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 900, marginBottom: 8 }}>{sp.owner}</h2>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
                  {s?.role && (
                    <span style={{ fontSize: 12, background: "rgba(255,255,255,0.18)", padding: "4px 14px", borderRadius: 20, fontWeight: 700 }}>
                      {s.role[lang] || s.role.en}
                    </span>
                  )}
                  <span style={{ fontSize: 12, background: "rgba(74,222,128,0.2)", color: "#4ADE80", padding: "4px 12px", borderRadius: 20, fontWeight: 700 }}>
                    ✅ {lang === "ku" ? "تەسدیقکراو" : lang === "ar" ? "موثق" : "Verified"}
                  </span>
                </div>
              </div>

              {/* Stats strip */}
              <div style={{ display: "flex", margin: "20px 16px 0", background: "rgba(255,255,255,0.1)", borderRadius: 16, overflow: "hidden", backdropFilter: "blur(6px)" }}>
                {[
                  { val: staffPosts.length, label: lang === "ku" ? "پۆست" : "Posts" },
                  s?.properties !== undefined && { val: s.properties, label: lang === "ku" ? "مولک" : "Props" },
                  { val: avgRating ? `⭐${avgRating}` : "—", label: lang === "ku" ? "هەڵسەنگاندن" : "Rating" },
                ].filter(Boolean).map((st, i, arr) => (
                  <div key={i} style={{ flex: 1, textAlign: "center", padding: "12px 4px", borderRight: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.15)" : "none" }}>
                    <p style={{ fontSize: 18, fontWeight: 900 }}>{st.val}</p>
                    <p style={{ fontSize: 10, opacity: 0.7, marginTop: 2 }}>{st.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Body ── */}
            <div style={{ padding: "18px 16px 110px" }}>

              {/* ── Contact & Info card ── */}
              <div style={{ background: colors.card, borderRadius: 16, overflow: "hidden", marginBottom: 16, border: `1px solid ${colors.border}` }}>
                {/* Phone row */}
                {s?.phone && (
                  <a href={`tel:${s.phone}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: `1px solid ${colors.border}`, textDecoration: "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 11, background: `#22c55e18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📞</div>
                      <div>
                        <p style={{ fontSize: 11, color: colors.textSecondary, fontWeight: 600, marginBottom: 2 }}>{lang === "ku" ? "ژمارە تەلەفۆن" : lang === "ar" ? "رقم الهاتف" : "Phone"}</p>
                        <p style={{ fontSize: 14, fontWeight: 800, color: "#22c55e" }} dir="ltr">{s.phone}</p>
                      </div>
                    </div>
                    <span style={{ fontSize: 18, color: "#22c55e" }}>📲</span>
                  </a>
                )}
                {/* Branch row */}
                {(() => {
                  if (!agencyBiz || !s?.branchId) return null;
                  const branch = agencyBiz.branches?.find(b => b.id === s.branchId);
                  if (!branch) return null;
                  return (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderBottom: `1px solid ${colors.border}` }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 11, background: `${colors.primary}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🏢</div>
                        <div>
                          <p style={{ fontSize: 11, color: colors.textSecondary, fontWeight: 600, marginBottom: 2 }}>{lang === "ku" ? "لقی کارکردن" : lang === "ar" ? "الفرع" : "Branch"}</p>
                          <p style={{ fontSize: 13, fontWeight: 800, color: colors.text }}>{branch.name[lang] || branch.name.en}</p>
                          <p style={{ fontSize: 11, color: colors.textSecondary }}>{branch.address?.[lang] || branch.address?.en}</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
                {/* Agency row (if no branch) */}
                {agencyBiz && !s?.branchId && (
                  <div onClick={() => { setShowSellerProfile(null); setSelectedBusiness(agencyBiz); setBizProfileTab("posts"); }} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", cursor: "pointer" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 11, background: `${colors.secondary}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{agencyBiz.logo}</div>
                      <div>
                        <p style={{ fontSize: 11, color: colors.textSecondary, fontWeight: 600, marginBottom: 2 }}>{lang === "ku" ? "عقارات" : lang === "ar" ? "الوكالة" : "Agency"}</p>
                        <p style={{ fontSize: 13, fontWeight: 800, color: colors.text }}>{agencyBiz.name[lang] || agencyBiz.name.en}</p>
                      </div>
                    </div>
                    <span style={{ color: colors.textSecondary, fontSize: 14 }}>{isRTL ? "←" : "→"}</span>
                  </div>
                )}
              </div>

              {/* Contact buttons */}
              <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                <button onClick={() => { setShowChat({ id: `staff-${sp.owner}`, userName: sp.owner, propertyTitle: "" }); setShowSellerProfile(null); }}
                  style={{ flex: 1, background: colors.primary, color: "#fff", border: "none", borderRadius: 14, padding: "13px", fontWeight: 800, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "inherit", boxShadow: `0 4px 14px ${colors.primary}35` }}>
                  💬 {lang === "ku" ? "نامە" : lang === "ar" ? "رسالة" : "Message"}
                </button>
                {s?.phone && (
                  <a href={`tel:${s.phone}`} style={{ flex: 1, background: "#22c55e", color: "#fff", border: "none", borderRadius: 14, padding: "13px", fontWeight: 800, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, textDecoration: "none", boxShadow: "0 4px 14px #22c55e35" }}>
                    📞 {lang === "ku" ? "پەیوەندی" : lang === "ar" ? "اتصال" : "Call"}
                  </a>
                )}
              </div>

              {/* Listings */}
              {staffPosts.length > 0 ? (
                <>
                  <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 12, color: colors.text }}>
                    📋 {lang === "ku" ? "پۆستەکانی" : lang === "ar" ? "إعلاناته" : "Listings"}
                  </h3>
                  <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
                    {staffPosts.map(p => (
                      <div key={p.id} onClick={() => { setSelectedProperty(p); setShowSellerProfile(null); }} style={{ display: "flex", gap: 12, padding: 12, borderRadius: 14, background: colors.card, border: `1px solid ${colors.border}`, cursor: "pointer" }}>
                        <div style={{ width: 62, height: 62, borderRadius: 12, background: `${colors.secondary}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>{p.images?.[0] || "🏠"}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 3, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{getPropertyTitle(p)}</p>
                          <p style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>📍 {getLocName(LOCATIONS[p.governorate], lang)}</p>
                          <p style={{ fontSize: 13, fontWeight: 800, color: colors.primary }}>{getPropertyPrice(p)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div style={{ textAlign: "center", padding: "30px 0 20px", color: colors.textSecondary }}>
                  <span style={{ fontSize: 36 }}>📭</span>
                  <p style={{ fontSize: 13, marginTop: 8 }}>{lang === "ku" ? "هیچ پۆستێک نییە" : "No listings yet"}</p>
                </div>
              )}

              {/* Rating */}
              <div style={{ background: colors.card, borderRadius: 16, padding: 16, border: `1px solid ${colors.border}` }}>
                <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
                  ⭐ {lang === "ku" ? "هەڵسەنگاندن بکە" : lang === "ar" ? "قيّم الوسيط" : "Rate & Review"}
                </h3>
                <div style={{ display: "flex", gap: 4, marginBottom: 12, justifyContent: "center" }}>
                  {[1,2,3,4,5].map(star => (
                    <button key={star} onClick={() => setSellerRating(star)} style={{ background: "none", border: "none", fontSize: 32, cursor: "pointer", filter: star <= sellerRating ? "none" : "grayscale(1) opacity(0.2)", transition: "filter 0.15s, transform 0.1s", transform: star === sellerRating ? "scale(1.15)" : "scale(1)" }}>⭐</button>
                  ))}
                </div>
                {sellerRating > 0 && (
                  <>
                    <input value={sellerReviewText} onChange={e => setSellerReviewText(e.target.value)}
                      style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${colors.secondary}`, fontSize: 13, marginBottom: 10, boxSizing: "border-box", background: colors.bg, color: colors.text, outline: "none", fontFamily: "inherit" }}
                      placeholder={lang === "ku" ? "بۆچونت بنووسە..." : lang === "ar" ? "اكتب رأيك..." : "Write your review..."} />
                    <button onClick={() => {
                      setSellerReviews(prev => [...prev, { staffId: sp.owner, user: user?.name || (lang === "ku" ? "میوان" : "Guest"), rating: sellerRating, text: sellerReviewText, date: new Date().toISOString().slice(0,10) }]);
                      setSellerRating(0); setSellerReviewText("");
                      showToast(lang === "ku" ? "سوپاس بۆ هەڵسەنگاندنت! ⭐" : "Thanks for your review!");
                    }} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "none", background: colors.secondary, color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>
                      {lang === "ku" ? "ناردن" : lang === "ar" ? "إرسال" : "Submit"}
                    </button>
                  </>
                )}
                {myReviews.length > 0 && (
                  <div style={{ marginTop: 14, borderTop: `1px solid ${colors.border}`, paddingTop: 12 }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: colors.textSecondary, marginBottom: 10 }}>
                      {lang === "ku" ? "بۆچوونەکان" : "Reviews"} ({myReviews.length})
                    </p>
                    {myReviews.slice(0, 5).map((r, i, arr) => (
                      <div key={i} style={{ padding: "9px 0", borderBottom: i < arr.length - 1 ? `1px solid ${colors.border}` : "none" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                          <span style={{ fontSize: 13, fontWeight: 700 }}>{r.user}</span>
                          <span style={{ fontSize: 11, color: "#F59E0B", fontWeight: 700 }}>{"⭐".repeat(r.rating)} {r.rating}.0</span>
                        </div>
                        {r.text && <p style={{ fontSize: 12, color: colors.textSecondary, lineHeight: 1.5 }}>{r.text}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        );
      })()}
      {showChatList && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 1200, maxWidth: 430, margin: "0 auto", overflowY: "auto", direction: t.dir }}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${colors.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: 20, fontWeight: 800 }}>💬 {lang === "ku" ? "نامەکان" : "Messages"}</h2>
            <button onClick={() => setShowChatList(false)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ padding: "8px 20px 100px" }}>
            {chatList.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40 }}><span style={{ fontSize: 40 }}>💬</span><p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 8 }}>{lang === "ku" ? "هیچ نامەیەک نییە" : "No messages"}</p></div>
            ) : chatList.map(ch => (
              <div key={ch.id} onClick={() => { setShowChat({ id: ch.id, userName: ch.userName, propertyTitle: ch.propertyTitle }); setShowChatList(false); }} style={{
                display: "flex", gap: 12, padding: "14px 0", borderBottom: `1px solid ${colors.border}`, cursor: "pointer",
              }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: `${colors.primary}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: colors.primary, flexShrink: 0 }}>
                  {ch.userName[0]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <p style={{ fontWeight: 700, fontSize: 14 }}>{ch.userName}</p>
                    <span style={{ fontSize: 10, color: colors.textLight }}>{ch.time}</span>
                  </div>
                  <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 1 }}>📋 {ch.propertyTitle}</p>
                  <p style={{ fontSize: 12, color: colors.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }}>{ch.lastMsg}</p>
                </div>
                {ch.unread > 0 && <div style={{ width: 20, height: 20, borderRadius: "50%", background: colors.secondary, color: "#fff", fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, alignSelf: "center" }}>{ch.unread}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chat Conversation */}
      {showChat && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 1250, maxWidth: 430, margin: "0 auto", display: "flex", flexDirection: "column", direction: t.dir }}>
          {/* Chat Header */}
          <div style={{ padding: "14px 16px", background: colors.primary, color: "#fff", display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => { setShowChat(null); setShowChatList(true); }} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 10, width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff" }}><Icons.ArrowLeft /></button>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: 15 }}>{showChat.userName}</p>
              <p style={{ fontSize: 10, opacity: 0.7 }}>📋 {showChat.propertyTitle}</p>
            </div>
          </div>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            {(chatMessages[showChat.id] || [
              { id: 1, from: "other", text: "سڵاو، پرسیارم هەیە دەربارەی ئەم مولکە", time: "10:30" },
              { id: 2, from: "me", text: "سڵاو! بەڵێ فەرمووە", time: "10:32" },
              { id: 3, from: "other", text: "نرخەکە دانوستان دەکرێت؟", time: "10:33" },
            ]).map(msg => (
              <div key={msg.id} style={{ display: "flex", justifyContent: msg.from === "me" ? "flex-start" : "flex-end" }}>
                <div style={{
                  maxWidth: "75%", padding: "10px 14px", borderRadius: 16,
                  background: msg.from === "me" ? colors.primary : colors.card,
                  color: msg.from === "me" ? "#fff" : colors.text,
                  border: msg.from === "me" ? "none" : `1px solid ${colors.border}`,
                  borderBottomLeftRadius: msg.from === "me" ? 4 : 16,
                  borderBottomRightRadius: msg.from === "me" ? 16 : 4,
                }}>
                  <p style={{ fontSize: 14 }}>{msg.text}</p>
                  <p style={{ fontSize: 9, opacity: 0.6, marginTop: 4, textAlign: "left" }}>{msg.time}</p>
                </div>
              </div>
            ))}
          </div>
          {/* Input */}
          <div style={{ padding: "10px 16px", borderTop: `1px solid ${colors.border}`, display: "flex", gap: 8 }}>
            <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => {
              if (e.key === "Enter" && chatInput.trim()) {
                const newMsg = { id: Date.now(), from: "me", text: chatInput.trim(), time: new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }) };
                setChatMessages(prev => ({ ...prev, [showChat.id]: [...(prev[showChat.id] || [{ id: 1, from: "other", text: "سڵاو، پرسیارم هەیە", time: "10:30" }, { id: 2, from: "me", text: "سڵاو! بەڵێ فەرمووە", time: "10:32" }]), newMsg] }));
                setChatInput("");
              }
            }} style={{ flex: 1, padding: "10px 14px", borderRadius: 20, border: `1.5px solid ${colors.border}`, fontSize: 14, outline: "none" }} placeholder={lang === "ku" ? "نامە بنووسە..." : "Type message..."} />
            <button onClick={() => {
              if (chatInput.trim()) {
                const newMsg = { id: Date.now(), from: "me", text: chatInput.trim(), time: new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }) };
                setChatMessages(prev => ({ ...prev, [showChat.id]: [...(prev[showChat.id] || [{ id: 1, from: "other", text: "سڵاو، پرسیارم هەیە", time: "10:30" }, { id: 2, from: "me", text: "سڵاو! بەڵێ فەرمووە", time: "10:32" }]), newMsg] }));
                setChatInput("");
              }
            }} style={{ width: 42, height: 42, borderRadius: "50%", background: colors.primary, border: "none", color: "#fff", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {isRTL ? "←" : "→"}
            </button>
          </div>
        </div>
      )}

      {/* ========== POST STATS MODAL ========== */}
      {showPostStats && (
        <div onClick={() => setShowPostStats(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1200, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: colors.card, borderRadius: 24, padding: 24, width: "100%", maxWidth: 360, direction: t.dir }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, textAlign: "center" }}>📊 {lang === "ku" ? "ئاماری پۆست" : "Post Stats"}</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                { icon: "👁️", label: lang === "ku" ? "بینەر" : "Views", value: Math.floor(Math.random() * 500 + 100), color: colors.primary },
                { icon: "❤️", label: lang === "ku" ? "پاشەکەوت" : "Saved", value: Math.floor(Math.random() * 50 + 5), color: "#EF4444" },
                { icon: "📞", label: lang === "ku" ? "پەیوەندی" : "Calls", value: Math.floor(Math.random() * 20 + 2), color: "#10B981" },
                { icon: "💬", label: lang === "ku" ? "نامە" : "Messages", value: Math.floor(Math.random() * 15 + 1), color: colors.secondary },
              ].map((s, i) => (
                <div key={i} style={{ background: `${s.color}08`, borderRadius: 14, padding: 14, textAlign: "center", border: `1px solid ${s.color}15` }}>
                  <p style={{ fontSize: 22 }}>{s.icon}</p>
                  <p style={{ fontSize: 22, fontWeight: 800, color: s.color, marginTop: 4 }}>{s.value}</p>
                  <p style={{ fontSize: 10, color: colors.textSecondary }}>{s.label}</p>
                </div>
              ))}
            </div>
            {/* Weekly trend */}
            <div style={{ background: `${colors.primary}06`, borderRadius: 14, padding: 14 }}>
              <p style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>📈 {lang === "ku" ? "ئاماری هەفتانە" : "Weekly Trend"}</p>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 60 }}>
                {["شەم", "١شەم", "٢شەم", "٣شەم", "٤شەم", "٥شەم", "جمع"].map((d, i) => {
                  const h = Math.random() * 50 + 10;
                  return (<div key={i} style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ height: h, background: colors.primary, borderRadius: 4, marginBottom: 4 }} />
                    <span style={{ fontSize: 7, color: colors.textLight }}>{d}</span>
                  </div>);
                })}
              </div>
            </div>
            <button onClick={() => setShowPostStats(null)} style={{ ...btnSecondary, width: "100%", marginTop: 12 }}>{lang === "ku" ? "داخستن" : "Close"}</button>
          </div>
        </div>
      )}

      {/* ========== PRICE ALERT MODAL ========== */}
      {showPriceAlertModal && (
        <div onClick={() => setShowPriceAlertModal(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1200, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: colors.card, borderRadius: 20, padding: 24, width: "100%", maxWidth: 340, textAlign: "center", direction: t.dir }}>
            <span style={{ fontSize: 40 }}>🔔</span>
            <h3 style={{ fontSize: 17, fontWeight: 800, marginTop: 8, marginBottom: 6 }}>{lang === "ku" ? "ئاگاداری نرخ" : "Price Alert"}</h3>
            <p style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 16 }}>
              {lang === "ku" ? "ئاگادارت دەکەینەوە کاتێک نرخی ئەم مولکە کەم دەبێتەوە" : "We'll notify you when this property's price drops"}
            </p>
            {priceAlerts.includes(showPriceAlertModal) ? (
              <>
                <div style={{ background: `${colors.success}10`, borderRadius: 12, padding: 12, marginBottom: 12 }}>
                  <p style={{ color: colors.success, fontWeight: 700, fontSize: 13 }}>✅ {lang === "ku" ? "ئاگاداری نرخ چالاکە!" : "Price alert is active!"}</p>
                </div>
                <button onClick={() => { setPriceAlerts(prev => prev.filter(id => id !== showPriceAlertModal)); setShowPriceAlertModal(null); showToast(lang === "ku" ? "ئاگاداری نرخ لابرا" : "Alert removed"); }} style={{ ...btnSecondary, width: "100%" }}>
                  🔕 {lang === "ku" ? "لابردنی ئاگاداری" : "Remove Alert"}
                </button>
              </>
            ) : (
              <button onClick={() => { setPriceAlerts(prev => [...prev, showPriceAlertModal]); setShowPriceAlertModal(null); showToast(lang === "ku" ? "ئاگاداری نرخ چالاک کرا!" : "Price alert set!"); }} style={{ ...btnPrimary, width: "100%", background: colors.secondary }}>
                🔔 {lang === "ku" ? "ئاگادارم بکەرەوە" : "Notify Me"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========== AGENCY STATS DASHBOARD ========== */}
      {showAgencyDashboard && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 1200, maxWidth: 430, margin: "0 auto", overflowY: "auto", direction: t.dir }}>
          <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${colors.border}` }}>
            <h2 style={{ fontSize: 20, fontWeight: 800 }}>📊 {lang === "ku" ? "داشبۆردی ئامار" : "Stats Dashboard"}</h2>
            <button onClick={() => setShowAgencyDashboard(false)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ padding: "16px 20px 100px" }}>
            {/* Overview Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
              {[
                { icon: "👁️", label: lang === "ku" ? "کۆی بینەر" : "Total Views", value: "12,450", color: colors.primary },
                { icon: "❤️", label: lang === "ku" ? "پاشەکەوتکراو" : "Saved", value: "342", color: "#EF4444" },
                { icon: "📞", label: lang === "ku" ? "پەیوەندی" : "Contacts", value: "89", color: "#10B981" },
                { icon: "💬", label: lang === "ku" ? "نامە" : "Messages", value: "156", color: colors.secondary },
              ].map((s, i) => (
                <div key={i} style={{ background: colors.card, borderRadius: 16, padding: 16, textAlign: "center", border: `1px solid ${colors.border}` }}>
                  <span style={{ fontSize: 24 }}>{s.icon}</span>
                  <p style={{ fontSize: 22, fontWeight: 800, color: s.color, marginTop: 6 }}>{s.value}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }}>{s.label}</p>
                </div>
              ))}
            </div>

            {/* Monthly Chart */}
            <div style={{ background: colors.card, borderRadius: 16, padding: 16, marginBottom: 16, border: `1px solid ${colors.border}` }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>📈 {lang === "ku" ? "بینەری مانگانە" : "Monthly Views"}</h3>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 100 }}>
                {[
                  { m: lang === "ku" ? "کا٢" : "Jan", v: 1200 },
                  { m: lang === "ku" ? "شو" : "Feb", v: 2800 },
                  { m: lang === "ku" ? "ئا" : "Mar", v: 4500 },
                  { m: lang === "ku" ? "نی" : "Apr", v: 3200 },
                ].map((d, i) => {
                  const maxV = 4500;
                  const h = Math.max(15, (d.v / maxV) * 85);
                  return (<div key={i} style={{ flex: 1, textAlign: "center" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: colors.primary, marginBottom: 4 }}>{d.v.toLocaleString()}</p>
                    <div style={{ height: h, background: `linear-gradient(180deg, ${colors.primary}, ${colors.primaryLight})`, borderRadius: 6 }} />
                    <p style={{ fontSize: 10, color: colors.textSecondary, marginTop: 4 }}>{d.m}</p>
                  </div>);
                })}
              </div>
            </div>

            {/* Top Posts */}
            <div style={{ background: colors.card, borderRadius: 16, padding: 16, marginBottom: 16, border: `1px solid ${colors.border}` }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>🏆 {lang === "ku" ? "باشترین پۆستەکان" : "Top Posts"}</h3>
              {[
                { title: lang === "ku" ? "خانووێکی ١٨٠ م٢" : "180m² House", views: 890, calls: 12 },
                { title: lang === "ku" ? "شوقەی A1 — Golden Heights" : "Unit A1", views: 1100, calls: 8 },
                { title: lang === "ku" ? "ڤیلای V1 — Park View" : "Villa V1", views: 960, calls: 5 },
              ].map((p, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < 2 ? `1px solid ${colors.border}` : "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 22, height: 22, borderRadius: "50%", background: i === 0 ? "#FFD700" : i === 1 ? "#C0C0C0" : "#CD7F32", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: "#fff" }}>{i + 1}</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{p.title}</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, fontSize: 11, color: colors.textSecondary }}>
                    <span>👁️{p.views}</span>
                    <span>📞{p.calls}</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* ========== FULL SCREEN MAP ========== */}
      {/* ========== PROJECT DETAIL ========== */}
      {selectedProject && selectedProject.id && (
        <ProjectDetail
          proj={selectedProject}
          lang={lang}
          isRTL={isRTL}
          colors={colors}
          t={t}
          projTab={projTab}
          setProjTab={setProjTab}
          projImgIdx={projImgIdx}
          setProjImgIdx={setProjImgIdx}
          onClose={() => setSelectedProject(null)}
          LOCATIONS={LOCATIONS}
          getLocName={getLocName}
          Icons={Icons}
          btnPrimary={btnPrimary}
          onGoToCompany={(companyId) => {
            const biz = SAMPLE_BUSINESSES.find(b => b.id === companyId);
            if (biz) {
              setSelectedProject(null);
              setSelectedBusiness(biz);
              setBizProfileTab("projects");
            }
          }}
        />
      )}

      {showMapView && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 1200, maxWidth: 430, margin: "0 auto", display: "flex", flexDirection: "column", direction: t.dir }}>
          {/* Header */}
          <div style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${colors.border}`, background: colors.card }}>
            <button onClick={() => setShowMapView(false)} style={{ background: `${colors.primary}08`, border: "none", borderRadius: 10, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: colors.primary }}>
              <Icons.ArrowLeft />
            </button>
            <h3 style={{ fontSize: 16, fontWeight: 800 }}>🗺️ {lang === "ku" ? "گەڕان لەسەر نەخشە" : "Search on Map"}</h3>
            <span style={{ fontSize: 12, fontWeight: 700, color: colors.primary }}>📍 {filteredProperties.length}</span>
          </div>

          {/* Map Area */}
          <div style={{ flex: 1, position: "relative", background: "linear-gradient(135deg, #E8F4F8, #D4E6DC, #E8F0D4)", overflow: "hidden" }}>
            {/* Grid */}
            {[1,2,3,4,5,6,7,8].map(i => <div key={`h${i}`} style={{ position: "absolute", top: `${i*11}%`, left: 0, right: 0, height: 1, background: "rgba(0,0,0,0.04)" }} />)}
            {[1,2,3,4,5,6,7,8].map(i => <div key={`v${i}`} style={{ position: "absolute", left: `${i*11}%`, top: 0, bottom: 0, width: 1, background: "rgba(0,0,0,0.04)" }} />)}
            {/* Roads */}
            <div style={{ position: "absolute", top: "45%", left: 0, right: 0, height: 4, background: "rgba(180,160,120,0.2)" }} />
            <div style={{ position: "absolute", left: "40%", top: 0, bottom: 0, width: 4, background: "rgba(180,160,120,0.2)" }} />
            <div style={{ position: "absolute", top: "25%", left: "10%", right: "30%", height: 3, background: "rgba(180,160,120,0.12)", transform: "rotate(-10deg)" }} />
            <div style={{ position: "absolute", top: "65%", left: "25%", right: "10%", height: 3, background: "rgba(180,160,120,0.12)", transform: "rotate(8deg)" }} />

            {/* Governorate Labels */}
            {[
              { key: "erbil", x: 35, y: 30 }, { key: "sulaymaniyah", x: 58, y: 45 },
              { key: "baghdad", x: 40, y: 70 }, { key: "basra", x: 55, y: 88 },
              { key: "kirkuk", x: 45, y: 50 }, { key: "duhok", x: 25, y: 18 },
            ].map(g => LOCATIONS[g.key] && (
              <div key={g.key} style={{ position: "absolute", left: `${g.x}%`, top: `${g.y}%`, transform: "translate(-50%, -50%)", fontSize: 9, color: "rgba(0,0,0,0.2)", fontWeight: 700 }}>
                {getLocName(LOCATIONS[g.key], lang)}
              </div>
            ))}

            {/* Property Pins */}
            {filteredProperties.map((p, i) => {
              const govPos = { erbil: [35, 30], sulaymaniyah: [58, 45], baghdad: [40, 70], basra: [55, 88], kirkuk: [45, 50], duhok: [25, 18], halabja: [68, 40] };
              const base = govPos[p.governorate] || [50, 50];
              const angle = (i * 137.508) * Math.PI / 180;
              const r = 5 + (i % 5) * 3;
              const x = Math.max(5, Math.min(95, base[0] + Math.cos(angle) * r));
              const y = Math.max(5, Math.min(95, base[1] + Math.sin(angle) * r));
              return (
                <div key={p.id} onClick={(e) => { e.stopPropagation(); setSelectedProperty(p); setShowMapView(false); }}
                  style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -100%)", cursor: "pointer", zIndex: 10 }}>
                  <div style={{
                    background: p.boosted ? colors.boost : p.sold ? colors.success : colors.primary,
                    color: "#fff", padding: "4px 8px", borderRadius: 8, fontSize: 10, fontWeight: 800,
                    whiteSpace: "nowrap", boxShadow: "0 2px 8px rgba(0,0,0,0.25)", border: "2px solid #fff",
                    minWidth: 36, textAlign: "center",
                  }}>
                    {p.priceIQD ? `${Math.round(p.priceIQD / 1000000)}M` : "?"}
                    <div style={{ position: "absolute", bottom: -6, left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: `6px solid ${p.boosted ? colors.boost : p.sold ? colors.success : colors.primary}` }} />
                  </div>
                </div>
              );
            })}

            {/* Legend */}
            <div style={{ position: "absolute", bottom: 10, [isRTL ? "right" : "left"]: 10, background: "rgba(255,255,255,0.95)", padding: "8px 12px", borderRadius: 12, display: "flex", gap: 10, fontSize: 10, fontWeight: 600, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: colors.primary }} /> {lang === "ku" ? "ئاسایی" : "Normal"}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: colors.boost }} /> BOOST</span>
              <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: colors.success }} /> {t.sold}</span>
            </div>
          </div>

          {/* Bottom Card List */}
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${colors.border}`, background: colors.card }}>
            <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
              {filteredProperties.slice(0, 10).map(p => (
                <div key={p.id} onClick={() => { setSelectedProperty(p); setShowMapView(false); }} style={{
                  minWidth: 150, background: colors.bg, borderRadius: 12, overflow: "hidden",
                  border: p.boosted ? `1.5px solid ${colors.boost}` : `1px solid ${colors.border}`, cursor: "pointer", flexShrink: 0,
                }}>
                  <div style={{ height: 55, background: `linear-gradient(135deg, ${colors.primary}12, ${colors.secondary}08)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, position: "relative" }}>
                    {p.images?.[0] || "🏠"}
                    {p.boosted && <div style={{ position: "absolute", top: 2, left: 2, background: colors.boost, color: "#fff", padding: "1px 4px", borderRadius: 3, fontSize: 7, fontWeight: 700 }}>⚡</div>}
                    {p.sold && <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontSize: 8, background: colors.success, color: "#fff", padding: "1px 4px", borderRadius: 3, fontWeight: 700 }}>✅</span></div>}
                  </div>
                  <div style={{ padding: "4px 6px" }}>
                    <p style={{ fontSize: 9, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{getPropertyTitle(p)}</p>
                    <p style={{ fontSize: 10, fontWeight: 700, color: colors.primary }}>{getPropertyPrice(p)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========== BRANCH MANAGEMENT ========== */}
      {showAddBranch && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 1200, maxWidth: 430, margin: "0 auto", overflowY: "auto", direction: t.dir }}>
          <div style={{ padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${colors.border}` }}>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>🏢 {lang === "ku" ? "بەڕێوەبردنی لقەکان" : "Manage Branches"}</h2>
            <button onClick={() => setShowAddBranch(false)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ padding: "16px 20px 100px" }}>
            {myBranches.map(br => (
              <div key={br.id} style={{ background: colors.card, borderRadius: 14, padding: 16, marginBottom: 10, border: `1px solid ${colors.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14 }}>🏢 {br.name}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }}>📍 {br.address}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }} dir="ltr">📞 {br.phone}</p>
                </div>
                <button onClick={() => setMyBranches(prev => prev.filter(b => b.id !== br.id))} style={{ background: "#dc262610", color: "#dc2626", border: "none", borderRadius: 8, padding: "6px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>🗑️</button>
              </div>
            ))}
            {/* Add Branch Form */}
            <div style={{ background: `${colors.primary}04`, borderRadius: 14, padding: 16, border: `1px dashed ${colors.primary}30` }}>
              <p style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>➕ {lang === "ku" ? "لقی نوێ" : "New Branch"}</p>
              <input id="brName" placeholder={lang === "ku" ? "ناوی لق" : "Branch name"} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${colors.border}`, fontSize: 13, marginBottom: 8, outline: "none", boxSizing: "border-box" }} />
              <input id="brAddr" placeholder={lang === "ku" ? "ناونیشان" : "Address"} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${colors.border}`, fontSize: 13, marginBottom: 8, outline: "none", boxSizing: "border-box" }} />
              <input id="brPhone" placeholder="+964 7XX XXX XXXX" dir="ltr" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${colors.border}`, fontSize: 13, marginBottom: 8, outline: "none", boxSizing: "border-box" }} />
              {/* Branch Photo */}
              <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{lang === "ku" ? "وێنەی لق:" : "Branch photo:"}</p>
              <label id="brPhotoLabel" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: 80, borderRadius: 12, border: `2px dashed ${colors.border}`, cursor: "pointer", marginBottom: 10, background: `${colors.primary}04`, overflow: "hidden" }}>
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = ev => { const lbl = document.getElementById("brPhotoLabel"); if (lbl) { lbl.style.backgroundImage = `url(${ev.target.result})`; lbl.style.backgroundSize = "cover"; lbl.style.backgroundPosition = "center"; lbl.dataset.photo = ev.target.result; lbl.innerHTML = ""; } };
                    reader.readAsDataURL(file);
                  }
                }} />
                <span style={{ fontSize: 20 }}>📷</span>
                <span style={{ fontSize: 11, color: colors.textSecondary, marginRight: 6, marginLeft: 6 }}>{lang === "ku" ? "وێنەی لق ئەپلۆد بکە" : "Upload branch photo"}</span>
              </label>
              <button onClick={() => {
                const name = document.getElementById("brName")?.value;
                const addr = document.getElementById("brAddr")?.value;
                const phone = document.getElementById("brPhone")?.value;
                const photoLabel = document.getElementById("brPhotoLabel");
                const photo = photoLabel?.dataset?.photo || "";
                if (name) {
                  setMyBranches(prev => [...prev, { id: `mb${Date.now()}`, name, address: addr || "", phone: phone || "", photo }]);
                  document.getElementById("brName").value = "";
                  document.getElementById("brAddr").value = "";
                  document.getElementById("brPhone").value = "";
                  showToast(lang === "ku" ? "لق زیادکرا!" : "Branch added!");
                }
              }} style={{ width: "100%", padding: "10px", borderRadius: 10, background: colors.primary, color: "#fff", border: "none", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                ➕ {lang === "ku" ? "زیادکردن" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== STAFF MANAGEMENT ========== */}
      {showAddStaff && (
        <div style={{ position: "fixed", inset: 0, background: colors.bg, zIndex: 1200, maxWidth: 430, margin: "0 auto", overflowY: "auto", direction: t.dir }}>
          <div style={{ padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${colors.border}` }}>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>👥 {lang === "ku" ? "بەڕێوەبردنی راوێژکارەکان" : "Manage Advisors"}</h2>
            <button onClick={() => setShowAddStaff(false)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ padding: "16px 20px 100px" }}>
            {myStaff.map(s => (
              <div key={s.id} style={{ background: colors.card, borderRadius: 14, padding: 16, marginBottom: 10, border: `1px solid ${colors.border}`, display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ width: 50, height: 50, borderRadius: "50%", background: s.isPhoto ? "transparent" : `${colors.primary}10`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0, border: `2px solid ${colors.border}`, overflow: "hidden", ...(s.isPhoto ? { backgroundImage: `url(${s.avatar})`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }}>{!s.isPhoto && s.avatar}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</p>
                  <p style={{ fontSize: 11, color: colors.textSecondary }}>{s.role}</p>
                  <p style={{ fontSize: 11, color: colors.primary }} dir="ltr">📞 {s.phone}</p>
                </div>
                <button onClick={() => setMyStaff(prev => prev.filter(st => st.id !== s.id))} style={{ background: "#dc262610", color: "#dc2626", border: "none", borderRadius: 8, padding: "6px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>🗑️</button>
              </div>
            ))}
            {/* Add Staff Form */}
            <div style={{ background: `${colors.secondary}04`, borderRadius: 14, padding: 16, border: `1px dashed ${colors.secondary}30` }}>
              <p style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>➕ {lang === "ku" ? "راوێژکاری نوێ" : "New Advisor"}</p>
              <input id="stName" placeholder={lang === "ku" ? "ناو" : "Name"} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${colors.border}`, fontSize: 13, marginBottom: 8, outline: "none", boxSizing: "border-box" }} />
              <input id="stRole" placeholder={lang === "ku" ? "ڕۆڵ (راوێژکار، بەڕێوەبەر...)" : "Role"} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${colors.border}`, fontSize: 13, marginBottom: 8, outline: "none", boxSizing: "border-box" }} />
              <input id="stPhone" placeholder="+964 7XX XXX XXXX" dir="ltr" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${colors.border}`, fontSize: 13, marginBottom: 8, outline: "none", boxSizing: "border-box" }} />
              {/* Photo Upload */}
              <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>{lang === "ku" ? "وێنەی راوێژکار:" : "Advisor photo:"}</p>
              <label id="stPhotoLabel" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 80, height: 80, borderRadius: "50%", border: `2px dashed ${colors.border}`, cursor: "pointer", marginBottom: 10, background: `${colors.primary}04`, overflow: "hidden" }}>
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = ev => { const lbl = document.getElementById("stPhotoLabel"); if (lbl) { lbl.style.backgroundImage = `url(${ev.target.result})`; lbl.style.backgroundSize = "cover"; lbl.style.backgroundPosition = "center"; lbl.dataset.photo = ev.target.result; lbl.innerHTML = ""; } };
                    reader.readAsDataURL(file);
                  }
                }} />
                <span style={{ fontSize: 24 }}>📷</span>
                <span style={{ fontSize: 9, color: colors.textSecondary }}>{lang === "ku" ? "ئەپلۆد" : "Upload"}</span>
              </label>
              <button onClick={() => {
                const name = document.getElementById("stName")?.value;
                const role = document.getElementById("stRole")?.value;
                const phone = document.getElementById("stPhone")?.value;
                const photoLabel = document.getElementById("stPhotoLabel");
                const photo = photoLabel?.dataset?.photo || "";
                if (name && phone) {
                  setMyStaff(prev => [...prev, { id: `ms${Date.now()}`, name, role: role || "", phone, avatar: photo || "👤", isPhoto: !!photo }]);
                  document.getElementById("stName").value = "";
                  document.getElementById("stRole").value = "";
                  document.getElementById("stPhone").value = "";
                  if (photoLabel) { photoLabel.style.backgroundImage = ""; photoLabel.dataset.photo = ""; photoLabel.innerHTML = '<span style="font-size:24px">📷</span><span style="font-size:9px">ئەپلۆد</span>'; }
                  showToast(lang === "ku" ? "راوێژکار زیادکرا!" : "Advisor added!");
                }
              }} style={{ width: "100%", padding: "10px", borderRadius: 10, background: colors.secondary, color: "#fff", border: "none", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                ➕ {lang === "ku" ? "زیادکردن" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
