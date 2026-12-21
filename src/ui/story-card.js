import { validStoryPhoto } from './story-photo.js';

export function storyCard(story) {
  const card = document.createElement('article');
  card.className = 'student-story-card';
  if (story.featured) {
    const badge = document.createElement('span');
    badge.className = 'story-badge'; badge.textContent = 'Featured story'; card.append(badge);
  }
  if (validStoryPhoto(story.photo)) {
    const image = document.createElement('img');
    image.src = story.photo; image.alt = 'Photo of ' + (story.name || 'student');
    image.className = 'story-portrait'; image.loading = 'lazy'; card.append(image);
  }
  const body = document.createElement('div'); body.className = 'story-body';
  const title = document.createElement('h3'); title.textContent = story.headline || (story.name || 'Student') + '’s experience';
  const quote = document.createElement('blockquote'); quote.textContent = story.quote || 'Your approved quote will appear here.';
  const caption = document.createElement('p'); caption.className = 'story-credit';
  caption.textContent = [story.name, story.country, story.university, story.program, story.intake].filter(Boolean).join(' · ');
  body.append(title, quote, caption); card.append(body);
  return card;
}
