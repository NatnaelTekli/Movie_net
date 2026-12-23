import { initializeApp } from "firebase/app";
import {
  collection,
  getDocs,
  query,
  where,
  limit,
  orderBy,
  addDoc,
  updateDoc,
  doc,
  increment,
  getFirestore
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export const updateSearchCount = async (searchTerm, movie) => {
  try {
    const moviesRef = collection(db, "movies");
    const q = query(moviesRef, where('searchTerm', "==", searchTerm));

    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const movieDoc = snapshot.docs[0];
      const movieRef = doc(db, "movies", movieDoc.id);

      await updateDoc(movieRef, {
        count: increment(1)
      });

    } else {
      await addDoc(moviesRef, {
        searchTerm: searchTerm,
        count: 1,
        movie_id: movie.id,
        title: movie.title,
        poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
      });
    }

  } catch (error) {
    console.error('Error updating search count:', error);
  }
}

export const getTrendingMovies = async () => {
  try {
    const moviesRef = collection(db, "movies");
    const q = query(
      moviesRef,
      orderBy('count', 'desc'),
      limit(5)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      ...doc.data(),
      $id: doc.id
    }))

  } catch (error) {
    console.error('Error fetching trending movies:', error);
  }
}