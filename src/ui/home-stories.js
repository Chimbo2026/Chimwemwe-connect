import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import { getFirestore, collection, query, where, limit, getDocs } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';
import { firebaseConfig } from '../data/firebase-config.js';
import { storyCard } from './story-card.js';

const host = document.getElementById('home-stories');
const message = document.getElementById('home-stories-message');
if (host && message) {
  const db = getFirestore(initializeApp(firebaseConfig, 'homepage-stories'));
  getDocs(query(collection(db, 'studentStories'), where('status', '==', 'published'), limit(100)))
    .then(snapshot => {
      const stories = snapshot.docs.map(entry => entry.data())
        .filter(story => story.consent === true && story.consentAt)
        .sort((a,b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0))
        .slice(0, 3);
      if (!stories.length) {
        message.textContent = 'Student stories will appear here when students have agreed to share their experiences.';
        return;
      }
      for (const story of stories) {
        const safeStory = { ...story, photo: story.photoConsent === true ? story.photo : '' };
        host.append(storyCard(safeStory));
      }
      message.hidden = true;
    })
    .catch(() => {
      message.textContent = 'Student stories are temporarily unavailable. Visit the stories page to try again.';
    });
}
