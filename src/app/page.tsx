"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, getDocs, getDoc, doc, query, orderBy } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";

import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Rocket01Icon, CheckmarkCircle01Icon, Globe02Icon, Image01Icon } from "@hugeicons/core-free-icons";

// Import komponen kustom
import { TechMarquee } from "@/components/portfolio/tech-marquee";
import { BentoMetrics, BentoItem } from "@/components/portfolio/bento-metrics";
import { RoadmapTimeline, RoadmapItem } from "@/components/portfolio/roadmap-timeline";
import { FloatingContact } from "@/components/portfolio/floating-contact";
import { ScrollProgress } from "@/components/portfolio/scroll-progress";
import { ProjectGallery } from "@/components/portfolio/project-gallery";

interface Portfolio {
  id: string;
  title: string;
  category: string;
  description: string;
  techStack: string[];
  projectUrl?: string;
  status?: string;
  keyFeatures?: string[];
  imageUrls?: string[];
  isDraft?: boolean; // Tipe data baru untuk deteksi draft
}

interface SiteSettings {
  badgeText: string;
  mainHeadline: string;
  subHeadline: string;
  marqueeText: string;
}

// === KOMPONEN PARSER RICH TEXT ===
const RichTextFormatter = ({ content }: { content: string }) => {
  if (!content) return null;
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: React.ReactNode[] = [];
  
  const formatText = (text: string) => {
    let html = text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');
    return html;
  };

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) {
      listItems.push(
        <li key={`li-${i}`} className="ml-5 list-disc pl-1 mb-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatText(trimmed.substring(2)) }} />
      );
    } else {
      if (listItems.length > 0) {
        elements.push(<ul key={`ul-${i}`} className="mb-6 space-y-1">{listItems}</ul>);
        listItems = [];
      }
      if (trimmed === '') {
        elements.push(<div key={`space-${i}`} className="h-2" />);
      } else {
        elements.push(
          <p key={`p-${i}`} className="mb-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatText(trimmed) }} />
        );
      }
    }
  });

  if (listItems.length > 0) {
    elements.push(<ul key="ul-last" className="mb-6 space-y-1">{listItems}</ul>);
  }

  return <div className="text-lg text-muted-foreground">{elements}</div>;
};

