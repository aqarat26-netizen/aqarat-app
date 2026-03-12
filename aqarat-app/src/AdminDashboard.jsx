import { useState, useMemo, useEffect, useCallback } from "react";

const getBridge = () => window.AQARAT_BRIDGE || null;

const FALLBACK_DB = {
  users: [
    { id: 1, name: "ئاحمەد محمد", email: "ahmed@mail.com", phone: "+964 750 111 2222", governorate: "erbil", plan: "free", registeredAt: "2026-01-15", verified: true },
    { id: 2, name: "سارا عەلی", email: "sara@mail.com", phone: "+964 770 333 4444", governorate: "sulaymaniyah", plan: "boost", registeredAt: "2026-01-20", verified: true },
    { id: 3, name: "کاروان عومەر", email: "karwan@mail.com", phone: "+964 751 555 6666", governorate: "duhok", plan: "pro", registeredAt: "2026-02-01", verified: true },
    { id: 4, name: "نازدار حسێن", email: "nazdar@mail.com", phone: "+964 750 777 8888", governorate: "kirkuk", plan: "free", registeredAt: "2026-02-10", verified: false },
    { id: 5, name: "عەلی حەسەن", email: "ali@mail.com", phone: "+964 780 999 0000", governorate: "baghdad", plan: "boost", registeredAt: "2026-02-15", verified: true },
  ],
  agencies: [
    { id: 101, name: "عقاراتی هەولێر", phone: "+964 750 100 2000", governorate: "erbil", street: "١٠٠ مەتری", status: "pending", plan: "none", license: true, logo: true, registeredAt: "2026-02-20", posts: 0 },
    { id: 102, name: "عقاراتی سلێمانی", phone: "+964 770 300 4000", governorate: "sulaymaniyah", street: "سالم ستریت", status: "approved", plan: "standard", planExpiry: "2026-04-20", license: true, logo: true, registeredAt: "2026-01-25", posts: 8 },
    { id: 103, name: "عقاراتی دهۆک", phone: "+964 751 500 6000", governorate: "duhok", street: "نەوڕۆز", status: "pending", plan: "none", license: true, logo: false, registeredAt: "2026-02-28", posts: 0 },
    { id: 104, name: "عقاراتی کەرکووک", phone: "+964 770 700 8000", governorate: "kirkuk", street: "شۆڕجا", status: "approved", plan: "agencyPro", planExpiry: "2026-04-01", license: true, logo: true, registeredAt: "2026-02-05", posts: 22 },
    { id: 105, name: "عقاراتی بەسرە", phone: "+964 770 800 9000", governorate: "basra", street: "عەشار", status: "approved", plan: "standard", planExpiry: "2026-02-28", license: true, logo: true, registeredAt: "2026-01-10", posts: 5 },
  ],
  companies: [
    { id: 201, name: "کۆمپانیای دامۆ", phone: "+964 750 550 6600", governorate: "erbil", street: "گوڵان", website: "damo.iq", status: "approved", plan: "company", planExpiry: "2026-04-15", license: true, logo: true, registeredAt: "2026-01-10", projects: 3 },
    { id: 202, name: "کۆمپانیای ئاشتی", phone: "+964 770 770 8800", governorate: "sulaymaniyah", street: "باخی شاری", website: "ashti.iq", status: "pending", plan: "none", license: true, logo: true, registeredAt: "2026-02-25", projects: 0 },
    { id: 203, name: "کۆمپانیای نەوڕۆز", phone: "+964 751 990 0000", governorate: "duhok", street: "ماسیکی", website: "", status: "approved", plan: "company", planExpiry: "2026-02-15", license: true, logo: true, registeredAt: "2026-01-20", projects: 1 },
    { id: 204, name: "کۆمپانیای شاری من", phone: "+964 780 111 3333", governorate: "baghdad", street: "المنصور", website: "mycity.iq", status: "rejected", plan: "none", license: false, logo: true, registeredAt: "2026-02-18", projects: 0 },
  ],
  transactions: [
    { id: 1, userType: "personal", userName: "سارا عەلی", planType: "boost", planName: "بووست ٣ ڕۆژ", amount: 2000, date: "2026-02-20" },
    { id: 2, userType: "personal", userName: "کاروان عومەر", planType: "pro", planName: "پێشکەوتوو", amount: 20000, date: "2026-02-22" },
    { id: 3, userType: "personal", userName: "عەلی حەسەن", planType: "boost", planName: "بووست ٧ ڕۆژ", amount: 5000, date: "2026-02-25" },
    { id: 4, userType: "agency", userName: "عقاراتی سلێمانی", planType: "standard", planName: "ستاندارد عقارات", amount: 25000, date: "2026-02-20" },
    { id: 5, userType: "agency", userName: "عقاراتی کەرکووک", planType: "agencyPro", planName: "پێشکەوتووی عقارات", amount: 75000, date: "2026-03-01" },
    { id: 6, userType: "company", userName: "کۆمپانیای دامۆ", planType: "company", planName: "کۆمپانیا", amount: 200000, date: "2026-02-15" },
    { id: 7, userType: "company", userName: "کۆمپانیای نەوڕۆز", planType: "company", planName: "کۆمپانیا", amount: 200000, date: "2026-02-18" },
    { id: 8, userType: "personal", userName: "سارا عەلی", planType: "boost", planName: "بووست ٢٠ ڕۆژ", amount: 10000, date: "2026-03-01" },
    { id: 9, userType: "agency", userName: "عقاراتی سلێمانی", planType: "standard", planName: "ستاندارد عقارات", amount: 25000, date: "2026-01-20" },
    { id: 10, userType: "company", userName: "کۆمپانیای دامۆ", planType: "company", planName: "کۆمپانیا", amount: 200000, date: "2026-01-10" },
  ],
  posts: [
    { id: 1, userName: "ئاحمەد محمد", type: "شوقە", governorate: "erbil", plan: "free", status: "active", expiryDate: "2026-03-20" },
    { id: 2, userName: "سارا عەلی", type: "خانوو", governorate: "sulaymaniyah", plan: "boost", status: "active", boosted: true, expiryDate: "2026-03-25" },
    { id: 3, userName: "کاروان عومەر", type: "ڤیلا", governorate: "duhok", plan: "pro", status: "active", expiryDate: "2026-03-22" },
    { id: 4, userName: "عقاراتی سلێمانی", type: "شوقە", governorate: "sulaymaniyah", plan: "standard", status: "active", expiryDate: "2026-03-20" },
    { id: 5, userName: "عقاراتی کەرکووک", type: "زەوی", governorate: "kirkuk", plan: "agencyPro", status: "active", expiryDate: "2026-04-01" },
    { id: 6, userName: "کۆمپانیای دامۆ", type: "پرۆژە", governorate: "erbil", plan: "company", status: "active", expiryDate: "2026-04-15" },
    { id: 7, userName: "عەلی حەسەن", type: "بازرگانی", governorate: "baghdad", plan: "boost", status: "expired", expiryDate: "2026-02-25" },
  ],
  reports: [
    { id: 1, postId: 1, postTitle: "شوقەیەکی ٣ ژوورە لە هەولێر", reporter: "سارا عەلی", reason: "fake", details: "زانیاری ساختەیە", date: "2026-03-05", status: "pending" },
    { id: 2, postId: 7, postTitle: "دوکانێکی بازرگانی لە بەغداد", reporter: "نازدار حسێن", reason: "wrongPrice", details: "نرخەکە زۆر جیاوازە", date: "2026-03-03", status: "pending" },
    { id: 3, postId: 2, postTitle: "خانووێکی ٢٥٠ م٢ لە سلێمانی", reporter: "عەلی حەسەن", reason: "duplicate", details: "", date: "2026-02-28", status: "resolved" },
    { id: 4, postId: 4, postTitle: "شوقەیەک لە سلێمانی", reporter: "ئاحمەد محمد", reason: "scam", details: "فێڵە", date: "2026-03-07", status: "pending" },
  ],
};

