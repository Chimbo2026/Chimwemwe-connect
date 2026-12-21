import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import { getFirestore, collection, query, where, limit, getDocs } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';
import { firebaseConfig } from '../data/firebase-config.js';
import { storyCard } from './story-card.js';
const host = document.getElementById('published-stories');
if (host) {
  const db = getFirestore(initializeApp(firebaseConfig, 'public-stories'));
  getDocs(query(collection(db, 'studentStories'), where('status', '==', 'published'), limit(100))).then(snapshot => {
    host.replaceChildren();
    if (snapshot.empty) { host.textContent = 'Student stories will appear here when students have given permission to publish them.'; return; }
    const stories = snapshot.docs.map(entry => entry.data());
    stories.sort((a,b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
      (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0));
    for (const story of stories) host.append(storyCard(story));
  }).catch(() => { host.textContent = 'Student stories are temporarily unavailable. Please try again later.'; });
}
