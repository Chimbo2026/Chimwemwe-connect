import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import { getFirestore, collection, query, where, limit, getDocs } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';
import { firebaseConfig } from '../data/firebase-config.js';
const host = document.getElementById('published-stories');
if (host) {
  const db = getFirestore(initializeApp(firebaseConfig, 'public-stories'));
  getDocs(query(collection(db, 'studentStories'), where('status', '==', 'published'), limit(100))).then(snapshot => {
    host.replaceChildren();
    if (snapshot.empty) { host.textContent = 'Student stories will appear here when students have given permission to publish them.'; return; }
    for (const entry of snapshot.docs) {
      const story = entry.data(), figure = document.createElement('figure');
      const quote = document.createElement('blockquote'), caption = document.createElement('figcaption');
      quote.textContent = story.quote;
      caption.textContent = [story.name, story.country, story.university, story.program, story.intake].join(' · ');
      figure.append(quote, caption); host.append(figure);
    }
  }).catch(() => { host.textContent = 'Student stories are temporarily unavailable. Please try again later.'; });
}
