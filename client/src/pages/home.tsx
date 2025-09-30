import { useState, useEffect, useRef } from "react";

// VideoSection component with autoplay functionality
function VideoSection({ videoId, title, index }: { videoId: string; title: string; index: number }) {
  const videoRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        
        if (iframeRef.current) {
          const iframe = iframeRef.current;
          try {
            if (entry.isIntersecting) {
              // Play video when in view
              iframe.contentWindow?.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
            } else {
              // Pause video when out of view
              iframe.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
            }
          } catch (error) {
            console.log('Video control message failed:', error);
          }
        }
      },
      { threshold: 0.3 }
    );

    if (videoRef.current) {
      observer.observe(videoRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Enhanced looping mechanism using YouTube iframe API with 30-second restart for mobile optimization
  useEffect(() => {
    let loopTimer: NodeJS.Timeout | null = null;
    
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://www.youtube.com') return;
      
      try {
        const data = JSON.parse(event.data);
        
        // When video starts playing (state 1), set up 30-second restart timer for mobile optimization
        if (data.info?.playerState === 1 && isVisible && iframeRef.current) {
          // Clear any existing timer
          if (loopTimer) clearTimeout(loopTimer);
          
          // Set timer to restart video after 30 seconds (30000ms) to prevent YouTube UI on mobile
          loopTimer = setTimeout(() => {
            if (isVisible && iframeRef.current) {
              iframeRef.current.contentWindow?.postMessage('{"event":"command","func":"seekTo","args":[0, true]}', '*');
              iframeRef.current.contentWindow?.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
            }
          }, 30000);
        }
        
        // Also handle natural video end as backup
        if (data.info?.playerState === 0 && isVisible && iframeRef.current) {
          setTimeout(() => {
            iframeRef.current?.contentWindow?.postMessage('{"event":"command","func":"seekTo","args":[0, true]}', '*');
            iframeRef.current?.contentWindow?.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
          }, 100);
        }
      } catch (error) {
        // Ignore parsing errors for non-JSON messages
      }
    };

    window.addEventListener('message', handleMessage);
    
    return () => {
      window.removeEventListener('message', handleMessage);
      if (loopTimer) clearTimeout(loopTimer);
    };
  }, [isVisible]);

  const handleWatchClick = () => {
    // Mobile-optimized YouTube URL that triggers YouTube app
    const youtubeUrl = `https://youtu.be/${videoId}`;
    window.open(youtubeUrl, '_blank');
  };

  return (
    <div 
      ref={videoRef}
      className="h-[60vh] sm:h-[70vh] md:h-screen relative overflow-hidden"
    >
      <div className="absolute inset-0 overflow-hidden">
        <iframe
          ref={iframeRef}
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&iv_load_policy=3&loop=1&playlist=${videoId}&modestbranding=1&fs=0&cc_load_policy=0&disablekb=1&playsinline=1&start=1&end=9999&autohide=1&theme=dark&color=white&hl=en&cc_lang_pref=en&enablejsapi=1&branding=0&annotations=0`}
          className="absolute"
          style={{ 
            width: 'calc(100% + 400px)',
            height: 'calc(100% + 400px)',
            top: '-200px',
            left: '-200px',
            pointerEvents: 'none',
            border: 'none',
            outline: 'none',
            WebkitTransform: 'translateZ(0)', // Force hardware acceleration on iOS
            transform: 'translateZ(0)'
          }}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen={false}
          frameBorder="0"
          scrolling="no"
          title=""
        />
      </div>
      <div className="absolute inset-0 bg-black bg-opacity-30" />
      <div className="absolute inset-0 flex items-center justify-center text-center z-10 pointer-events-auto">
        <div>
          <h2 className="text-4xl md:text-8xl font-light mb-6 md:mb-8 tracking-wider text-white drop-shadow-2xl">{title}</h2>
          <button 
            onClick={handleWatchClick}
            className="border border-white px-6 md:px-8 py-2 md:py-3 text-xs md:text-sm uppercase tracking-wider hover:bg-white hover:text-black transition-all duration-300 text-white backdrop-blur-sm min-h-[44px] min-w-[120px]"
          >
            WATCH HERE
          </button>
          {isMobile && (
            <p className="text-xs text-white text-opacity-70 mt-2">
              Tap to watch in YouTube app
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// Calendar event interface
interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location?: string;
  description?: string;
  url?: string;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [galleryTransform, setGalleryTransform] = useState(0);
  const [isHoveringGallery, setIsHoveringGallery] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<{ id: string; title: string; image: string; spotifyUrl: string; description?: string } | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [currentAlbumSet, setCurrentAlbumSet] = useState(0);
  const [showStudioModal, setShowStudioModal] = useState(false);
  const [mobileSelectedAlbum, setMobileSelectedAlbum] = useState<{ id: string; title: string; image: string; spotifyUrl: string; description?: string } | null>(null);
  const [upcomingShows, setUpcomingShows] = useState<CalendarEvent[]>([]);
  const [showsLoading, setShowsLoading] = useState(true);
  const [showsError, setShowsError] = useState<string | null>(null);

  // Fetch upcoming shows from Netlify function (only in production)
  useEffect(() => {
    const fetchShows = async () => {
      try {
        setShowsLoading(true);
        const response = await fetch('/.netlify/functions/shows');
        if (!response.ok) {
          throw new Error('Failed to fetch shows');
        }
        const data = await response.json();
        setUpcomingShows(data);
        setShowsError(null);
      } catch (error) {
        // In development or if function fails, just show no shows (not an error)
        console.log('Shows function not available (development mode or no shows)');
        setUpcomingShows([]);
        setShowsError(null);
      } finally {
        setShowsLoading(false);
      }
    };

    fetchShows();
  }, []);
  
  const galleryImages = [
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@f503d85ec44b31abfe5800ece8866212c753efbe/uploads/2025-08-27T19-34-16-488Z-51s51vwq0.png", // MOVED: Now 1st (was 6th)
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@e868db4aa436f41546a5805b11ade27760dfe05a/uploads/2025-08-27T19-37-43-918Z-g9l0eusq9.jpg", // NEW: Mixed in
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@df63e39db29f121231b3511bfc46c6242550a5e0/uploads/2025-08-27T19-50-59-275Z-9aw9slnm3.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@8c31050a1f236f98057330a41936d12b868a07f9/uploads/2025-08-27T19-50-23-327Z-b7tuegi9k.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@3b819dd790d63bb1d1d3af46ad9e497b9a40ee06/uploads/2025-08-27T19-51-45-155Z-zaxfmcb78.jpg", // NEW: Mixed in
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@dd38c815921ef0a82b4f8c8640fd09545972e92c/uploads/2025-08-27T19-52-53-317Z-71xvau8e6.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@8518fcc3b947ce20973a7747a01cb3fb0b16ef37/uploads/2025-08-27T19-49-10-113Z-puqpet695.jpg", // NEW: Mixed in
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@5fd96cf6006a44621f4007adb99a0554dd4890bf/uploads/2025-08-27T19-53-53-342Z-i9fvuvdsm.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@00a92ca40047a73808be15881eeae24e240906bd/uploads/2025-08-27T19-54-39-407Z-w61xmm2ke.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@1783dbbe1cde0abce5533e5ab0970c07f58f49e3/uploads/2025-08-27T19-55-28-443Z-1rk2l3wsl.jpg", // NEW: Mixed in
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@9d80306724461d584051d85e168c5d61d7682a37/uploads/2025-08-27T19-56-07-192Z-1vbue8qqw.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@6704dc9b53aa670be24d68624bdf014ff3a1b2fd/uploads/2025-08-27T19-57-15-416Z-qyhcbv0zy.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@0c8d76c77ba500b13d0460a0a8dc23990e8716e2/uploads/2025-08-27T19-57-59-063Z-z46wkbxj2.jpg", // NEW: Mixed in
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@f6ab66f327d056ff2f338868c400957dee1b4363/uploads/2025-08-27T19-58-28-593Z-1k4la787e.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@6c1ebe97238aa939f9c62d77a4a7b3e8b947697d/uploads/2025-08-27T19-59-07-995Z-vp3zafjzo.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@8bc0183d9d2be8565d67369ea210032ecdc31251/uploads/2025-08-27T19-59-34-111Z-i6g0wosqd.jpg", // NEW: Mixed in
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@aa6119ed58b6243eae00187bc0e51c0922b17e57/uploads/2025-08-27T20-00-05-672Z-5u27owe0j.png",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@b6c196abd3053865ebd6f4af7d403b211e6c8844/uploads/2025-08-27T20-00-30-094Z-q2mep6u54.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@b41dbf3aa513deb22fd113f00b3f18d4f652cd88/uploads/2025-08-27T20-00-52-300Z-w8wftakfd.jpg", // NEW: Mixed in
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@9aa5c6ba24adf59ee2b6f927857a349ca3971825/uploads/2025-08-27T20-01-22-000Z-pwk8xisyj.jpg", // MOVED: Now 20th (was 1st)
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@19d1211d527be81ae5a44bc42005aa2e7c728e35/uploads/2025-08-27T20-01-49-220Z-0kkn54ulz.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@8049bc5007e88881f28262f2dafeeeb59ba57c6c/uploads/2025-08-27T20-02-34-241Z-y1n37ru6t.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@62db1d27b600bd4e2338a11196091d23b70bff18/uploads/2025-08-27T20-03-08-706Z-5sbo35m9m.jpg", // NEW: Mixed in
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@cff3344440f422ecfa1dd9cfccedecef7e39302e/uploads/2025-08-27T20-03-35-678Z-85f5l64my.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@67fe4d70b5c5332da5eb8917b8be4361e90e4cce/uploads/2025-08-27T20-04-05-816Z-4kv3gwi4t.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@8552bacb24f3f3b75059a095684debdbfaf42150/uploads/2025-08-27T20-04-31-447Z-b6v3jmx67.jpg",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@e5c45b97e54ca8a5083fdf9e82ee96d31fb54d88/uploads/2025-08-27T20-04-58-414Z-u0mvjhdxe.png",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@4ba05d50b4a80cf58852e035aad62f17025c3a6a/uploads/2025-08-27T20-05-27-572Z-0thl10wzq.png",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@8a5ce070b7dd938be98cb671f7efefcc016850d7/uploads/2025-08-27T20-05-55-267Z-xg640m92f.png",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@cdb6578433468673b89a18654192435c010b4e1f/uploads/2025-08-27T20-06-25-318Z-vg6qlddd6.png",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@f66a68fb4ccacaa87a4d6120ff227a27e7827120/uploads/2025-08-27T20-06-57-094Z-u8n9pqh5t.png",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@7ab7e70c861c88768bed3d31dccd324bc10b1518/uploads/2025-08-27T20-07-33-115Z-0z8tigvpg.png",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@9a65afd5ae67f3e6f61134c9357c263855672d61/uploads/2025-08-27T20-08-02-896Z-b8lxco9b3.png",
    "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@f119c5ff3a556f6abbab2127525e511af5928b32/uploads/2025-08-27T20-08-36-932Z-2ujd5lkqz.png"
  ];

  // Debug: Log the gallery array length
  console.log('Gallery has', galleryImages.length, 'images total');

  // All Forrest Del albums organized in sets of 4
  const albumSets = [
    // Set 1 (Latest releases)
    [
      { id: "01", title: "AURA (DIOR)", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@ee9b4eb4a982d1dc36ff503592eec4821e57d5bc/uploads/2025-09-30T03-25-52-671Z-9bw8k31sp.jpg", spotifyUrl: "https://open.spotify.com/album/2l2MDzrbYTpG2peJgHXZCv", description: "Aura feels like that first time you lock eyes with a woman in her element. Magnetic, effortless, and unforgettable. It's a mix of soulful guitars, smooth vocals, and a groove that puts you in a vibe and keeps you there." },
      { id: "02", title: "DARKNESS", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@62826d71e603f1010b1d4bff81e8f34d808f83b0/uploads/2025-08-27T20-09-55-375Z-q06pmlowv.png", spotifyUrl: "spotify:album:0bDjVav4F5vdSzQdkmvltJ", description: "Forrest's latest single is a throwback to the 80s. The hard hitting electronic synths along with guitar gives a heavy darkwave type of sound. Forrest shows off his range and production skills with this one." },
      { id: "03", title: "I'M HERE", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@eda0fcab69d0e31368a0c2a55e67fd6605c320f0/uploads/2025-08-27T20-10-31-929Z-po77y81ix.jpg", spotifyUrl: "spotify:album:1UK5sDFrlIqQ7Zchif8FSX", description: "This stripped down single shows us all that sometimes less is more. There is a hypnotic but yet chill and calming vibe. It's almost reminiscent of Radiohead or Phoenix but with more soul." },
      { id: "04", title: "BELLA MARIA", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@7e679056f2e5599070eaf1fbc63e1f019ccc5286/uploads/2025-08-27T20-11-53-828Z-rxrhpkdt0.jpg", spotifyUrl: "spotify:album:3YkXwHA2TiRv7HfKQnXIJF", description: "This sexy single combines a stripped down acoustic guitar with some smooth synths and soulful vocals. Forrest is bringing back the early 2000s in this modern love song." }
    ],
    // Set 2 (Mid catalog)
    [
      { id: "05", title: "SHOW ME HOW TO LOVE", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@c2d2d8a0691caa0723323da3ab78cc327d70b7a4/uploads/2025-08-27T20-12-42-722Z-z5yp041b9.png", spotifyUrl: "spotify:album:4NuRBWPy6PZFyBy30efR3L", description: "A blend of soul, afrobeats, and trap. This one is dedicated to all people going through confusing signs in a relationship. Sometimes we just want someone to show us how they want to be loved when we're not on the same page." },
      { id: "06", title: "KISS", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@8b95ac5a5fe45110ad7152aaee5bb30a7ec3f1c5/uploads/2025-08-27T20-13-39-718Z-drum2kkte.jpg", spotifyUrl: "spotify:album:0FzJvXgm1BrrV5bzH3xD2F", description: "Kiss delves into the electronic world as a soft spoken club banger. Forrest's smooth vocals along with some heavy synths sets the right tone for an epic night out. This song is waiting in the shadows to be played and remixed by club DJs." },
      { id: "07", title: "NORTH", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@6022a3e7474d1f4e8c9ff02b0a2b7abe333c9aab/uploads/2025-08-27T20-14-57-410Z-6j9m8snip.jpg", spotifyUrl: "spotify:album:2FkkXl1cn13oeBLHxY9Zvj", description: "This album is meant to feel like you're watching an entire live set at a dive bar somewhere. It's heavily inspired by alternative rock and solo guitarists. This project will take you on a journey of self discovery and reflection." },
      { id: "08", title: "CELLAR DOOR", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@d653595ee2cda4243281b9dbacd99734b44ab8eb/uploads/2025-08-27T20-14-13-942Z-y8gymb8a1.jpg", spotifyUrl: "https://youtu.be/zvq0yuDBYtE", description: "Cellar Door is an experimental beat tape that was sparked by a love for the movie \"Donnie Darko.\" This project takes some of the movie's most pivotal scenes and turns them into hypnotic like instrumentals that will leave the listener intrigued and wanting more. If you're a fan of \"Donnie Darko\" then you will love this instrumental take on the cult classic." }
    ],
    // Set 3 (Earlier releases)
    [
      { id: "09", title: "MONARCH", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@3d9126c3afc1bb6af370b3001533dd19ebfb0a4a/uploads/2025-08-27T20-15-40-366Z-kkevqtsp7.jpg", spotifyUrl: "spotify:album:03xoeEt983fCZgpOsNcf3j", description: "Even though this is technically an EP, it feels like a full studio album. In the story of \"Monarch\" we follow the fictional tale of a king who has lost it all. He relives some of his key life events before he realizes that he has already died and is a ghost. This is a classic tale of \"you don't know what you got until it's gone.\" This is a conceptual, well thought out project that has some jams that are sure to get you moving." },
      { id: "10", title: "SENSATIONS", image: "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@8e55b022de52e80e21154c709823101e0a0dcda5/uploads/2025-08-27T20-16-48-373Z-7sk3t4odx.jpg", spotifyUrl: "spotify:album:3Q03sNLe6esFvsSVxXm4cm", description: "Sensations takes inspiration from funk, soul, rock, and hip hop. It's the perfect album for a summer drive with the windows down. This is the first official album from Forrest Del." }
    ]
  ];

  // Get current set of albums to display
  const getCurrentAlbums = () => {
    return albumSets[currentAlbumSet] || [];
  };

  // Keyboard navigation for gallery and body scroll management
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (selectedImageIndex === null) return;
      
      if (e.key === 'Escape') {
        setSelectedImageIndex(null);
        setIsHoveringGallery(false); // Reset gallery hover state
      } else if (e.key === 'ArrowLeft') {
        setSelectedImageIndex(selectedImageIndex > 0 ? selectedImageIndex - 1 : galleryImages.length - 1);
      } else if (e.key === 'ArrowRight') {
        setSelectedImageIndex(selectedImageIndex < galleryImages.length - 1 ? selectedImageIndex + 1 : 0);
      }
    };

    // Disable body scroll when gallery viewer is open
    if (selectedImageIndex !== null) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyPress);
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      document.body.style.overflow = 'unset'; // Always restore scroll on cleanup
    };
  }, [selectedImageIndex, galleryImages.length]);

  // Gallery horizontal scroll - both mouse and touch
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (isHoveringGallery) {
        e.preventDefault();
        setGalleryTransform(prev => {
          const newTransform = prev - e.deltaY * 2;
          const maxTransform = -(galleryImages.length * 480 - window.innerWidth + 300);
          return Math.max(maxTransform, Math.min(0, newTransform));
        });
      }
    };

    // Touch scroll handling for mobile gallery - Instagram/TikTok style
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    let velocity = 0;
    let lastMoveTime = 0;
    let lastMoveX = 0;
    let momentumAnimationId: number | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      if (isHoveringGallery) {
        // Stop momentum animation immediately when touching
        if (momentumAnimationId) {
          cancelAnimationFrame(momentumAnimationId);
          momentumAnimationId = null;
        }
        
        startX = e.touches[0].clientX;
        lastMoveX = startX;
        lastMoveTime = Date.now();
        isDragging = true;
        velocity = 0;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || !isHoveringGallery) return;
      e.preventDefault();
      currentX = e.touches[0].clientX;
      const now = Date.now();
      const deltaX = currentX - lastMoveX;
      const deltaTime = now - lastMoveTime;
      
      // Calculate velocity for momentum
      if (deltaTime > 0) {
        velocity = deltaX / deltaTime;
      }
      
      setGalleryTransform(prev => {
        // Ultra responsive - 8x sensitivity for instant touch response
        const newTransform = prev + deltaX * 8;
        const maxTransform = -(galleryImages.length * 480 - window.innerWidth + 300);
        return Math.max(maxTransform, Math.min(0, newTransform));
      });
      
      lastMoveX = currentX;
      lastMoveTime = now;
    };

    const handleTouchEnd = () => {
      if (isDragging) {
        isDragging = false;
        
        // Add momentum/inertia like Instagram/TikTok with smooth animation
        if (Math.abs(velocity) > 0.1) {
          let currentVelocity = velocity * 300; // Scale velocity
          const friction = 0.95; // Deceleration factor
          
          const animateMomentum = () => {
            if (Math.abs(currentVelocity) < 1) {
              momentumAnimationId = null;
              return;
            }
            
            setGalleryTransform(prev => {
              const newTransform = prev + currentVelocity;
              const maxTransform = -(galleryImages.length * 480 - window.innerWidth + 300);
              return Math.max(maxTransform, Math.min(0, newTransform));
            });
            
            currentVelocity *= friction;
            momentumAnimationId = requestAnimationFrame(animateMomentum);
          };
          
          momentumAnimationId = requestAnimationFrame(animateMomentum);
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isHoveringGallery, galleryImages.length]);



  return (
    <div className="text-white relative">
      {/* Fixed Hero Background */}
      <div 
        id="hero-bg"
        className="fixed inset-0 bg-cover bg-center bg-fixed transition-all duration-700 ease-out"
        style={{
          backgroundImage: 'url(https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@cea3c6b80417976e59e5b29c0d028753f97b8a1c/uploads/2025-08-27T19-31-44-314Z-3hpp4vxro.jpg)',
          zIndex: -2,
          filter: 'grayscale(100%)'
        }}
      />

      
      {/* Fixed Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 p-8 flex justify-between items-center">
        <div className="text-sm sm:text-lg md:text-2xl lg:text-3xl font-light tracking-[0.15em] sm:tracking-[0.2em] md:tracking-[0.3em] group cursor-pointer relative overflow-hidden whitespace-nowrap">
          <span className="inline-block transition-all duration-500 ease-out group-hover:tracking-[0.2em] sm:group-hover:tracking-[0.3em] md:group-hover:tracking-[0.6em]">
            {'FORREST DEL'.split('').map((letter, index) => (
              <span
                key={index}
                className="inline-block transition-all duration-300 ease-out group-hover:text-white group-hover:transform group-hover:-translate-y-1 group-hover:drop-shadow-[0_4px_8px_rgba(255,255,255,0.3)]"
                style={{
                  transitionDelay: `${index * 50}ms`
                }}
              >
                {letter === ' ' ? '\u00A0' : letter}
              </span>
            ))}
          </span>
          {/* Elegant expanding underline */}
          <div className="absolute -bottom-1 left-0 w-0 h-[2px] bg-gradient-to-r from-white/60 to-white/20 group-hover:w-full transition-all duration-800 ease-out"></div>
        </div>
        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-sm uppercase tracking-widest hover:opacity-70 transition-opacity p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          MENU
        </button>
      </nav>

      {/* Menu Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-95 z-40 flex items-center justify-center">
          <div className="text-center space-y-8">
            <a href="#gallery" className="block text-3xl font-light tracking-wider hover:opacity-70 transition-opacity" onClick={() => setMenuOpen(false)}>GALLERY</a>
            <a href="#music" className="block text-3xl font-light tracking-wider hover:opacity-70 transition-opacity" onClick={() => setMenuOpen(false)}>MUSIC</a>
            <a href="#videos" className="block text-3xl font-light tracking-wider hover:opacity-70 transition-opacity" onClick={() => setMenuOpen(false)}>VIDEOS</a>
            <a href="#contact" className="block text-3xl font-light tracking-wider hover:opacity-70 transition-opacity" onClick={() => setMenuOpen(false)}>CONTACT</a>
          </div>
        </div>
      )}

      {/* Section 01: Hero */}
      <section 
        className="h-screen relative cursor-pointer"
        onMouseEnter={() => {
          const heroBg = document.getElementById('hero-bg');
          if (heroBg) heroBg.style.filter = 'grayscale(0%)';
        }}
        onMouseLeave={() => {
          const heroBg = document.getElementById('hero-bg');
          if (heroBg) heroBg.style.filter = 'grayscale(100%)';
        }}
        onTouchStart={() => {
          const heroBg = document.getElementById('hero-bg');
          if (heroBg) heroBg.style.filter = 'grayscale(0%)';
        }}
        onTouchEnd={() => {
          setTimeout(() => {
            const heroBg = document.getElementById('hero-bg');
            if (heroBg) heroBg.style.filter = 'grayscale(100%)';
          }, 2000);
        }}
      >
        {/* Hero content would go here if needed */}
      </section>

      {/* Section 02: Horizontal Gallery */}
      <section id="gallery" className="py-8 overflow-hidden bg-black bg-opacity-85">
        <div className="h-full flex items-center">
          <div 
            className="flex items-center space-x-6 transition-transform duration-300 ease-out px-8"
            style={{ transform: `translateX(${galleryTransform}px)` }}
            onMouseEnter={() => setIsHoveringGallery(true)}
            onMouseLeave={() => setIsHoveringGallery(false)}
            onTouchStart={() => setIsHoveringGallery(true)}
            onTouchEnd={() => setIsHoveringGallery(false)}
          >
            {galleryImages.map((src, i) => {
              // Create mixed aspect ratios for visual variety - 34 images
              const aspectRatios = [
                "h-[400px] w-[600px]", // 1: Show2 - 16x9 landscape (moved to first)
                "h-[400px] w-[600px]", // 2: 42-DSC06718 - 16x9 landscape
                "h-[500px] w-[375px]", // 3: IMG_6658 - 3x4 portrait
                "h-[600px] w-[337px]", // 4: IMG_6656 - 9x16 tall portrait
                "h-[500px] w-[375px]", // 5: 38-DSC06700 - 3x4 portrait
                "h-[400px] w-[400px]", // 6: 66F1AEA2 - 1x1 square (FIXED: was 16x9, now 1x1)
                "h-[500px] w-[375px]", // 7: 37-DSC06692 - 3x4 portrait
                "h-[500px] w-[375px]", // 8: IMG_9695 - 3x4 portrait
                "h-[500px] w-[375px]", // 9: 26-DSC06483 - 3x4 portrait
                "h-[600px] w-[337px]", // 10: 35952A78 - 9x16 tall portrait (FIXED: was 1x1, now 9x16)
                "h-[500px] w-[375px]", // 11: 26-DSC06483 - 3x4 portrait
                "h-[500px] w-[375px]", // 12: IMG_0344 - 3x4 portrait
                "h-[500px] w-[375px]", // 13: 28FA8D97 - 3x4 portrait
                "h-[400px] w-[400px]", // 14: 31-DSC06629 - 1x1 square
                "h-[500px] w-[375px]", // 15: DFFEBF88 - 3x4 portrait
                "h-[500px] w-[375px]", // 16: IMG_0470 - 3x4 portrait
                "h-[500px] w-[375px]", // 17: 30-DSC06601 - 3x4 portrait
                "h-[600px] w-[337px]", // 18: Basement_Show_Still1 - 9x16 tall portrait
                "h-[600px] w-[337px]", // 19: 5C7F70F9 - 9x16 tall portrait
                "h-[600px] w-[337px]", // 20: 21-DSC06456 - 9x16 tall portrait
                "h-[500px] w-[375px]", // 21: 455341A2 - 3x4 portrait
                "h-[600px] w-[337px]", // 22: 3L3A2450 - 9x16 tall portrait
                "h-[600px] w-[337px]", // 23: 29-DSC06581 - 9x16 tall portrait
                "h-[600px] w-[337px]", // 24: 3L3A2443 - 9x16 tall portrait
                "h-[500px] w-[400px]", // 25: 3B67A346 - 4x5 portrait
                "h-[500px] w-[375px]", // 26: 3L3A2555 - 3x4 portrait
                "h-[600px] w-[337px]", // 27: Basement_Show_Still2 - 9x16 tall portrait
                "h-[400px] w-[600px]", // 28: NashHouse_Still1 - 16x9 landscape (fixed borders)
                "h-[400px] w-[600px]", // 29: NashHouse_Still4 - 16x9 landscape
                "h-[400px] w-[600px]", // 30: NashHouse_Still2 - 16x9 landscape
                "h-[400px] w-[600px]", // 31: NashHouse_Still5 - 16x9 landscape
                "h-[400px] w-[600px]", // 32: Screenshot_2023-06-13_at_1.06.32_PM - 16x9 landscape
                "h-[400px] w-[600px]", // 33: Show1 - 16x9 landscape
                "h-[400px] w-[600px]", // 34: Screenshot_2023-06-13_at_12.43.36_PM - 16x9 landscape
              ];
              return (
                <div
                  key={i}
                  className="group relative flex-shrink-0 cursor-pointer transition-all duration-300 ease-out"
                  style={{
                    transform: 'translateY(0px)',
                    zIndex: 1,
                  }}
                  onMouseEnter={(e) => {
                    // Rise effect
                    e.currentTarget.style.transform = 'translateY(-20px)';
                    e.currentTarget.style.zIndex = '10';
                    
                    // Push adjacent images
                    const prevSibling = e.currentTarget.previousElementSibling as HTMLElement;
                    const nextSibling = e.currentTarget.nextElementSibling as HTMLElement;
                    
                    if (prevSibling) {
                      prevSibling.style.transform = 'translateX(-10px)';
                    }
                    if (nextSibling) {
                      nextSibling.style.transform = 'translateX(10px)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    // Reset position
                    e.currentTarget.style.transform = 'translateY(0px)';
                    e.currentTarget.style.zIndex = '1';
                    
                    // Reset adjacent images
                    const prevSibling = e.currentTarget.previousElementSibling as HTMLElement;
                    const nextSibling = e.currentTarget.nextElementSibling as HTMLElement;
                    
                    if (prevSibling) {
                      prevSibling.style.transform = 'translateX(0px)';
                    }
                    if (nextSibling) {
                      nextSibling.style.transform = 'translateX(0px)';
                    }
                  }}
                  onClick={() => setSelectedImageIndex(i)}
                >
                  <img 
                    src={src} 
                    className={`${aspectRatios[i]} object-cover grayscale-0 md:grayscale md:group-hover:grayscale-0 transition-all duration-500 ease-out`} 
                    alt="" 
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 03: Albums - Desktop Accordion, Mobile Grid */}
      <section id="music" className="bg-black bg-opacity-85">
        {/* Desktop: Original Accordion Design */}
        <div className="hidden md:block h-screen overflow-hidden">
          <div className="h-full flex">
            <ul className="flex h-full w-full transition-all duration-700 ease-out">
              {getCurrentAlbums().map((album) => (
                <li 
                  key={album.id}
                  className="group flex-1 hover:flex-[4] transition-all duration-700 ease-out overflow-hidden cursor-pointer relative"
                  style={{
                    backgroundImage: `url(${album.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    filter: 'grayscale(100%)',
                    transition: 'all 0.5s ease-out'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.filter = 'grayscale(0%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.filter = 'grayscale(100%)';
                  }}
                  onClick={() => setSelectedAlbum(album)}
                >
                  <div className="album h-full relative">
                    {/* Bottom gradient overlay */}
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                    
                    {/* Content overlay */}
                    <div className="absolute inset-0 flex items-end justify-center pb-32">
                      <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 text-center relative z-10">
                        <h3 className="text-2xl font-light tracking-wider text-white mb-4 drop-shadow-lg">{album.title}</h3>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAlbum(album);
                          }}
                          className="border-2 border-white px-8 py-3 text-sm uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 text-white bg-black/70 backdrop-blur-sm"
                        >
                          LEARN MORE
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            
            {/* Desktop Navigation Arrow */}
            <div 
              className="w-20 flex flex-col items-center justify-center bg-black bg-opacity-50 hover:bg-opacity-80 hover:bg-white hover:bg-opacity-10 transition-all duration-300 cursor-pointer border-l border-white border-opacity-20 hover:border-opacity-60 group relative"
              onClick={() => {
                setCurrentAlbumSet((prev) => (prev + 1) % albumSets.length);
              }}
            >
              <div className="absolute inset-0 bg-white bg-opacity-5 animate-pulse"></div>
              <div className="flex flex-col items-center justify-center space-y-4">
                <svg className="w-8 h-8 text-white group-hover:text-gray-200 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <div className="transform rotate-90">
                  <span className="text-xs text-white text-opacity-70 group-hover:text-opacity-100 transition-all duration-300 tracking-widest font-light">
                    {currentAlbumSet + 1}/3
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: Touch-Optimized Grid Design */}
        <div className="md:hidden py-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-light mb-6 tracking-wider">MUSIC</h2>
            <div className="w-16 h-px bg-white mx-auto mb-4"></div>
            <div className="flex justify-center items-center space-x-2 mb-6">
              {albumSets.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentAlbumSet(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    currentAlbumSet === index ? 'bg-white' : 'bg-white bg-opacity-30'
                  }`}
                />
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 px-6">
            {getCurrentAlbums().map((album) => (
              <div 
                key={album.id}
                className="relative aspect-square cursor-pointer group"
                onClick={() => setMobileSelectedAlbum(album)}
              >
                <img 
                  src={album.image} 
                  alt={album.title}
                  className="w-full h-full object-cover transition-all duration-300"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40 group-active:bg-opacity-20 transition-all duration-300"></div>
                <div className="absolute inset-0 flex flex-col justify-end p-4">
                  <div className="text-center">
                    <h3 className="text-sm font-light tracking-wider text-white mb-2 drop-shadow-lg">{album.title}</h3>
                    <div className="text-xs text-white text-opacity-70 mb-3">{album.id}</div>
                    <button className="border border-white px-4 py-2 text-xs uppercase tracking-wider text-white bg-black bg-opacity-50 backdrop-blur-sm w-full">
                      VIEW ALBUM
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Desktop Album Popup */}
      {selectedAlbum && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-8">
          <div className="bg-black border border-white max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="flex">
              <div className="w-1/2">
                <img src={selectedAlbum.image} alt={selectedAlbum.title} className="w-full h-full object-cover" />
              </div>
              <div className="w-1/2 p-8 flex flex-col justify-between">
                <div>
                  <h2 className="text-6xl font-light text-white mb-4">{selectedAlbum.id}</h2>
                  <h3 className="text-2xl font-light text-white mb-2">FORREST DEL</h3>
                  <h4 className="text-xl font-light text-white opacity-70 mb-6">{selectedAlbum.title}</h4>
                  
                  {selectedAlbum.description && (
                    <div className="mb-8">
                      <div className="w-12 h-px bg-white opacity-30 mb-4"></div>
                      <p className="text-white opacity-80 leading-relaxed text-sm font-light tracking-wide">
                        {selectedAlbum.description}
                      </p>
                    </div>
                  )}
                  
                  <button 
                    className="border border-white px-8 py-3 text-sm uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 text-white mb-4"
                    onClick={() => window.open(selectedAlbum.spotifyUrl, '_blank')}
                  >
                    LISTEN NOW
                  </button>
                </div>
                <button 
                  onClick={() => setSelectedAlbum(null)}
                  className="border border-white px-8 py-3 text-sm uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 text-white self-start"
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Full-Screen Album Viewer */}
      {mobileSelectedAlbum && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
          {/* Close button */}
          <button 
            onClick={() => setMobileSelectedAlbum(null)}
            className="absolute top-4 right-4 text-white text-3xl hover:opacity-70 transition-opacity z-10 p-2"
          >
            ×
          </button>
          
          {/* Full-screen album image */}
          <div className="flex-1 relative">
            <img 
              src={mobileSelectedAlbum.image} 
              alt={mobileSelectedAlbum.title} 
              className="w-full h-full object-cover"
            />
            
            {/* Content overlay at bottom */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-6 pb-8">
              <h2 className="text-4xl font-light text-white mb-2">{mobileSelectedAlbum.id}</h2>
              <h3 className="text-lg font-light text-white mb-1">FORREST DEL</h3>
              <h4 className="text-md font-light text-white opacity-70 mb-4">{mobileSelectedAlbum.title}</h4>
              
              {mobileSelectedAlbum.description && (
                <div className="mb-6">
                  <div className="w-8 h-px bg-white opacity-30 mb-3"></div>
                  <p className="text-white opacity-80 leading-relaxed text-sm font-light tracking-wide">
                    {mobileSelectedAlbum.description}
                  </p>
                </div>
              )}
              
              <button 
                className="border border-white px-6 py-3 text-sm uppercase tracking-widest hover:bg-white hover:text-black transition-all duration-300 text-white w-full"
                onClick={() => window.open(mobileSelectedAlbum.spotifyUrl, '_blank')}
              >
                LISTEN NOW
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Gallery Viewer */}
      {selectedImageIndex !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center p-8">
          {/* Close button */}
          <button 
            onClick={() => {
              setSelectedImageIndex(null);
              setIsHoveringGallery(false); // Reset gallery hover state
            }}
            className="absolute top-8 right-8 text-white text-4xl hover:opacity-70 transition-opacity z-10"
          >
            ×
          </button>
          
          {/* Previous button */}
          <button 
            onClick={() => setSelectedImageIndex(selectedImageIndex > 0 ? selectedImageIndex - 1 : galleryImages.length - 1)}
            className="absolute left-8 top-1/2 transform -translate-y-1/2 text-white text-6xl hover:opacity-70 transition-opacity z-10"
          >
            ‹
          </button>
          
          {/* Next button */}
          <button 
            onClick={() => setSelectedImageIndex(selectedImageIndex < galleryImages.length - 1 ? selectedImageIndex + 1 : 0)}
            className="absolute right-8 top-1/2 transform -translate-y-1/2 text-white text-6xl hover:opacity-70 transition-opacity z-10"
          >
            ›
          </button>
          
          {/* Main image container with proper viewport constraints */}
          <div className="w-full h-full flex items-center justify-center">
            <img 
              src={galleryImages[selectedImageIndex]} 
              className="max-w-full max-h-full object-contain"
              style={{
                maxWidth: 'calc(100vw - 160px)', // Account for navigation buttons (80px each side)
                maxHeight: 'calc(100vh - 160px)' // Account for close button and counter (80px each)
              }}
              alt="" 
            />
          </div>
          
          {/* Image counter */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white text-lg">
            {selectedImageIndex + 1} / {galleryImages.length}
          </div>
        </div>
      )}

      {/* Section 04: Music Videos */}
      <section id="videos" className="bg-black bg-opacity-85">
        {[
          { title: "KISS", videoId: "a_mnJBO-6oM" },
          { title: "THIS LUV X OVERRATED", videoId: "_6q_37KMaHw" },
          { title: "REMEMBER THE TIME", videoId: "nZMvLJ9AY-s" },
          { title: "SUGA SUGA", videoId: "ozVbf_-94vw" }
        ].map((video, i) => (
          <VideoSection 
            key={video.videoId}
            videoId={video.videoId}
            title={video.title}
            index={i}
          />
        ))}
      </section>

      {/* Section 07: Upcoming Shows - Only show if there are shows */}
      {!showsLoading && upcomingShows.length > 0 && (
        <section className={`relative py-20 bg-black bg-opacity-85 ${upcomingShows.length <= 1 ? 'min-h-[60vh]' : upcomingShows.length <= 2 ? 'min-h-[80vh]' : 'min-h-screen'}`}>
          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-6xl font-light mb-8 tracking-wider">UPCOMING SHOWS</h2>
              <div className="w-24 h-px bg-white mx-auto mb-12"></div>
            </div>
            
            <div className="max-w-4xl mx-auto space-y-8">
              {upcomingShows.map((show) => (
                <div key={show.id} className="border border-white border-opacity-20 p-8 hover:border-opacity-40 transition-all duration-300">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-2xl font-light mb-2">{show.title}</h3>
                      {show.location && <p className="text-gray-300">{show.location}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-light mb-1">{show.date}</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-gray-400">{show.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}



      {/* Footer */}
      <footer className="relative bg-black bg-opacity-85 py-16">
        <div className="container mx-auto px-6">
          {/* Contact Section */}
          <div className="text-center mb-16">
            <h2 className="text-5xl font-light mb-8 tracking-wider">CONTACT</h2>
            <div className="w-24 h-px bg-white mx-auto mb-12"></div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {/* Booking Requests */}
              <div className="group cursor-pointer">
                <div className="border border-white border-opacity-20 p-8 hover:border-opacity-60 transition-all duration-300 h-full">
                  <div className="mb-6">
                    <svg className="w-12 h-12 mx-auto mb-4 opacity-60 group-hover:opacity-100 transition-opacity duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-light mb-4 tracking-wider">BOOKING REQUESTS</h3>
                  <p className="text-gray-400 mb-6 leading-relaxed">Live performances, festivals, and special events</p>
                  <a 
                    href="mailto:forrestdel@gmail.com?subject=Booking%20Request%20-%20Forrest%20Del&body=Hi%20Forrest%2C%0A%0AI'm%20interested%20in%20booking%20you%20for%3A%0A%0AEvent%20Type%3A%20%0ADate%3A%20%0ALocation%3A%20%0ABudget%3A%20%0A%0APlease%20let%20me%20know%20your%20availability.%0A%0AThank%20you!"
                    className="inline-block border border-white px-6 py-3 text-xs uppercase tracking-wider hover:bg-white hover:text-black transition-all duration-300 min-h-[44px] flex items-center justify-center"
                  >
                    GET IN TOUCH
                  </a>
                </div>
              </div>

              {/* Studio Bookings */}
              <div className="group cursor-pointer">
                <div className="border border-white border-opacity-20 p-8 hover:border-opacity-60 transition-all duration-300 h-full">
                  <div className="mb-6">
                    <svg className="w-12 h-12 mx-auto mb-4 opacity-60 group-hover:opacity-100 transition-opacity duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-light mb-4 tracking-wider">STUDIO BOOKINGS</h3>
                  <p className="text-gray-400 mb-6 leading-relaxed">Recording sessions and studio collaborations</p>
                  <button 
                    onClick={() => setShowStudioModal(true)}
                    className="border border-white px-6 py-3 text-xs uppercase tracking-wider hover:bg-white hover:text-black transition-all duration-300 min-h-[44px] w-full flex items-center justify-center"
                  >
                    BOOK SESSION
                  </button>
                </div>
              </div>

              {/* Songwriter Collaborations */}
              <div className="group cursor-pointer">
                <div className="border border-white border-opacity-20 p-8 hover:border-opacity-60 transition-all duration-300 h-full">
                  <div className="mb-6">
                    <svg className="w-12 h-12 mx-auto mb-4 opacity-60 group-hover:opacity-100 transition-opacity duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-light mb-4 tracking-wider">SONGWRITER COLLABORATIONS</h3>
                  <p className="text-gray-400 mb-6 leading-relaxed">Co-writing and creative partnerships</p>
                  <a 
                    href="mailto:forrestdel@gmail.com?subject=Collaboration%20Inquiry%20-%20Forrest%20Del&body=Hi%20Forrest%2C%0A%0AI'm%20interested%20in%20collaborating%20with%20you%20on%3A%0A%0AProject%20Type%3A%20%0AGenre%2FStyle%3A%20%0ATimeline%3A%20%0A%0APlease%20let%20me%20know%20if%20you're%20available%20for%20a%20collaboration.%0A%0AThank%20you!"
                    className="inline-block border border-white px-6 py-3 text-xs uppercase tracking-wider hover:bg-white hover:text-black transition-all duration-300 min-h-[44px] flex items-center justify-center"
                  >
                    COLLABORATE
                  </a>
                </div>
              </div>


            </div>
          </div>

          {/* Footer Bottom */}
          <div className="border-t border-white border-opacity-20 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="mb-6 md:mb-0 flex flex-col md:flex-row items-center gap-4">
                <p className="text-xl md:text-2xl font-light tracking-wider">FORREST DEL</p>
                <a 
                  href="https://drive.google.com/uc?export=download&id=1Ok2-WeyjgvfR9NpF907JP1Izrx-swLSJ"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 border border-gray-400 border-opacity-40 px-3 py-1 text-gray-400 hover:text-white hover:border-white transition-all duration-300 text-xs uppercase tracking-wider min-h-[44px]"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  EPK
                </a>
              </div>
              
              {/* Desktop: Text + Icons */}
              <div className="hidden md:flex space-x-8">
                <a href="https://open.spotify.com/artist/5d5SSSyUYyDqnFqViSmSkv?si=VeA_FioCS8ut64MtotFdfg" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-300 text-sm uppercase tracking-wider">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
                  </svg>
                  SPOTIFY
                </a>
                <a href="https://www.instagram.com/theforrestdel?utm_source=ig_web_button_share_sheet&igsh=MTR2d3BwOGpha3Yzaw==" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-300 text-sm uppercase tracking-wider">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                  INSTAGRAM
                </a>
                <a href="https://www.youtube.com/@ForrestDel" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-300 text-sm uppercase tracking-wider">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                  YOUTUBE
                </a>
                <a href="https://www.twitch.tv/forrestdel" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-300 text-sm uppercase tracking-wider">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/>
                  </svg>
                  TWITCH
                </a>
                <a href="https://on.soundcloud.com/vDX4hPu3Mreh6SRKt6" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors duration-300 text-sm uppercase tracking-wider">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M1.175 12.225c-.051 0-.094.046-.101.1l-.233 2.154.233 2.105c.007.058.05.098.101.098.05 0 .09-.04.099-.098l.255-2.105-.255-2.154c-.009-.057-.049-.1-.099-.1zm1.49.876c-.057 0-.104.048-.104.109l-.203 1.268.203 1.267c0 .06.047.109.104.109.055 0 .101-.048.101-.109l.232-1.267-.232-1.268c0-.061-.046-.109-.101-.109zm1.407-1.271c-.061 0-.111.054-.111.121l-.191 2.417.191 2.417c0 .067.05.121.111.121s.111-.054.111-.121l.217-2.417-.217-2.417c0-.067-.05-.121-.111-.121zm1.492-1.311c-.063 0-.114.058-.114.128l-.176 3.728.176 3.728c0 .07.051.128.114.128.061 0 .112-.058.112-.128l.201-3.728-.201-3.728c0-.07-.051-.128-.112-.128zm1.493-1.098c-.066 0-.12.061-.12.132l-.163 4.826.163 4.826c0 .071.054.132.12.132.067 0 .12-.061.12-.132l.188-4.826-.188-4.826c0-.071-.053-.132-.12-.132zm1.492-1.406c-.068 0-.124.065-.124.143l-.151 6.232.151 6.232c0 .078.056.143.124.143.069 0 .124-.065.124-.143l.176-6.232-.176-6.232c0-.078-.055-.143-.124-.143zm1.497-1.313c-.07 0-.127.068-.127.15l-.138 7.545.138 7.545c0 .082.057.15.127.15.071 0 .128-.068.128-.15l.164-7.545-.164-7.545c0-.082-.057-.15-.128-.15zm1.495-.876c-.073 0-.132.071-.132.158l-.124 8.421.124 8.421c0 .087.059.158.132.158.074 0 .132-.071.132-.158l.151-8.421-.151-8.421c0-.087-.058-.158-.132-.158zm1.497-1.003c-.076 0-.136.074-.136.165l-.112 9.424.112 9.424c0 .091.06.165.136.165.075 0 .135-.074.135-.165l.139-9.424-.139-9.424c0-.091-.06-.165-.135-.165zm1.497.188c-.078 0-.139.077-.139.171l-.099 9.236.099 9.236c0 .094.061.171.139.171.077 0 .138-.077.138-.171l.127-9.236-.127-9.236c0-.094-.061-.171-.138-.171zm1.497.797c-.081 0-.143.08-.143.178l-.087 8.439.087 8.439c0 .098.062.178.143.178.08 0 .142-.08.142-.178l.114-8.439-.114-8.439c0-.098-.062-.178-.142-.178zm1.497-.37c-.083 0-.146.083-.146.184l-.075 8.809.075 8.809c0 .101.063.184.146.184.082 0 .145-.083.145-.184l.103-8.809-.103-8.809c0-.101-.063-.184-.145-.184zm1.497.96c-.086 0-.149.086-.149.191l-.063 7.849.063 7.849c0 .105.063.191.149.191.085 0 .148-.086.148-.191l.09-7.849-.09-7.849c0-.105-.063-.191-.148-.191zm1.497-.657c-.088 0-.152.089-.152.197l-.051 8.506.051 8.506c0 .108.064.197.152.197.087 0 .151-.089.151-.197l.078-8.506-.078-8.506c0-.108-.064-.197-.151-.197z"/>
                  </svg>
                  SOUNDCLOUD
                </a>
              </div>
              
              {/* Mobile: Icon-Only Grid */}
              <div className="flex md:hidden flex-wrap justify-center gap-4">
                <a href="https://open.spotify.com/artist/5d5SSSyUYyDqnFqViSmSkv?si=VeA_FioCS8ut64MtotFdfg" target="_blank" rel="noopener noreferrer" className="p-3 text-gray-400 hover:text-white transition-colors duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Spotify">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z"/>
                  </svg>
                </a>
                <a href="https://www.instagram.com/theforrestdel?utm_source=ig_web_button_share_sheet&igsh=MTR2d3BwOGpha3Yzaw==" target="_blank" rel="noopener noreferrer" className="p-3 text-gray-400 hover:text-white transition-colors duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Instagram">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <a href="https://www.youtube.com/@ForrestDel" target="_blank" rel="noopener noreferrer" className="p-3 text-gray-400 hover:text-white transition-colors duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="YouTube">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
                <a href="https://www.twitch.tv/forrestdel" target="_blank" rel="noopener noreferrer" className="p-3 text-gray-400 hover:text-white transition-colors duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="Twitch">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/>
                  </svg>
                </a>
                <a href="https://on.soundcloud.com/vDX4hPu3Mreh6SRKt6" target="_blank" rel="noopener noreferrer" className="p-3 text-gray-400 hover:text-white transition-colors duration-300 min-h-[44px] min-w-[44px] flex items-center justify-center" aria-label="SoundCloud">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M1.175 12.225c-.051 0-.094.046-.101.1l-.233 2.154.233 2.105c.007.058.05.098.101.098.05 0 .09-.04.099-.098l.255-2.105-.255-2.154c-.009-.057-.049-.1-.099-.1zm1.49.876c-.057 0-.104.048-.104.109l-.203 1.268.203 1.267c0 .06.047.109.104.109.055 0 .101-.048.101-.109l.232-1.267-.232-1.268c0-.061-.046-.109-.101-.109zm1.407-1.271c-.061 0-.111.054-.111.121l-.191 2.417.191 2.417c0 .067.05.121.111.121s.111-.054.111-.121l.217-2.417-.217-2.417c0-.067-.05-.121-.111-.121zm1.492-1.311c-.063 0-.114.058-.114.128l-.176 3.728.176 3.728c0 .07.051.128.114.128.061 0 .112-.058.112-.128l.201-3.728-.201-3.728c0-.07-.051-.128-.112-.128zm1.493-1.098c-.066 0-.12.061-.12.132l-.163 4.826.163 4.826c0 .071.054.132.12.132.067 0 .12-.061.12-.132l.188-4.826-.188-4.826c0-.071-.053-.132-.12-.132zm1.492-1.406c-.068 0-.124.065-.124.143l-.151 6.232.151 6.232c0 .078.056.143.124.143.069 0 .124-.065.124-.143l.176-6.232-.176-6.232c0-.078-.055-.143-.124-.143zm1.497-1.313c-.07 0-.127.068-.127.15l-.138 7.545.138 7.545c0 .082.057.15.127.15.071 0 .128-.068.128-.15l.164-7.545-.164-7.545c0-.082-.057-.15-.128-.15zm1.495-.876c-.073 0-.132.071-.132.158l-.124 8.421.124 8.421c0 .087.059.158.132.158.074 0 .132-.071.132-.158l.151-8.421-.151-8.421c0-.087-.058-.158-.132-.158zm1.497-1.003c-.076 0-.136.074-.136.165l-.112 9.424.112 9.424c0 .091.06.165.136.165.075 0 .135-.074.135-.165l.139-9.424-.139-9.424c0-.091-.06-.165-.135-.165zm1.497.188c-.078 0-.139.077-.139.171l-.099 9.236.099 9.236c0 .094.061.171.139.171.077 0 .138-.077.138-.171l.127-9.236-.127-9.236c0-.094-.061-.171-.138-.171zm1.497.797c-.081 0-.143.08-.143.178l-.087 8.439.087 8.439c0 .098.062.178.143.178.08 0 .142-.08.142-.178l.114-8.439-.114-8.439c0-.098-.062-.178-.142-.178zm1.497-.37c-.083 0-.146.083-.146.184l-.075 8.809.075 8.809c0 .101.063.184.146.184.082 0 .145-.083.145-.184l.103-8.809-.103-8.809c0-.101-.063-.184-.145-.184zm1.497.96c-.086 0-.149.086-.149.191l-.063 7.849.063 7.849c0 .105.063.191.149.191.085 0 .148-.086.148-.191l.09-7.849-.09-7.849c0-.105-.063-.191-.148-.191zm1.497-.657c-.088 0-.152.089-.152.197l-.051 8.506.051 8.506c0 .108.064.197.152.197.087 0 .151-.089.151-.197l.078-8.506-.078-8.506c0-.108-.064-.197-.151-.197z"/>
                  </svg>
                </a>
              </div>
            </div>
            <div className="text-center mt-8">
              <p className="text-gray-500 text-sm">© 2025 Forrest Del. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Studio Booking Modal */}
      {showStudioModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-black border border-white border-opacity-20 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8 md:p-12">
              {/* Close Button */}
              <div className="flex justify-end mb-6">
                <button 
                  onClick={() => setShowStudioModal(false)}
                  className="text-white hover:text-gray-300 transition-colors duration-300"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Left Side - Pricing Info */}
                <div>
                  <h2 className="text-4xl font-light mb-8 tracking-wider">Book a Session with Forrest Del</h2>
                  
                  <p className="text-gray-300 mb-8 leading-relaxed text-lg">
                    Unlock your creativity or take your skills to the next level. Whether you're looking for a custom songwriting session, personalized guitar lessons, or collaborative production work, book your time with Forrest Del and bring your vision to life.
                  </p>

                  <div className="mb-8">
                    <h3 className="text-2xl font-light mb-6 tracking-wider">Pricing:</h3>
                    <div className="space-y-4">
                      <div className="border-l border-white border-opacity-20 pl-6">
                        <h4 className="text-xl font-light mb-2 tracking-wide">Songwriting Session</h4>
                        <p className="text-gray-400 text-lg">$125/hour</p>
                      </div>
                      <div className="border-l border-white border-opacity-20 pl-6">
                        <h4 className="text-xl font-light mb-2 tracking-wide">Full Track Production</h4>
                        <p className="text-gray-400 text-lg">Starting at $300/song</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-900 bg-opacity-50 p-6 border border-white border-opacity-10 mb-8">
                    <p className="text-sm text-gray-300 mb-3">
                      A $30 reservation fee is required at the time of booking.
                    </p>
                    <p className="text-sm text-gray-300 mb-4">
                      The remaining balance is due upon completion of the session.
                    </p>
                    <p className="text-sm font-medium text-white">
                      100% Satisfaction Guaranteed — or your money back.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <a 
                      href="mailto:forrestdel@gmail.com"
                      className="inline-block w-full text-center border border-white px-6 py-3 text-sm uppercase tracking-wider hover:bg-white hover:text-black transition-all duration-300"
                    >
                      Email for Details
                    </a>
                  </div>
                </div>

                {/* Right Side - Calendly Embed */}
                <div>
                  <h3 className="text-2xl font-light mb-6 tracking-wider text-center">Schedule Your Session</h3>
                  <div className="border border-white border-opacity-20 p-4 bg-white">
                    <iframe
                      src="https://calendly.com/forrestdel/30min"
                      width="100%"
                      height="600"
                      frameBorder="0"
                      title="Schedule Studio Session"
                      className="w-full"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-4 text-center">
                    Choose your preferred date and time. You'll receive confirmation details via email.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}