export default function Home() {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [activeItem, setActiveItem] = useState<Portfolio | null>(null);
  
  // STATE: Untuk menyimpan referensi pergerakan Carousel
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();

  const [marqueeItems, setMarqueeItems] = useState<string[]>([]);
  const [bentoItems, setBentoItems] = useState<BentoItem[]>([]);
  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([]);
  
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    badgeText: "WSMY Lab | SOSO Creative",
    mainHeadline: "Engineering Precision.",
    subHeadline: "Arsitektur sistem web full-stack, integrasi AI, dan solusi digital terpusat.",
    marqueeText: "NEXT JS + FIREBASE + SHADCN UI + TAILWIND CSS"
  });
  
  const [isLoading, setIsLoading] = useState(true);

  // EFEK SINKRONISASI DATA
  useEffect(() => {
    const fetchGlobalData = async () => {
      try {
        const [portfoliosSnap, configSnap, bentoSnap, roadmapSnap] = await Promise.all([
          getDocs(query(collection(db, "portfolios"), orderBy("createdAt", "desc"))),
          getDoc(doc(db, "siteConfig", "global")),
          getDocs(query(collection(db, "bentoMetrics"), orderBy("createdAt", "asc"))),
          getDocs(query(collection(db, "roadmaps"), orderBy("order", "asc")))
        ]);

        const portfolioData = portfoliosSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Portfolio[];
        
        // --- LOGIKA FILTER DRAFT ---
        // Hanya ambil data portofolio yang isDraft-nya bernilai false atau tidak ada (undefined)
        const publishedPortfolios = portfolioData.filter(item => !item.isDraft);
        
        setPortfolios(publishedPortfolios);
        if (publishedPortfolios.length > 0) setActiveItem(publishedPortfolios[0]);

        if (configSnap.exists()) {
          const config = configSnap.data() as SiteSettings;
          setSiteSettings(config);
          if (config.marqueeText) {
            setMarqueeItems(config.marqueeText.split("+").map(t => t.trim()).filter(t => t !== ""));
          }
        } else {
          setMarqueeItems(siteSettings.marqueeText.split("+").map(t => t.trim()));
        }

        setBentoItems(bentoSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BentoItem[]);
        setRoadmapItems(roadmapSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as RoadmapItem[]);

      } catch (error) {
        console.error("Error fetching system data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGlobalData();
  }, []);

  // EFEK MENDETEKSI GESERAN CAROUSEL
  useEffect(() => {
    if (!carouselApi || portfolios.length === 0) return;

    const onSelect = () => {
      const currentIndex = carouselApi.selectedScrollSnap();
      if (portfolios[currentIndex]) {
        setActiveItem(portfolios[currentIndex]);
      }
    };

    carouselApi.on("select", onSelect);
    
    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [carouselApi, portfolios]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="animate-pulse flex items-center gap-3 font-mono text-sm tracking-widest text-primary">
          <div className="w-2 h-2 bg-primary rounded-full"></div> INITIATING SYSTEMS
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground font-sans flex flex-col overflow-x-hidden relative">
      
      <ScrollProgress />
      <FloatingContact />

      <header className="w-full px-8 py-16 md:py-24 flex flex-col items-center justify-center text-center">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div className="inline-flex items-center rounded-full border border-border px-4 py-1.5 text-sm mb-6 bg-muted/30 backdrop-blur-sm font-medium">
            <span className="flex h-2 w-2 rounded-full bg-primary mr-2.5 shadow-[0_0_10px_var(--color-primary)]"></span>
            {siteSettings.badgeText}
          </div>
          <h1 className="text-5xl md:text-7xl font-semibold tracking-tighter mb-6 font-heading px-4 max-w-4xl">
            {siteSettings.mainHeadline}
          </h1>
          <p className="max-w-2xl text-lg md:text-xl text-muted-foreground mx-auto px-4 leading-relaxed whitespace-pre-wrap">
            {siteSettings.subHeadline}
          </p>
        </motion.div>
      </header>

      <TechMarquee items={marqueeItems} />

      <main className="w-full max-w-7xl mx-auto px-4 md:px-8 py-24 flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">
        {portfolios.length === 0 ? (
          <div className="w-full text-center text-muted-foreground py-20 bg-muted/10 rounded-2xl border border-border border-dashed">
            Belum ada karya publik yang dirilis.
          </div>
        ) : (
          <>
            {/* Kiri: Daftar Kartu Tersinkronisasi */}
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="w-full lg:w-4/12 sticky top-8">
              
              <Carousel setApi={setCarouselApi} opts={{ align: "start", loop: false }} className="w-full">
                
                <CarouselContent className="-ml-4 py-2">
                  {portfolios.map((project, index) => (
                    
                    <CarouselItem key={project.id} className="pl-4 basis-[85%] md:basis-1/2 lg:basis-full">
                      <div onClick={() => {
                        setActiveItem(project);
                        if (carouselApi) carouselApi.scrollTo(index);
                      }}>
                        <Card className={`cursor-pointer transition-all duration-300 border hover:border-primary/50 overflow-hidden relative ${activeItem?.id === project.id ? 'border-primary/50 bg-muted/5 shadow-[0_0_30px_-10px_var(--color-primary)]' : 'border-border/50 bg-card hover:bg-muted/5'}`}>
                          {activeItem?.id === project.id && (
                             <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-2xl"></div>
                          )}
                          <CardHeader className="pb-4">
                            <div className="flex justify-between items-start mb-2">
                              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <HugeiconsIcon icon={Rocket01Icon} size={20} strokeWidth={1.5} />
                              </div>
                              <div className="flex items-center gap-2">
                                {project.imageUrls && project.imageUrls.length > 0 && (
                                  <span className="text-muted-foreground"><HugeiconsIcon icon={Image01Icon} size={14} /></span>
                                )}
                                {project.status && (
                                  <span className={`text-[10px] uppercase tracking-wider font-medium px-2 py-1 rounded-full ${project.status === 'Production' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'}`}>
                                    {project.status}
                                  </span>
                                )}
                              </div>
                            </div>
                            <CardTitle className="text-xl font-semibold tracking-tight">{project.title}</CardTitle>
                            <CardDescription className="text-xs font-medium uppercase tracking-wider mt-1">{project.category}</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="flex gap-2 flex-wrap">
                              {project.techStack?.slice(0,3).map((tech, idx) => (
                                <span key={idx} className="text-xs px-2.5 py-1 bg-secondary text-secondary-foreground rounded-md font-medium">
                                  {tech}
                                </span>
                              ))}
                              {project.techStack && project.techStack.length > 3 && (
                                <span className="text-xs px-2 py-1 text-muted-foreground font-medium">+{project.techStack.length - 3}</span>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <div className="hidden lg:flex gap-2 mt-4 justify-end pr-4">
                  <CarouselPrevious className="relative static inset-auto translate-y-0 h-10 w-10" />
                  <CarouselNext className="relative static inset-auto translate-y-0 h-10 w-10" />
                </div>
              </Carousel>
            </motion.div>

            {/* Kanan: Detail Aktif dengan Komponen Rich Text */}
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="w-full lg:w-8/12 flex flex-col justify-start pt-2 min-h-[500px]">
              <AnimatePresence mode="wait">
                {activeItem && (
                  <motion.div key={activeItem.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="space-y-8">
                    
                    <div>
                      <h2 className="text-4xl md:text-6xl font-semibold tracking-tighter mb-5">{activeItem.title}</h2>
                      <div className="flex flex-wrap gap-2 mb-6">
                        {activeItem.techStack?.map((tech, idx) => (
                          <span key={idx} className="text-sm px-4 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-full font-medium shadow-sm">
                            {tech}
                          </span>
                        ))}
                      </div>
                      
                      <RichTextFormatter content={activeItem.description} />
                    </div>

                    {activeItem.imageUrls && activeItem.imageUrls.length > 0 && (
                      <ProjectGallery images={activeItem.imageUrls} />
                    )}

                    {activeItem.keyFeatures && activeItem.keyFeatures.length > 0 && (
                      <div className="bg-muted/30 border border-border/50 rounded-2xl p-8 mt-4">
                        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-5">System Highlights</h3>
                        <ul className="space-y-4">
                          {activeItem.keyFeatures.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <div className="mt-1 text-primary shrink-0">
                                <HugeiconsIcon icon={CheckmarkCircle01Icon} size={20} strokeWidth={2} />
                              </div>
                              <span className="text-base font-medium">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-6 flex flex-wrap gap-4">
                      {activeItem.projectUrl && (
                        <a href={activeItem.projectUrl} target="_blank" rel="noopener noreferrer">
                          <Button size="lg" className="rounded-full gap-2 px-8 shadow-[0_0_20px_-10px_var(--color-primary)] h-12 text-base">
                            <HugeiconsIcon icon={Globe02Icon} size={20} />
                            Buka Aplikasi Live
                          </Button>
                        </a>
                      )}
                      <Button size="lg" variant="outline" className="rounded-full gap-2 px-8 h-12 text-base" onClick={() => window.open('mailto:deny.wismoyo@gmail.com')}>
                        Kontak Developer
                        <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </main>

      <BentoMetrics items={bentoItems} />
      <RoadmapTimeline items={roadmapItems} />

      <footer className="w-full border-t border-border/50 py-8 mt-12 bg-muted/5">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} {siteSettings.badgeText.split('|')[0] || "Portofolio"}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="mailto:deny.wismoyo@gmail.com" className="hover:text-primary transition-colors">Email</a>
            <a href="/admin" className="hover:text-primary transition-colors">Command Center</a>
          </div>
        </div>
      </footer>

    </div>
  );
}