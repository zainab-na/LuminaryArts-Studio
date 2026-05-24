let selectedRating = 0;

function setRating(val) {
  selectedRating = val;
  document.getElementById('ratingValue').value = val;
  document.querySelectorAll('.star').forEach(s => {
    s.classList.toggle('active', parseInt(s.dataset.val) <= val);
  });
}

async function submitReview() {
  const alertEl = document.getElementById('reviewAlert');
  const success = document.getElementById('reviewSuccess');
  alertEl.style.display = 'none';

  const service = document.getElementById('reviewService').value;
  const rating = selectedRating;
  const comment = document.getElementById('reviewComment').value;

  if (!rating) {
    alertEl.textContent = 'Please select a star rating.';
    alertEl.className = 'alert-custom alert-error';
    alertEl.style.display = 'block';
    return;
  }
  if (!comment.trim()) {
    alertEl.textContent = 'Please write a comment.';
    alertEl.className = 'alert-custom alert-error';
    alertEl.style.display = 'block';
    return;
  }

  try {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service, rating, comment })
    });
    const data = await res.json();
    if (res.ok) {
      success.style.display = 'block';
      document.getElementById('reviewComment').value = '';
      setRating(0);
      loadReviews();
    } else {
      alertEl.textContent = data.message || 'Please login to submit a review.';
      alertEl.className = 'alert-custom alert-error';
      alertEl.style.display = 'block';
    }
  } catch (err) {
    alertEl.textContent = 'Something went wrong.';
    alertEl.className = 'alert-custom alert-error';
    alertEl.style.display = 'block';
  }
}

async function loadReviews() {
  const list = document.getElementById('reviewsList');
  try {
    const res = await fetch('/api/reviews');
    const data = await res.json();
    if (!data.reviews || data.reviews.length === 0) {
      list.innerHTML = '<p class="text-muted">No reviews yet. Be the first!</p>';
      return;
    }
    list.innerHTML = data.reviews.map(r => `
      <div class="review-card">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <div class="review-name">${r.userName || 'Anonymous'}</div>
            <div class="review-service">${r.service}</div>
          </div>
          <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
        </div>
        <div class="review-comment">${r.comment}</div>
        <div class="review-date mt-2">${new Date(r.createdAt).toLocaleDateString()}</div>
      </div>
    `).join('');
  } catch (err) {
    list.innerHTML = '<p class="text-muted">Failed to load reviews.</p>';
  }
}

document.addEventListener('DOMContentLoaded', loadReviews);