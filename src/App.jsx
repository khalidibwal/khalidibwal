import { useState, useEffect } from 'react';
import { db } from './Firebase';
import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  onSnapshot, 
  query, 
  orderBy 
} from "firebase/firestore";
import { Heart, X, Flame, MessageCircle, RefreshCw, Plus } from 'lucide-react';

export default function App() {
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [matches, setMatches] = useState([]);
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingDummy, setAddingDummy] = useState(false);
  const [startX, setStartX] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState(null);

  // Realtime Profiles
  useEffect(() => {
    const q = query(collection(db, "profiles"), orderBy("createdAt", "desc"));
    
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProfiles(data);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Realtime Matches & Chats
  useEffect(() => {
    const unsubMatches = onSnapshot(collection(db, "matches"), (snap) => {
      setMatches(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubChats = onSnapshot(collection(db, "chats"), (snap) => {
      setChats(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubMatches();
      unsubChats();
    };
  }, []);

  const handleSwipe = async (direction) => {
    if (profiles.length === 0 || currentIndex >= profiles.length) return;

    const profile = profiles[currentIndex];
    setSwipeDirection(direction);

    setTimeout(async () => {
      try {
        if (direction === "right") {
          await addDoc(collection(db, "matches"), {
            profileId: profile.id,
            name: profile.name,
            photo: profile.photo,
            bio: profile.bio || "",
            createdAt: serverTimestamp()
          });

          await addDoc(collection(db, "chats"), {
            profileId: profile.id,
            name: profile.name,
            photo: profile.photo,
            lastMessage: "Halo 👋 Mau kenalan?",
            createdAt: serverTimestamp()
          });
        }
      } catch (err) {
        console.error("Error:", err);
      }

      setProfiles(prev => prev.filter((_, i) => i !== currentIndex));
      setCurrentIndex(0);
      setSwipeDirection(null);
    }, 180);
  };

  // === FUNGSI TAMBAH PROFIL DUMMY CEPAT ===
  const addDummyProfiles = async () => {
    setAddingDummy(true);

    const dummyProfiles = [
      {
        name: "Sinta, 23",
        location: "Jakarta Selatan • 3 km",
        bio: "Pecinta kopi dan kucing 🐱☕",
        photo: "https://picsum.photos/id/64/600/800",
        createdAt: serverTimestamp()
      },
      {
        name: "Rian, 26",
        location: "Depok • 12 km",
        bio: "Gamer & suka traveling ✈️",
        photo: "https://picsum.photos/id/201/600/800",
        createdAt: serverTimestamp()
      },
      {
        name: "Nadia, 24",
        location: "Tangerang • 8 km",
        bio: "Senang fotografi dan musik 🎸",
        photo: "https://picsum.photos/id/29/600/800",
        createdAt: serverTimestamp()
      }
    ];

    try {
      for (const prof of dummyProfiles) {
        await addDoc(collection(db, "profiles"), prof);
      }
      alert("✅ 3 profil dummy berhasil ditambahkan!");
    } catch (error) {
      console.error("Gagal menambahkan dummy:", error);
      alert("Terjadi kesalahan saat menambahkan profil.");
    } finally {
      setAddingDummy(false);
    }
  };

  const currentProfile = profiles[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <RefreshCw size={40} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-black min-h-screen text-white flex flex-col">

      {/* Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <Flame className="text-red-500" size={34} />
          <span className="font-bold text-2xl tracking-tighter">tinder</span>
        </div>
        <RefreshCw size={24} className="text-gray-400 cursor-pointer hover:text-white" 
          onClick={() => setCurrentIndex(0)} />
      </div>

      {/* Main Card Area */}
      <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
        {currentProfile ? (
          <div
            className={`w-[340px] h-[520px] bg-white rounded-3xl overflow-hidden shadow-2xl relative transition-all duration-200 ${
              swipeDirection === 'right' ? 'translate-x-[400px] rotate-12 opacity-0' : 
              swipeDirection === 'left' ? '-translate-x-[400px] -rotate-12 opacity-0' : ''
            }`}
            onTouchStart={(e) => setStartX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const diff = e.changedTouches[0].clientX - startX;
              if (diff > 80) handleSwipe("right");
              else if (diff < -80) handleSwipe("left");
            }}
          >
            <img 
              src={currentProfile.photo} 
              alt={currentProfile.name} 
              className="w-full h-full object-cover" 
            />

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 text-white">
              <h2 className="text-4xl font-bold">{currentProfile.name}</h2>
              <p className="text-xl mt-1">{currentProfile.location}</p>
              {currentProfile.bio && <p className="mt-4 text-lg">{currentProfile.bio}</p>}
            </div>
          </div>
        ) : (
          /* EMPTY STATE DENGAN TOMBOL CEPAT */
          <div className="text-center px-6">
            <div className="text-7xl mb-6">🎉</div>
            <h2 className="text-3xl font-bold mb-2">Semua profil sudah dilihat!</h2>
            <p className="text-gray-400 mb-8">Tambahkan profil baru untuk melanjutkan</p>

            <div className="space-y-4">
              <button
                onClick={addDummyProfiles}
                disabled={addingDummy}
                className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 py-4 rounded-3xl font-semibold flex items-center justify-center gap-3 disabled:opacity-70"
              >
                <Plus size={24} />
                {addingDummy ? "Menambahkan..." : "Tambah Profil Cepat (Testing)"}
              </button>

              <button
                onClick={() => setCurrentIndex(0)}
                className="w-full bg-zinc-800 hover:bg-zinc-700 py-4 rounded-3xl font-semibold flex items-center justify-center gap-3"
              >
                <RefreshCw size={22} />
                Refresh Halaman
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-10">
              Atau tambahkan manual di Firestore → koleksi <span className="font-mono">profiles</span>
            </p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {currentProfile && (
        <div className="flex justify-center gap-8 pb-10">
          <button
            onClick={() => handleSwipe("left")}
            className="w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center text-red-500 hover:scale-110 active:scale-95 transition-all"
          >
            <X size={36} strokeWidth={3} />
          </button>

          <button
            onClick={() => handleSwipe("right")}
            className="w-20 h-20 bg-white rounded-full shadow-2xl flex items-center justify-center text-green-500 hover:scale-110 active:scale-95 transition-all ring-4 ring-green-400/30"
          >
            <Heart size={42} strokeWidth={3} />
          </button>
        </div>
      )}

      {/* Matches & Chats Preview */}
      <div className="p-6 border-t border-zinc-800 text-sm">
        <div className="flex justify-between mb-4">
          <span>Matches ({matches.length})</span>
          <span>Chats ({chats.length})</span>
        </div>
      </div>
    </div>
  );
}