const gov = { erbil: "هەولێر", sulaymaniyah: "سلێمانی", duhok: "دهۆک", kirkuk: "کەرکووک", baghdad: "بەغداد", basra: "بەسرە", halabja: "هەڵەبجە" };
const planL = { free: "خۆڕایی", boost: "بووست", pro: "پرۆ", standard: "ستاندارد عقارات", agencyPro: "پێشکەوتووی عقارات", company: "کۆمپانیا", none: "—" };
const statusL = { active: "چالاک", approved: "ئەپرووڤ", pending: "چاوەڕوان", rejected: "ڕەتکراو", expired: "بەسەرچوو" };
const planC = { free: "#94A3B8", boost: "#F59E0B", pro: "#8B5CF6", standard: "#0EA5E9", agencyPro: "#D97706", company: "#10B981", none: "#CBD5E1" };
const statusC = { active: "#10B981", approved: "#10B981", pending: "#F59E0B", rejected: "#EF4444", expired: "#94A3B8" };
const fmt = (n) => n.toLocaleString("en");

function Badge(props) {
  var color = props.color; var children = props.children;
  return (
    <span style={{ display: "inline-block", background: color + "20", color: color, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
      {children}
    </span>
  );
}

function SettingsTab(props) {
  var settings = props.settings; var settingsSaved = props.settingsSaved; var saveSettings = props.saveSettings;
  const [draft, setDraft] = useState(settings);
  const [sLang, setSLang] = useState("ku");
  const inp = { width: "100%", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "9px 12px", fontSize: 13, outline: "none", fontFamily: "inherit", boxSizing: "border-box" };
  const lbl = { fontSize: 11, color: "#64748B", marginBottom: 4, fontWeight: 600, display: "block" };
  const sec = { background: "#fff", borderRadius: 16, padding: 20, marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" };
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800 }}>رێکخستنەکان</h2>
        {settingsSaved ? <span style={{ fontSize: 12, color: "#10B981", fontWeight: 700, background: "#ECFDF5", padding: "4px 12px", borderRadius: 20 }}>پاشەکەوتکرا</span> : null}
      </div>
      <div style={sec}>
        <p style={{ fontWeight: 800, fontSize: 15, marginBottom: 14, color: "#2B3A5C" }}>زانیاری پەیوەندی</p>
        <div style={{ display: "grid", gap: 10 }}>
          {[{ key: "contactPhone", label: "تەلەفۆن" }, { key: "contactWhatsApp", label: "واتساپ" }, { key: "contactEmail", label: "ئیمەیڵ" }].map(function(item) {
            return (
              <div key={item.key}>
                <label style={lbl}>{item.label}</label>
                <input value={draft[item.key] || ""} onChange={function(e) { var v = e.target.value; setDraft(function(p) { return Object.assign({}, p, { [item.key]: v }); }); }} style={inp} dir="ltr" />
              </div>
            );
          })}
        </div>
      </div>
      <div style={sec}>
        <p style={{ fontWeight: 800, fontSize: 15, marginBottom: 14, color: "#2B3A5C" }}>نرخی پلانەکان (IQD)</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[
            { key: "boost3", label: "بووست ٣ ڕۆژ" }, { key: "boost7", label: "بووست ٧ ڕۆژ" },
            { key: "boost20", label: "بووست ٢٠ ڕۆژ" }, { key: "pro", label: "پرۆ" },
            { key: "standard", label: "ستاندارد" }, { key: "agencyPro", label: "ئەیجێنسی پرۆ" },
            { key: "company", label: "کۆمپانیا" },
          ].map(function(item) {
            return (
              <div key={item.key}>
                <label style={lbl}>{item.label}</label>
                <input type="number" value={(draft.prices && draft.prices[item.key]) || 0} onChange={function(e) { var v = Number(e.target.value) || 0; setDraft(function(p) { return Object.assign({}, p, { prices: Object.assign({}, p.prices, { [item.key]: v }) }); }); }} style={Object.assign({}, inp, { fontFamily: "monospace" })} dir="ltr" />
              </div>
            );
          })}
        </div>
      </div>
      <div style={sec}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <p style={{ fontWeight: 800, fontSize: 15, color: "#2B3A5C" }}>مەرجەکان</p>
          <div style={{ display: "flex", gap: 5 }}>
            {["ku", "ar", "en"].map(function(l) {
              return <button key={l} onClick={function() { setSLang(l); }} style={{ padding: "3px 10px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700, background: sLang === l ? "#2B3A5C" : "#F1F5F9", color: sLang === l ? "#fff" : "#64748B" }}>{l.toUpperCase()}</button>;
            })}
          </div>
        </div>
        <textarea value={(draft.terms && draft.terms[sLang]) || ""} onChange={function(e) { var v = e.target.value; setDraft(function(p) { return Object.assign({}, p, { terms: Object.assign({}, p.terms, { [sLang]: v }) }); }); }} style={Object.assign({}, inp, { minHeight: 160, resize: "vertical", lineHeight: 1.8 })} />
      </div>
      <button onClick={function() { saveSettings(draft); }} style={{ width: "100%", background: "linear-gradient(135deg, #2B3A5C, #4A6FA5)", color: "#fff", border: "none", borderRadius: 14, padding: 14, fontWeight: 800, fontSize: 15, cursor: "pointer", marginBottom: 20 }}>
        ناردن بۆ ئەپلیکەیشن
      </button>
    </div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [bridgeConnected, setBridgeConnected] = useState(false);
  const [liveStats, setLiveStats] = useState(null);
  const [agencies, setAgencies] = useState(FALLBACK_DB.agencies);
  const [companies, setCompanies] = useState(FALLBACK_DB.companies);
  const [posts, setPosts] = useState(FALLBACK_DB.posts);
  const [reports, setReports] = useState(FALLBACK_DB.reports);
  const [modal, setModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [planPick, setPlanPick] = useState("");
  const [agencyFilter, setAgencyFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [slides, setSlides] = useState([
    { id: "fs1", image: "🏙️", title: "White Towers", subtitle: "سلێمانی — ٢٤٠ یەکە", projectId: "proj1", bgColor: "#1a3a5c" },
    { id: "fs2", image: "🏗️", title: "Titanic Towers", subtitle: "هەولێر — ١٨٠ یەکە", projectId: "proj2", bgColor: "#2d4a1e" },
    { id: "fs3", image: "🌆", title: "Golden Hills", subtitle: "هەولێر — ڤیلا لوکس", projectId: "proj4", bgColor: "#4a2d0a" },
  ]);
  const [slideForm, setSlideForm] = useState({ image: "🏠", title: "", subtitle: "", projectId: "", bgColor: "#1a3a5c" });
  const [editSlideId, setEditSlideId] = useState(null);
  const [settings, setSettings] = useState({
    contactPhone: "+964 750 000 0000", contactEmail: "info@aqarat.iq", contactWhatsApp: "+964 750 000 0000",
    prices: { boost3: 2000, boost7: 5000, boost20: 10000, pro: 20000, standard: 25000, agencyPro: 75000, company: 500000 },
    terms: {
      ku: "١. بەکارهێنەر پێویستە زانیاری ڕاست بنووسێت.\n٢. بڵاوکردنەوەی پۆستی ساختە قەدەغەیە.\n٣. عقارات مافی سڕینەوەی هەر پۆستێکی نالەبار هەیە.",
      ar: "١. يجب على المستخدم تقديم معلومات صحيحة.\n٢. يحظر نشر إعلانات مزيفة.\n٣. لعقارات الحق في حذف أي إعلان مخالف.",
      en: "1. Users must provide accurate information.\n2. Fake listings are prohibited.\n3. AQARAT may remove violating listings.",
    },
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  const saveSettings = function(updated) {
    setSettings(updated);
    if (window.__AQARAT_SETTINGS) window.__AQARAT_SETTINGS(updated);
    window.dispatchEvent(new CustomEvent("aqarat-settings-update", { detail: updated }));
    setSettingsSaved(true);
    setTimeout(function() { setSettingsSaved(false); }, 2500);
  };

  const pushSlidesToApp = function(sl) {
    if (window.__AQARAT_UPDATE_SLIDES) window.__AQARAT_UPDATE_SLIDES(sl);
    window.dispatchEvent(new CustomEvent("aqarat-slides-update", { detail: sl }));
  };

  const saveSlide = function() {
    if (!slideForm.title) return;
    var updated;
    if (editSlideId) {
      updated = slides.map(function(s) { return s.id === editSlideId ? Object.assign({}, s, slideForm) : s; });
      setEditSlideId(null);
    } else {
      updated = slides.concat([Object.assign({}, slideForm, { id: "fs" + Date.now() })]);
    }
    setSlides(updated);
    pushSlidesToApp(updated);
    setSlideForm({ image: "🏠", title: "", subtitle: "", projectId: "", bgColor: "#1a3a5c" });
  };

  const removeSlide = function(id) {
    var u = slides.filter(function(s) { return s.id !== id; });
    setSlides(u);
    pushSlidesToApp(u);
  };

  const startEditSlide = function(s) {
    setEditSlideId(s.id);
    setSlideForm({ image: s.image, title: s.title, subtitle: s.subtitle, projectId: s.projectId, bgColor: s.bgColor });
  };

  const moveSlide = function(i, dir) {
    var a = slides.slice();
    var j = i + dir;
    if (j < 0 || j >= a.length) return;
    var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    setSlides(a);
    pushSlidesToApp(a);
  };

  useEffect(function() {
    var tryConnect = function() {
      var b = getBridge();
      if (b && b._ready) {
        setBridgeConnected(true);
        setLiveStats(b.getStats());
      }
    };
    tryConnect();
    var handler = function(e) { setBridgeConnected(true); if (e.detail) setLiveStats(e.detail); tryConnect(); };
    window.addEventListener("aqarat-bridge-update", handler);
    var interval = setInterval(tryConnect, 3000);
    return function() { clearInterval(interval); window.removeEventListener("aqarat-bridge-update", handler); };
  }, []);

  const bridgeDeletePost = useCallback(function(postId) {
    var b = getBridge(); if (b) b.deletePost(postId);
    setPosts(function(p) { return p.filter(function(x) { return x.id !== postId; }); });
  }, []);

  const nowMs = Date.now();
  const totalRev = FALLBACK_DB.transactions.reduce(function(s, t) { return s + t.amount; }, 0);

  const revByType = useMemo(function() {
    var r = { personal: 0, agency: 0, company: 0 };
    FALLBACK_DB.transactions.forEach(function(t) { r[t.userType] += t.amount; });
    return r;
  }, []);

  const revByPlan = useMemo(function() {
    var r = {};
    FALLBACK_DB.transactions.forEach(function(t) { r[t.planType] = (r[t.planType] || 0) + t.amount; });
    return r;
  }, []);

  const monthly = useMemo(function() {
    var r = {};
    FALLBACK_DB.transactions.forEach(function(t) { var m = t.date.slice(0, 7); r[m] = (r[m] || 0) + t.amount; });
    return Object.entries(r).sort();
  }, []);

  const pA = agencies.filter(function(a) { return a.status === "pending"; }).length;
  const pC = companies.filter(function(c) { return c.status === "pending"; }).length;
  const pR = reports.filter(function(r) { return r.status === "pending"; }).length;

  const aPending = agencies.filter(function(a) { return a.status === "pending"; });
  const aActive = agencies.filter(function(a) { return a.status === "approved" && a.planExpiry && (new Date(a.planExpiry).getTime() - nowMs > 0); });
  const aExpired = agencies.filter(function(a) { return a.status === "approved" && a.planExpiry && (new Date(a.planExpiry).getTime() - nowMs <= 0); });
  const aRejected = agencies.filter(function(a) { return a.status === "rejected"; });

  const cPending = companies.filter(function(c) { return c.status === "pending"; });
  const cActive = companies.filter(function(c) { return c.status === "approved" && c.planExpiry && (new Date(c.planExpiry).getTime() - nowMs > 0); });
  const cExpired = companies.filter(function(c) { return c.status === "approved" && c.planExpiry && (new Date(c.planExpiry).getTime() - nowMs <= 0); });
  const cRejected = companies.filter(function(c) { return c.status === "rejected"; });

  function approve(type, id, plan) {
    if (type === "agency") setAgencies(function(p) { return p.map(function(a) { return a.id === id ? Object.assign({}, a, { status: "approved", plan: plan }) : a; }); });
    else setCompanies(function(p) { return p.map(function(c) { return c.id === id ? Object.assign({}, c, { status: "approved", plan: plan }) : c; }); });
    setModal(null); setPlanPick("");
  }

  function rejectBiz(type, id) {
    if (type === "agency") setAgencies(function(p) { return p.map(function(a) { return a.id === id ? Object.assign({}, a, { status: "rejected" }) : a; }); });
    else setCompanies(function(p) { return p.map(function(c) { return c.id === id ? Object.assign({}, c, { status: "rejected" }) : c; }); });
  }

  const card = { background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" };

  const tabs = [
    { key: "overview", label: "ئەنەلایز", icon: "📊" },
    { key: "users", label: "بەکارهێنەران", icon: "👤" },
    { key: "agencies", label: "عقاراتەکان", icon: "🏠", b: pA },
    { key: "companies", label: "کۆمپانیاکان", icon: "🏗️", b: pC },
    { key: "transactions", label: "مامەڵەکان", icon: "💰" },
    { key: "posts", label: "پۆستەکان", icon: "📋" },
    { key: "reports", label: "ڕاپۆرتەکان", icon: "🚩", b: pR },
    { key: "slides", label: "سلایدەکان", icon: "🖼️" },
    { key: "settings", label: "رێکخستن", icon: "⚙️" },
  ];

  function BizCard(props) {
    var item = props.item; var type = props.type;
    var isPending = item.status === "pending";
    var isRejected = item.status === "rejected";
    var borderVal = isPending ? "2px solid #FDE68A" : isRejected ? "2px solid #FCA5A5" : "1px solid #E2E8F0";
    var bgVal = isPending ? "#FFFBEB" : isRejected ? "#FEF2F2" : "#fff";
    return (
      <div style={{ border: borderVal, borderRadius: 14, padding: 16, background: bgVal, marginBottom: 2 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{item.name}</p>
            <p style={{ fontSize: 12, color: "#64748B" }}>{gov[item.governorate]} — {item.street}</p>
            <p style={{ fontSize: 12, color: "#64748B" }} dir="ltr">{item.phone}</p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <Badge color={statusC[item.status]}>{statusL[item.status]}</Badge>
            <Badge color={planC[item.plan]}>{planL[item.plan]}</Badge>
          </div>
        </div>
        {isPending ? <div style={{ background: "#FEF3C7", borderRadius: 8, padding: "6px 12px", marginTop: 8, fontSize: 11, color: "#92400E", fontWeight: 600 }}>ناتوانێت پۆست بکات — چاوەڕوانی ئەپرووڤ</div> : null}
        {isRejected ? <div style={{ background: "#FEE2E2", borderRadius: 8, padding: "6px 12px", marginTop: 8, fontSize: 11, color: "#DC2626", fontWeight: 600 }}>ئەکاونت ڕەتکراوەتەوە</div> : null}
        <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
          {isPending ? (
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={function() { setModal(Object.assign({ type: type }, item)); setPlanPick(""); }} style={{ background: "#10B981", color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>ئەپرووڤ</button>
              <button onClick={function() { rejectBiz(type, item.id); }} style={{ background: "#FEE2E2", color: "#DC2626", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>ڕەتکردن</button>
            </div>
          ) : null}
          {item.status === "approved" ? (
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={function() { setModal(Object.assign({ type: type }, item)); setPlanPick(""); }} style={{ background: "#EEF2FF", color: "#4F46E5", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>پلان بگۆڕە</button>
              <button onClick={function() { rejectBiz(type, item.id); }} style={{ background: "#FEE2E2", color: "#DC2626", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>هەڵپەسێرێندن</button>
            </div>
          ) : null}
          {isRejected ? (
            <button onClick={function() { setModal(Object.assign({ type: type }, item)); setPlanPick(""); }} style={{ background: "#10B981", color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>ئەپرووڤکردنەوە</button>
          ) : null}
        </div>
      </div>
    );
  }

  function BizSection(props) {
    var title = props.title; var color = props.color; var items = props.items; var type = props.type;
    return (
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10, color: color }}>
          {title} ({items.length})
        </h3>
        <div style={{ display: "grid", gap: 10 }}>
          {items.map(function(item) { return <BizCard key={item.id} item={item} type={type} />; })}
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "#F1F5F9", minHeight: "100vh", direction: "rtl", fontFamily: "'Noto Sans Arabic', -apple-system, sans-serif", color: "#1E293B" }}>
      <div style={{ background: "#fff", borderBottom: "1px solid #E2E8F0", padding: "12px 20px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #2B3A5C, #4A6FA5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontSize: 9, fontWeight: 800 }}>عقارات</span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 800, color: "#2B3A5C" }}>AQARAT Admin</span>
            <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 6, background: bridgeConnected ? "#DCFCE7" : "#FEF3C7", color: bridgeConnected ? "#166534" : "#92400E" }}>
              {bridgeConnected ? "لایڤ" : "ئۆفلاین"}
            </span>
          </div>
          {(pA + pC + pR) > 0 ? (
            <div style={{ background: "#FEF3C7", color: "#92400E", padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
              {pA + pC + pR} داواکاری
            </div>
          ) : null}
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "16px 16px 60px" }}>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 18, paddingBottom: 4 }}>
          {tabs.map(function(t) {
            var isActive = tab === t.key;
            return (
              <button key={t.key} onClick={function() { setTab(t.key); }} style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 16px", borderRadius: 12, border: "none", cursor: "pointer", whiteSpace: "nowrap", background: isActive ? "#2B3A5C" : "#fff", color: isActive ? "#fff" : "#64748B", fontSize: 13, fontWeight: 600, flexShrink: 0 }}>
                <span>{t.icon}</span>
                {t.label}
                {t.b > 0 ? <span style={{ background: "#EF4444", color: "#fff", borderRadius: 10, padding: "1px 6px", fontSize: 10, fontWeight: 700 }}>{t.b}</span> : null}
              </button>
            );
          })}
        </div>

        {tab === "overview" ? (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 18 }}>
              {[
                { label: "داهاتی گشتی", value: fmt(totalRev), unit: "IQD", color: "#10B981", bg: "#ECFDF5" },
                { label: "بەکارهێنەران", value: FALLBACK_DB.users.length, unit: "کەس", color: "#6366F1", bg: "#EEF2FF" },
                { label: "عقارات", value: agencies.length, unit: pA + " چاوەڕوان", color: "#0EA5E9", bg: "#F0F9FF" },
                { label: "کۆمپانیا", value: companies.length, unit: pC + " چاوەڕوان", color: "#F59E0B", bg: "#FFFBEB" },
                { label: "پۆستەکان", value: posts.length, unit: posts.filter(function(p) { return p.status === "active"; }).length + " چالاک", color: "#8B5CF6", bg: "#F5F3FF" },
                { label: "ڕاپۆرت", value: reports.length, unit: pR + " چاوەڕوان", color: "#EF4444", bg: "#FEF2F2" },
              ].map(function(s, i) {
                return (
                  <div key={i} style={{ background: s.bg, borderRadius: 14, padding: 14 }}>
                    <p style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>{s.label}</p>
                    <p style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</p>
                    <p style={{ fontSize: 10, color: "#94A3B8" }}>{s.unit}</p>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
              <div style={card}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>داهات بەپێی جۆر</h3>
                {[
                  { label: "کەسی", amount: revByType.personal, color: "#6366F1" },
                  { label: "عقارات", amount: revByType.agency, color: "#0EA5E9" },
                  { label: "کۆمپانیا", amount: revByType.company, color: "#10B981" },
                ].map(function(r, i) {
                  var pct = totalRev > 0 ? Math.round(r.amount / totalRev * 100) : 0;
                  return (
                    <div key={i} style={{ marginBottom: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{r.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: r.color }}>{fmt(r.amount)} ({pct}%)</span>
                      </div>
                      <div style={{ height: 7, background: "#F1F5F9", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ width: pct + "%", height: "100%", background: r.color, borderRadius: 4 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={card}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>داهاتی مانگانە</h3>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 120 }}>
                  {monthly.map(function(entry, i) {
                    var maxVal = Math.max.apply(null, monthly.map(function(x) { return x[1]; }));
                    var h = maxVal > 0 ? Math.max(20, (entry[1] / maxVal) * 100) : 20;
                    var ml = { "2026-01": "کانوون", "2026-02": "شوبات", "2026-03": "ئازار" };
                    return (
                      <div key={i} style={{ flex: 1, textAlign: "center" }}>
                        <p style={{ fontSize: 9, fontWeight: 700, color: "#2B3A5C", marginBottom: 4 }}>{fmt(entry[1])}</p>
                        <div style={{ height: h, borderRadius: 6, background: "linear-gradient(180deg, #2B3A5C, #4A6FA5)" }} />
                        <p style={{ fontSize: 9, color: "#64748B", marginTop: 4 }}>{ml[entry[0]] || entry[0]}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "users" ? (
          <div style={card}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>بەکارهێنەران ({FALLBACK_DB.users.length})</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 500 }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #F1F5F9" }}>
                    {["ناو", "ئیمەیڵ", "پارێزگا", "پلان", "ڤێریفای"].map(function(h, i) {
                      return <th key={i} style={{ padding: "10px 12px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textAlign: "right" }}>{h}</th>;
                    })}
                  </tr>
                </thead>
                <tbody>
                  {FALLBACK_DB.users.map(function(u) {
                    return (
                      <tr key={u.id} style={{ borderBottom: "1px solid #F8FAFC" }}>
                        <td style={{ padding: 12, fontSize: 13, fontWeight: 600 }}>{u.name}</td>
                        <td style={{ padding: 12, fontSize: 12, color: "#64748B", direction: "ltr" }}>{u.email}</td>
                        <td style={{ padding: 12 }}><Badge color="#0EA5E9">{gov[u.governorate]}</Badge></td>
                        <td style={{ padding: 12 }}><Badge color={planC[u.plan]}>{planL[u.plan]}</Badge></td>
                        <td style={{ padding: 12 }}>{u.verified ? <Badge color="#10B981">✓</Badge> : <Badge color="#EF4444">✗</Badge>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {tab === "agencies" ? (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {[
                { key: "pending", label: "چاوەڕوان", count: aPending.length, color: "#F59E0B" },
                { key: "active", label: "ئەکتیڤ", count: aActive.length, color: "#10B981" },
                { key: "expired", label: "ئیکسپایەر", count: aExpired.length, color: "#EF4444" },
                { key: "all", label: "هەمووی", count: agencies.length, color: "#2B3A5C" },
              ].map(function(s, i) {
                var isSelected = agencyFilter === s.key;
                return (
                  <div key={i} onClick={function() { setAgencyFilter(s.key); }} style={{ flex: 1, background: isSelected ? s.color + "15" : s.color + "08", borderRadius: 12, padding: 10, textAlign: "center", cursor: "pointer", border: isSelected ? "2px solid " + s.color : "1px solid " + s.color + "20" }}>
                    <p style={{ fontSize: 16, fontWeight: 800, color: s.color }}>{s.count}</p>
                    <p style={{ fontSize: 10, color: "#64748B" }}>{s.label}</p>
                  </div>
                );
              })}
            </div>
            {agencyFilter === "all" || agencyFilter === "pending" ? <BizSection title="چاوەڕوان" color="#F59E0B" items={aPending} type="agency" /> : null}
            {agencyFilter === "all" || agencyFilter === "active" ? <BizSection title="ئەکتیڤ" color="#10B981" items={aActive} type="agency" /> : null}
            {agencyFilter === "all" || agencyFilter === "expired" ? <BizSection title="ئیکسپایەر" color="#EF4444" items={aExpired} type="agency" /> : null}
            {agencyFilter === "all" ? <BizSection title="ڕەتکراو" color="#94A3B8" items={aRejected} type="agency" /> : null}
          </div>
        ) : null}

        {tab === "companies" ? (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {[
                { key: "pending", label: "چاوەڕوان", count: cPending.length, color: "#F59E0B" },
                { key: "active", label: "ئەکتیڤ", count: cActive.length, color: "#10B981" },
                { key: "expired", label: "ئیکسپایەر", count: cExpired.length, color: "#EF4444" },
                { key: "all", label: "هەمووی", count: companies.length, color: "#2B3A5C" },
              ].map(function(s, i) {
                var isSelected = companyFilter === s.key;
                return (
                  <div key={i} onClick={function() { setCompanyFilter(s.key); }} style={{ flex: 1, background: isSelected ? s.color + "15" : s.color + "08", borderRadius: 12, padding: 10, textAlign: "center", cursor: "pointer", border: isSelected ? "2px solid " + s.color : "1px solid " + s.color + "20" }}>
                    <p style={{ fontSize: 16, fontWeight: 800, color: s.color }}>{s.count}</p>
                    <p style={{ fontSize: 10, color: "#64748B" }}>{s.label}</p>
                  </div>
                );
              })}
            </div>
            {companyFilter === "all" || companyFilter === "pending" ? <BizSection title="چاوەڕوان" color="#F59E0B" items={cPending} type="company" /> : null}
            {companyFilter === "all" || companyFilter === "active" ? <BizSection title="ئەکتیڤ" color="#10B981" items={cActive} type="company" /> : null}
            {companyFilter === "all" || companyFilter === "expired" ? <BizSection title="ئیکسپایەر" color="#EF4444" items={cExpired} type="company" /> : null}
            {companyFilter === "all" ? <BizSection title="ڕەتکراو" color="#94A3B8" items={cRejected} type="company" /> : null}
          </div>
        ) : null}

        {tab === "transactions" ? (
          <div style={card}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>مامەڵەکان</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #F1F5F9" }}>
                    {["بەکارهێنەر", "جۆر", "پلان", "بڕ", "بەروار"].map(function(h, i) {
                      return <th key={i} style={{ padding: "10px 12px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textAlign: "right" }}>{h}</th>;
                    })}
                  </tr>
                </thead>
                <tbody>
                  {FALLBACK_DB.transactions.map(function(t) {
                    var typeColor = t.userType === "personal" ? "#6366F1" : t.userType === "agency" ? "#0EA5E9" : "#10B981";
                    var typeLabel = t.userType === "personal" ? "کەسی" : t.userType === "agency" ? "عقارات" : "کۆمپانیا";
                    return (
                      <tr key={t.id} style={{ borderBottom: "1px solid #F8FAFC" }}>
                        <td style={{ padding: 12, fontSize: 13, fontWeight: 600 }}>{t.userName}</td>
                        <td style={{ padding: 12 }}><Badge color={typeColor}>{typeLabel}</Badge></td>
                        <td style={{ padding: 12 }}><Badge color={planC[t.planType]}>{t.planName}</Badge></td>
                        <td style={{ padding: 12, fontWeight: 700, color: "#10B981" }}>{fmt(t.amount)} IQD</td>
                        <td style={{ padding: 12, fontSize: 11, color: "#94A3B8" }}>{t.date}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {tab === "posts" ? (
          <div style={card}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>پۆستەکان ({posts.length})</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {posts.map(function(p) {
                return (
                  <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#F8FAFC", borderRadius: 12, flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{p.userName}</p>
                      <p style={{ fontSize: 11, color: "#64748B" }}>{p.type} — {gov[p.governorate]} — {p.expiryDate}</p>
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <Badge color={planC[p.plan]}>{planL[p.plan]}</Badge>
                      <Badge color={statusC[p.status]}>{statusL[p.status]}</Badge>
                      <button onClick={function() { setDeleteConfirm(p); }} style={{ background: "#FEE2E2", color: "#DC2626", border: "none", borderRadius: 8, padding: "5px 10px", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>سڕینەوە</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {tab === "reports" ? (
          <div>
            {pR > 0 ? <div style={{ background: "#FEF3C7", border: "1px solid #FDE68A", borderRadius: 12, padding: 14, marginBottom: 14, fontWeight: 700, color: "#92400E", fontSize: 13 }}>{pR} ڕاپۆرتی چاوەڕوان</div> : null}
            <div style={card}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>ڕاپۆرتەکان ({reports.length})</h3>
              <div style={{ display: "grid", gap: 10 }}>
                {reports.map(function(r) {
                  var rId = r.id; var rPostId = r.postId;
                  var reasonLabels = { fake: "زانیاری ساختە", wrongPrice: "نرخی هەڵە", duplicate: "دووبارە", scam: "فێڵ" };
                  return (
                    <div key={r.id} style={{ border: r.status === "pending" ? "2px solid #FDE68A" : "1px solid #E2E8F0", borderRadius: 14, padding: 16, background: r.status === "pending" ? "#FFFBEB" : "#fff" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{r.postTitle}</p>
                          <p style={{ fontSize: 11, color: "#64748B" }}>{r.reporter} — {r.date}</p>
                        </div>
                        <Badge color={r.status === "pending" ? "#F59E0B" : "#10B981"}>
                          {r.status === "pending" ? "چاوەڕوان" : "چارەسەرکراو"}
                        </Badge>
                      </div>
                      <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>{reasonLabels[r.reason] || r.reason}</p>
                      {r.status === "pending" ? (
                        <div style={{ display: "flex", gap: 6 }}>
                          <button onClick={function() {
                            setPosts(function(prev) { return prev.filter(function(p) { return p.id !== rPostId; }); });
                            setReports(function(prev) { return prev.map(function(rep) { return rep.id === rId ? Object.assign({}, rep, { status: "resolved" }) : rep; }); });
                          }} style={{ background: "#DC2626", color: "#fff", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                            سڕینی پۆست
                          </button>
                          <button onClick={function() {
                            setReports(function(prev) { return prev.map(function(rep) { return rep.id === rId ? Object.assign({}, rep, { status: "resolved" }) : rep; }); });
                          }} style={{ background: "#10B981", color: "#fff", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                            ڕەتکردنەوە
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "slides" ? (
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 14 }}>بەڕێوەبردنی سلایدەکان</h2>
            <div style={{ background: "#fff", borderRadius: 16, padding: 18, marginBottom: 18, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
              <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: "#2B3A5C" }}>{editSlideId ? "دەستکاریکردن" : "سلایدی نوێ"}</p>
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>ئیمۆجی</p>
                    <input value={slideForm.image} onChange={function(e) { var v = e.target.value; setSlideForm(function(p) { return Object.assign({}, p, { image: v }); }); }} style={{ width: "100%", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "8px 12px", fontSize: 22, textAlign: "center" }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>رەنگ</p>
                    <input type="color" value={slideForm.bgColor} onChange={function(e) { var v = e.target.value; setSlideForm(function(p) { return Object.assign({}, p, { bgColor: v }); }); }} style={{ width: "100%", height: 42, border: "1.5px solid #E2E8F0", borderRadius: 10, cursor: "pointer", padding: 3 }} />
                  </div>
                </div>
                <div>
                  <p style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>ناوی پرۆژە</p>
                  <input value={slideForm.title} onChange={function(e) { var v = e.target.value; setSlideForm(function(p) { return Object.assign({}, p, { title: v }); }); }} placeholder="White Towers" style={{ width: "100%", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "8px 12px", fontSize: 14 }} />
                </div>
                <div>
                  <p style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>ژێرناوس</p>
                  <input value={slideForm.subtitle} onChange={function(e) { var v = e.target.value; setSlideForm(function(p) { return Object.assign({}, p, { subtitle: v }); }); }} style={{ width: "100%", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "8px 12px", fontSize: 14 }} />
                </div>
                <div>
                  <p style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>ID-ی پرۆژە</p>
                  <input value={slideForm.projectId} onChange={function(e) { var v = e.target.value; setSlideForm(function(p) { return Object.assign({}, p, { projectId: v }); }); }} placeholder="proj1" style={{ width: "100%", border: "1.5px solid #E2E8F0", borderRadius: 10, padding: "8px 12px", fontSize: 13 }} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={saveSlide} disabled={!slideForm.title} style={{ flex: 1, background: slideForm.title ? "#2B3A5C" : "#E2E8F0", color: slideForm.title ? "#fff" : "#94A3B8", border: "none", borderRadius: 12, padding: 12, fontWeight: 700, fontSize: 13, cursor: slideForm.title ? "pointer" : "default" }}>
                    {editSlideId ? "پاشەکەوتکردن" : "زیادکردن"}
                  </button>
                  {editSlideId ? (
                    <button onClick={function() { setEditSlideId(null); setSlideForm({ image: "🏠", title: "", subtitle: "", projectId: "", bgColor: "#1a3a5c" }); }} style={{ background: "#F1F5F9", color: "#64748B", border: "none", borderRadius: 12, padding: "12px 16px", fontWeight: 600, cursor: "pointer" }}>پەشیمانبوون</button>
                  ) : null}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
              {slides.map(function(s, i) {
                return (
                  <div key={s.id} style={{ background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", display: "flex", alignItems: "stretch" }}>
                    <div style={{ width: 6, background: s.bgColor, flexShrink: 0 }} />
                    <div style={{ width: 48, background: s.bgColor + "cc", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{s.image}</div>
                    <div style={{ flex: 1, padding: "10px 12px" }}>
                      <p style={{ fontWeight: 700, fontSize: 13 }}>{s.title}</p>
                      <p style={{ fontSize: 11, color: "#64748B" }}>{s.subtitle}</p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 3, padding: 6, justifyContent: "center" }}>
                      <button onClick={function() { moveSlide(i, -1); }} disabled={i === 0} style={{ background: i === 0 ? "#F1F5F9" : "#E0E7FF", border: "none", borderRadius: 6, width: 26, height: 26, cursor: i === 0 ? "default" : "pointer", fontSize: 11 }}>↑</button>
                      <button onClick={function() { moveSlide(i, 1); }} disabled={i === slides.length - 1} style={{ background: i === slides.length - 1 ? "#F1F5F9" : "#E0E7FF", border: "none", borderRadius: 6, width: 26, height: 26, cursor: "pointer", fontSize: 11 }}>↓</button>
                      <button onClick={function() { startEditSlide(s); }} style={{ background: "#FEF3C7", border: "none", borderRadius: 6, width: 26, height: 26, cursor: "pointer", fontSize: 11 }}>✏️</button>
                      <button onClick={function() { removeSlide(s.id); }} style={{ background: "#FEE2E2", border: "none", borderRadius: 6, width: 26, height: 26, cursor: "pointer", fontSize: 11 }}>🗑️</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={function() { pushSlidesToApp(slides); alert("سلایدەکان بینێردرا"); }} style={{ width: "100%", background: "linear-gradient(135deg, #2B3A5C, #4A6FA5)", color: "#fff", border: "none", borderRadius: 14, padding: 14, fontWeight: 800, fontSize: 15, cursor: "pointer" }}>
              ناردن بۆ ئەپلیکەیشن
            </button>
          </div>
        ) : null}

        {tab === "settings" ? (
          <SettingsTab settings={settings} settingsSaved={settingsSaved} saveSettings={saveSettings} />
        ) : null}
      </div>

      {modal ? (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 20, padding: 24, width: "100%", maxWidth: 400 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>{modal.status === "pending" ? "ئەپرووڤکردن" : "گۆڕینی پلان"}</h3>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#2B3A5C", marginBottom: 4 }}>{modal.name}</p>
            <p style={{ fontSize: 12, color: "#64748B", marginBottom: 16 }}>{gov[modal.governorate]}</p>
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>پلان هەڵبژێرە:</p>
            {modal.type === "agency" ? (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                {[{ k: "standard", l: "ستاندارد", p: "25,000", c: "#0EA5E9" }, { k: "agencyPro", l: "ئەیجێنسی پرۆ", p: "75,000", c: "#D97706" }].map(function(x) {
                  return (
                    <div key={x.k} onClick={function() { setPlanPick(x.k); }} style={{ borderRadius: 12, padding: 14, cursor: "pointer", textAlign: "center", border: planPick === x.k ? "2.5px solid " + x.c : "2px solid #E2E8F0", background: planPick === x.k ? x.c + "10" : "#fff" }}>
                      <p style={{ fontWeight: 700, fontSize: 13, color: x.c }}>{x.l}</p>
                      <p style={{ fontSize: 17, fontWeight: 800, color: x.c, marginTop: 6 }}>{x.p} IQD</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div onClick={function() { setPlanPick("company"); }} style={{ borderRadius: 12, padding: 14, cursor: "pointer", textAlign: "center", marginBottom: 16, border: planPick === "company" ? "2.5px solid #10B981" : "2px solid #E2E8F0", background: planPick === "company" ? "#10B98110" : "#fff" }}>
                <p style={{ fontWeight: 700, fontSize: 13, color: "#10B981" }}>پلانی کۆمپانیا</p>
                <p style={{ fontSize: 17, fontWeight: 800, color: "#10B981", marginTop: 6 }}>500,000 IQD</p>
              </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={function() { if (planPick) approve(modal.type, modal.id, planPick); }} disabled={!planPick} style={{ flex: 1, background: planPick ? "#10B981" : "#E2E8F0", color: planPick ? "#fff" : "#94A3B8", border: "none", borderRadius: 12, padding: 12, fontSize: 14, fontWeight: 700, cursor: planPick ? "pointer" : "default" }}>
                {modal.status === "pending" ? "ئەپرووڤ" : "پلان بگۆڕە"}
              </button>
              <button onClick={function() { setModal(null); setPlanPick(""); }} style={{ background: "#F1F5F9", color: "#64748B", border: "none", borderRadius: 12, padding: "12px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>داخستن</button>
            </div>
          </div>
        </div>
      ) : null}

      {deleteConfirm ? (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", zIndex: 1001, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 20, padding: 24, width: "100%", maxWidth: 360, textAlign: "center" }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#FEE2E2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", fontSize: 24 }}>🗑️</div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6, color: "#DC2626" }}>سڕینەوەی پۆست</h3>
            <p style={{ fontSize: 13, color: "#64748B", marginBottom: 16 }}>{deleteConfirm.userName}</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={function() { bridgeDeletePost(deleteConfirm.id); setDeleteConfirm(null); }} style={{ flex: 1, background: "#DC2626", color: "#fff", border: "none", borderRadius: 12, padding: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                بەڵێ، بیسڕەوە
              </button>
              <button onClick={function() { setDeleteConfirm(null); }} style={{ flex: 1, background: "#F1F5F9", color: "#64748B", border: "none", borderRadius: 12, padding: 12, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                نەخێر
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
