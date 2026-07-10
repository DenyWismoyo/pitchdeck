"use client";

import React, { useState, useEffect } from "react";
import { auth, db, storage } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, User } from "firebase/auth";
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp, updateDoc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Image01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

const ADMIN_EMAIL = "deny.wismoyo@gmail.com";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<"portfolio" | "settings" | "bento" | "roadmap">("portfolio");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  
  // === STATE PORTOFOLIO ===
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState(""); 
  const [projectUrl, setProjectUrl] = useState("");
  const [status, setStatus] = useState("Production");
  const [keyFeatures, setKeyFeatures] = useState("");
  const [isDraft, setIsDraft] = useState(false); // STATE BARU UNTUK DRAFT
  
  // State untuk Gambar
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  
  // === STATE SITE SETTINGS ===
  const [siteSettings, setSiteSettings] = useState({
    badgeText: "WSMY Lab | SOSO Creative",
    mainHeadline: "Engineering Precision.",
    subHeadline: "Arsitektur sistem web full-stack, integrasi AI, dan solusi digital terpusat.",
    marqueeText: "NEXT JS + FIREBASE + SHADCN UI + TAILWIND CSS"
  });

  // === STATE BENTO METRICS ===
  const [bentoItems, setBentoItems] = useState<any[]>([]);
  const [bentoEditId, setBentoEditId] = useState<string | null>(null);
  const [bentoTitle, setBentoTitle] = useState("");
  const [bentoDesc, setBentoDesc] = useState("");
  const [bentoIcon, setBentoIcon] = useState("Database01Icon");
  const [bentoIsLarge, setBentoIsLarge] = useState(false);

  // === STATE ROADMAP ===
  const [roadmapItems, setRoadmapItems] = useState<any[]>([]);
  const [roadmapEditId, setRoadmapEditId] = useState<string | null>(null);
  const [roadYear, setRoadYear] = useState("");
  const [roadTitle, setRoadTitle] = useState("");
  const [roadDesc, setRoadDesc] = useState("");
  const [roadOrder, setRoadOrder] = useState<number>(1);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        if (currentUser.email === ADMIN_EMAIL) {
          setUser(currentUser);
          fetchAllData();
        } else {
          alert("Akses Ditolak!");
          signOut(auth);
        }
      } else {
        setUser(null);
      }
      setIsCheckingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const fetchAllData = async () => {
    const pSnap = await getDocs(query(collection(db, "portfolios"), orderBy("createdAt", "desc")));
    setPortfolios(pSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    
    const sSnap = await getDoc(doc(db, "siteConfig", "global"));
    if (sSnap.exists()) {
      const data = sSnap.data() as any;
      setSiteSettings({
        ...siteSettings,
        ...data,
        marqueeText: data.marqueeText || siteSettings.marqueeText
      });
    }

    const bSnap = await getDocs(query(collection(db, "bentoMetrics"), orderBy("createdAt", "asc")));
    setBentoItems(bSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    const rSnap = await getDocs(query(collection(db, "roadmaps"), orderBy("order", "asc")));
    setRoadmapItems(rSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const handleLogout = () => signOut(auth);

  // --- LOGIKA UPLOAD GAMBAR FIREBASE STORAGE ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setImageFiles(Array.from(e.target.files));
  };
  const removeExistingImage = (urlToRemove: string) => {
    setExistingImages(existingImages.filter(url => url !== urlToRemove));
  };

  // --- CRUD PORTOFOLIO ---
  const handleEditPortfolio = (item: any) => {
    setEditId(item.id); setTitle(item.title); setCategory(item.category);
    setDescription(item.description); 
    setTechStack((item.techStack || []).join(" + "));
    setKeyFeatures((item.keyFeatures || []).join(" + ")); 
    setProjectUrl(item.projectUrl || ""); setStatus(item.status || "Production");
    setExistingImages(item.imageUrls || []); setImageFiles([]);
    setIsDraft(item.isDraft || false); // Set State Draft Saat Edit
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditPortfolio = () => {
    setEditId(null); setTitle(""); setCategory(""); setDescription(""); setTechStack(""); 
    setKeyFeatures(""); setProjectUrl(""); setStatus("Production");
    setExistingImages([]); setImageFiles([]); setUploadProgress(""); setIsDraft(false);
  };

  const handleSubmitPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setUploadProgress("Menyiapkan Data...");
    
    try {
      let uploadedUrls: string[] = [];
      if (imageFiles.length > 0) {
        setUploadProgress(`Mengunggah ${imageFiles.length} gambar ke Cloud...`);
        for (const file of imageFiles) {
          const fileRef = ref(storage, `portfolio-assets/${Date.now()}_${file.name}`);
          await uploadBytes(fileRef, file);
          const url = await getDownloadURL(fileRef);
          uploadedUrls.push(url);
        }
      }

      const finalImageUrls = [...existingImages, ...uploadedUrls];
      const payload = {
        title, category, description, projectUrl, status,
        techStack: techStack.split("+").map((t) => t.trim()).filter((t) => t !== ""),
        keyFeatures: keyFeatures.split("+").map((t) => t.trim()).filter((t) => t !== ""),
        imageUrls: finalImageUrls, 
        isDraft, // Simpan status draft ke Firestore
      };

      setUploadProgress("Menyimpan ke Database...");
      if (editId) await updateDoc(doc(db, "portfolios", editId), payload);
      else await addDoc(collection(db, "portfolios"), { ...payload, createdAt: serverTimestamp() });
      
      cancelEditPortfolio(); fetchAllData();
    } catch (error) { 
      alert("Gagal menyimpan data portofolio."); console.error(error);
    } finally { 
      setIsSubmitting(false); setUploadProgress("");
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    if (confirm("Hapus portofolio ini permanen?")) { await deleteDoc(doc(db, "portfolios", id)); fetchAllData(); }
  };

  // --- SAVE SETTINGS ---
  const handleSubmitSettings = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSubmitting(true);
    try { await setDoc(doc(db, "siteConfig", "global"), siteSettings); alert("Tersimpan!"); }
    finally { setIsSubmitting(false); }
  };

  // --- CRUD BENTO METRICS ---
  const handleEditBento = (item: any) => {
    setBentoEditId(item.id); setBentoTitle(item.title); setBentoDesc(item.description);
    setBentoIcon(item.iconName); setBentoIsLarge(item.isLarge);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const cancelEditBento = () => {
    setBentoEditId(null); setBentoTitle(""); setBentoDesc(""); setBentoIcon("Database01Icon"); setBentoIsLarge(false);
  };
  const handleSubmitBento = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSubmitting(true);
    const payload = { title: bentoTitle, description: bentoDesc, iconName: bentoIcon, isLarge: bentoIsLarge };
    try {
      if (bentoEditId) await updateDoc(doc(db, "bentoMetrics", bentoEditId), payload);
      else await addDoc(collection(db, "bentoMetrics"), { ...payload, createdAt: serverTimestamp() });
      cancelEditBento(); fetchAllData();
    } catch (error) { alert("Gagal menyimpan bento."); }
    finally { setIsSubmitting(false); }
  };
  const handleDeleteBento = async (id: string) => {
    if (confirm("Hapus metric bento ini?")) { await deleteDoc(doc(db, "bentoMetrics", id)); fetchAllData(); }
  };

  // --- CRUD ROADMAP ---
  const handleEditRoadmap = (item: any) => {
    setRoadmapEditId(item.id); setRoadYear(item.year); setRoadTitle(item.title);
    setRoadDesc(item.description); setRoadOrder(item.order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const cancelEditRoadmap = () => {
    setRoadmapEditId(null); setRoadYear(""); setRoadTitle(""); setRoadDesc(""); setRoadOrder(1);
  };
  const handleSubmitRoadmap = async (e: React.FormEvent) => {
    e.preventDefault(); setIsSubmitting(true);
    const payload = { year: roadYear, title: roadTitle, description: roadDesc, order: Number(roadOrder) };
    try {
      if (roadmapEditId) await updateDoc(doc(db, "roadmaps", roadmapEditId), payload);
      else await addDoc(collection(db, "roadmaps"), { ...payload, createdAt: serverTimestamp() });
      cancelEditRoadmap(); fetchAllData();
    } catch (error) { alert("Gagal menyimpan roadmap."); }
    finally { setIsSubmitting(false); }
  };
  const handleDeleteRoadmap = async (id: string) => {
    if (confirm("Hapus timeline ini?")) { await deleteDoc(doc(db, "roadmaps", id)); fetchAllData(); }
  };

  if (isCheckingAuth) return <div className="p-10 text-center">Mengamankan koneksi...</div>;
  if (!user) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border p-8 rounded-2xl shadow-sm text-center">
        <h1 className="text-2xl font-bold mb-2">Admin Security</h1>
        <Button onClick={handleLogin} className="w-full rounded-full mt-4">Otorisasi via Google</Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 font-sans pb-32">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER ADMIN */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-4 border-b border-border gap-4">
          <div>
            <h1 className="text-3xl font-semibold">SOSO Command Center</h1>
            <p className="text-muted-foreground">{user.email}</p>
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <Button variant={activeTab === "portfolio" ? "default" : "outline"} onClick={() => setActiveTab("portfolio")} className="rounded-full flex-1 md:flex-none">Portofolio</Button>
            <Button variant={activeTab === "settings" ? "default" : "outline"} onClick={() => setActiveTab("settings")} className="rounded-full flex-1 md:flex-none">Settings</Button>
            <Button variant={activeTab === "bento" ? "default" : "outline"} onClick={() => setActiveTab("bento")} className="rounded-full flex-1 md:flex-none">Bento</Button>
            <Button variant={activeTab === "roadmap" ? "default" : "outline"} onClick={() => setActiveTab("roadmap")} className="rounded-full flex-1 md:flex-none">Roadmap</Button>
            <Button variant="destructive" onClick={handleLogout} className="rounded-full">Lock</Button>
          </div>
        </div>

        {/* TAB PORTOFOLIO */}
        {activeTab === "portfolio" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-card border rounded-2xl p-6 relative">
              <h2 className="text-xl font-medium mb-6">{editId ? "Edit Karya" : "Deploy Karya Baru"}</h2>
              <form onSubmit={handleSubmitPortfolio} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Judul Sistem" className="h-10 rounded-xl border bg-transparent px-3 text-sm" required />
                  <input type="text" value={category} onChange={(e)=>setCategory(e.target.value)} placeholder="Kategori" className="h-10 rounded-xl border bg-transparent px-3 text-sm" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <select value={status} onChange={(e)=>setStatus(e.target.value)} className="h-10 rounded-xl border bg-background px-3 text-sm">
                    <option value="Production">Production</option><option value="Development">Development</option>
                  </select>
                  <input type="url" value={projectUrl} onChange={(e)=>setProjectUrl(e.target.value)} placeholder="URL https://" className="h-10 rounded-xl border bg-transparent px-3 text-sm" />
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between items-end mb-1">
                    <label className="text-xs text-muted-foreground ml-1">Deskripsi Sistem (Mendukung Rich Text)</label>
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-md border">
                      Gunakan <b>**tebal**</b>, <i>*miring*</i>, dan awalan <b>-</b> untuk List
                    </span>
                  </div>
                  <textarea 
                    value={description} 
                    onChange={(e)=>setDescription(e.target.value)} 
                    rows={8} 
                    placeholder="Contoh:&#10;Aplikasi ini dibuat untuk **SINTESA** dengan fitur:&#10;- Manajemen Data&#10;- Sinkronisasi *Cloud*" 
                    className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm leading-relaxed" 
                    required 
                  />
                </div>
                
                <input type="text" value={techStack} onChange={(e)=>setTechStack(e.target.value)} placeholder="Tech Stack (Pisahkan dengan tanda +)" className="h-10 w-full rounded-xl border bg-transparent px-3 text-sm" />
                <input type="text" value={keyFeatures} onChange={(e)=>setKeyFeatures(e.target.value)} placeholder="Fitur Utama (Pisahkan dengan tanda +)" className="h-10 w-full rounded-xl border bg-transparent px-3 text-sm" />
                
                <div className="p-4 border border-dashed border-border/80 rounded-xl bg-muted/5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <HugeiconsIcon icon={Image01Icon} size={18} />
                    Aset Visual / Gallery (Opsional)
                  </div>
                  
                  {existingImages.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {existingImages.map((url, idx) => (
                        <div key={idx} className="relative size-16 rounded-md overflow-hidden border">
                          <img src={url} alt="existing" className="w-full h-full object-cover" />
                          <button type="button" onClick={() => removeExistingImage(url)} className="absolute top-0 right-0 bg-destructive/80 text-white p-0.5 rounded-bl-md">
                            <HugeiconsIcon icon={Cancel01Icon} size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <input 
                    type="file" 
                    multiple 
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleFileSelect}
                    className="text-xs file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                  />
                  {imageFiles.length > 0 && (
                    <p className="text-xs text-muted-foreground">{imageFiles.length} gambar baru siap diunggah.</p>
                  )}
                </div>

                {/* --- TOMBOL DRAFT BARU --- */}
                <label className="flex items-center gap-2 text-sm cursor-pointer mt-4 mb-2 bg-yellow-500/10 text-yellow-600 dark:text-yellow-500 border border-yellow-500/20 p-3 rounded-xl">
                  <input type="checkbox" checked={isDraft} onChange={(e)=>setIsDraft(e.target.checked)} className="rounded size-4 accent-yellow-500" />
                  <span className="font-medium">Sembunyikan Karya (Simpan sebagai Draft)</span>
                </label>

                <div className="flex gap-2">
                  <Button type="submit" disabled={isSubmitting} className="flex-1 rounded-xl">
                    {isSubmitting ? uploadProgress : "Simpan Karya"}
                  </Button>
                  {editId && <Button type="button" variant="outline" onClick={cancelEditPortfolio} className="rounded-xl">Batal</Button>}
                </div>
              </form>
            </div>
            
            <div className="space-y-3">
              <h2 className="text-xl font-medium">Database List</h2>
              {portfolios.map(item => (
                <div key={item.id} className={`bg-card border p-3 rounded-xl flex justify-between items-center ${item.isDraft ? 'border-yellow-500/50 bg-yellow-500/5' : ''}`}>
                  <div>
                    <h3 className="font-semibold text-sm flex items-center gap-2">
                      {item.title}
                      {/* LABEL DRAFT DI LIST */}
                      {item.isDraft && <span className="text-[9px] bg-yellow-500 text-white px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">Draft</span>}
                    </h3>
                    <p className="text-xs text-muted-foreground flex gap-2">
                      {item.category} 
                      {item.imageUrls?.length > 0 && <span className="text-primary flex items-center gap-1"><HugeiconsIcon icon={Image01Icon} size={10}/> {item.imageUrls.length}</span>}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="secondary" size="sm" onClick={()=>handleEditPortfolio(item)} className="h-6 text-[10px] px-2">Edit</Button>
                    <Button variant="destructive" size="sm" onClick={()=>handleDeletePortfolio(item.id)} className="h-6 text-[10px] px-2">Del</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB SETTINGS */}
        {activeTab === "settings" && (
          <div className="max-w-2xl bg-card border rounded-2xl p-6">
            <h2 className="text-xl font-medium mb-6">Pengaturan Web Dinamis</h2>
            <form onSubmit={handleSubmitSettings} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground ml-1">Badge Text (Kiri Atas)</label>
                <input type="text" value={siteSettings.badgeText} onChange={(e)=>setSiteSettings({...siteSettings, badgeText: e.target.value})} className="h-10 w-full rounded-xl border bg-transparent px-3 text-sm" placeholder="Badge Text" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground ml-1">Main Headline</label>
                <input type="text" value={siteSettings.mainHeadline} onChange={(e)=>setSiteSettings({...siteSettings, mainHeadline: e.target.value})} className="h-10 w-full rounded-xl border bg-transparent px-3 text-sm" placeholder="Main Headline" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground ml-1">Sub Headline</label>
                <textarea value={siteSettings.subHeadline} onChange={(e)=>setSiteSettings({...siteSettings, subHeadline: e.target.value})} rows={3} className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm" placeholder="Sub Headline" required />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground ml-1 font-semibold text-primary">Marquee Text (Animasi Teks Berjalan)</label>
                <input type="text" value={siteSettings.marqueeText} onChange={(e)=>setSiteSettings({...siteSettings, marqueeText: e.target.value})} className="h-10 w-full rounded-xl border border-primary/30 bg-primary/5 px-3 text-sm" placeholder="Pisahkan dengan + (Cth: NEXT JS + FIREBASE)" required />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full rounded-xl mt-4">Simpan Settings</Button>
            </form>
          </div>
        )}

        {/* TAB BENTO METRICS */}
        {activeTab === "bento" && (
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-card border rounded-2xl p-6">
              <h2 className="text-xl font-medium mb-6">{bentoEditId ? "Edit Bento" : "Tambah Bento"}</h2>
              <form onSubmit={handleSubmitBento} className="space-y-4">
                <input type="text" value={bentoTitle} onChange={(e)=>setBentoTitle(e.target.value)} placeholder="Judul Metric" className="h-10 w-full rounded-xl border bg-transparent px-3 text-sm" required />
                <textarea value={bentoDesc} onChange={(e)=>setBentoDesc(e.target.value)} rows={3} placeholder="Deskripsi detail..." className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm" required />
                <div className="grid grid-cols-2 gap-4 items-center">
                  <select value={bentoIcon} onChange={(e)=>setBentoIcon(e.target.value)} className="h-10 rounded-xl border bg-background px-3 text-sm">
                    <option value="Database01Icon">Database</option><option value="Analytics01Icon">Analytics</option>
                    <option value="CloudIcon">Cloud</option><option value="DashboardSquare01Icon">Dashboard</option>
                    <option value="Rocket01Icon">Rocket</option><option value="Server01Icon">Server</option>
                    <option value="Shield01Icon">Shield Security</option><option value="Settings01Icon">Settings</option>
                  </select>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={bentoIsLarge} onChange={(e)=>setBentoIsLarge(e.target.checked)} className="rounded size-4 accent-primary" />
                    Bento Ukuran Besar
                  </label>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={isSubmitting} className="flex-1 rounded-xl">Simpan Bento</Button>
                  {bentoEditId && <Button type="button" variant="outline" onClick={cancelEditBento} className="rounded-xl">Batal</Button>}
                </div>
              </form>
            </div>
            <div className="space-y-3">
              <h2 className="text-xl font-medium">Bento List</h2>
              {bentoItems.map(item => (
                <div key={item.id} className="bg-card border p-3 rounded-xl flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-sm">{item.title}</h3>
                    <p className="text-[10px] text-muted-foreground">Besar: {item.isLarge ? 'Ya' : 'Tidak'}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="secondary" size="sm" onClick={()=>handleEditBento(item)} className="h-6 text-[10px] px-2">Edit</Button>
                    <Button variant="destructive" size="sm" onClick={()=>handleDeleteBento(item.id)} className="h-6 text-[10px] px-2">Del</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB ROADMAP */}
        {activeTab === "roadmap" && (
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-card border rounded-2xl p-6">
              <h2 className="text-xl font-medium mb-6">{roadmapEditId ? "Edit Roadmap" : "Tambah Roadmap"}</h2>
              <form onSubmit={handleSubmitRoadmap} className="space-y-4">
                <div className="grid grid-cols-[1fr_100px] gap-4">
                  <input type="text" value={roadYear} onChange={(e)=>setRoadYear(e.target.value)} placeholder="Fase / Tahun" className="h-10 rounded-xl border bg-transparent px-3 text-sm" required />
                  <input type="number" value={roadOrder} onChange={(e)=>setRoadOrder(Number(e.target.value))} placeholder="Urutan" className="h-10 rounded-xl border bg-transparent px-3 text-sm" required />
                </div>
                <input type="text" value={roadTitle} onChange={(e)=>setRoadTitle(e.target.value)} placeholder="Judul Milestone" className="h-10 w-full rounded-xl border bg-transparent px-3 text-sm" required />
                <textarea value={roadDesc} onChange={(e)=>setRoadDesc(e.target.value)} rows={3} placeholder="Deskripsi pencapaian..." className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm" required />
                <div className="flex gap-2">
                  <Button type="submit" disabled={isSubmitting} className="flex-1 rounded-xl">Simpan Roadmap</Button>
                  {roadmapEditId && <Button type="button" variant="outline" onClick={cancelEditRoadmap} className="rounded-xl">Batal</Button>}
                </div>
              </form>
            </div>
            <div className="space-y-3">
              <h2 className="text-xl font-medium">Roadmap List</h2>
              {roadmapItems.map(item => (
                <div key={item.id} className="bg-card border p-3 rounded-xl flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-sm">{item.title}</h3>
                    <p className="text-[10px] text-primary font-bold">Urutan: {item.order} | {item.year}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="secondary" size="sm" onClick={()=>handleEditRoadmap(item)} className="h-6 text-[10px] px-2">Edit</Button>
                    <Button variant="destructive" size="sm" onClick={()=>handleDeleteRoadmap(item.id)} className="h-6 text-[10px] px-2">Del</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}