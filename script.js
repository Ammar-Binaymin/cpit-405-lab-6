// Cookie utility functions
function setCookie(name, value, days) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = "expires=" + date.toUTCString();
    document.cookie = name + "=" + value + ";" + expires + ";path=/";
}

function getCookie(name) {
    const nameEQ = name + "=";
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
        let cookie = cookies[i].trim();
        if (cookie.indexOf(nameEQ) === 0) {
            return cookie.substring(nameEQ.length);
        }
    }
    return null;
}

function deleteCookie(name) {
    document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

// Global variables
let likeCount = 42;
let dislikeCount = 13;
let comments = [];
let hasVoted = false;
let voteType = null; // 'like' or 'dislike'
const MAX_CHARS = 500;

// DOM elements
const likeBtn = document.getElementById('likeBtn');
const dislikeBtn = document.getElementById('dislikeBtn');
const likeCountElement = document.getElementById('likeCount');
const dislikeCountElement = document.getElementById('dislikeCount');
const totalVotesElement = document.getElementById('totalVotes');
const likeProgressElement = document.getElementById('likeProgress');
const commentInput = document.getElementById('commentInput');
const submitBtn = document.getElementById('submitBtn');
const clearBtn = document.getElementById('clearBtn');
const resetBtn = document.getElementById('resetBtn');
const commentsDisplay = document.getElementById('commentsDisplay');
const charCountElement = document.getElementById('charCount');
const commentCountElement = document.getElementById('commentCount');

// Initialize the application
function init() {
    // Load state from cookies
    loadStateFromCookies();
    
    // Set up event listeners
    likeBtn.addEventListener('click', handleLikeClick);
    dislikeBtn.addEventListener('click', handleDislikeClick);
    submitBtn.addEventListener('click', handleCommentSubmit);
    clearBtn.addEventListener('click', handleClearInput);
    resetBtn.addEventListener('click', handleReset);
    commentInput.addEventListener('input', handleInputChange);
    
    // Update UI
    updateUI();
}

// Load state from cookies
function loadStateFromCookies() {
    // Load like count
    const savedLikeCount = getCookie('likeCount');
    if (savedLikeCount !== null) {
        likeCount = parseInt(savedLikeCount);
    }
    
    // Load dislike count
    const savedDislikeCount = getCookie('dislikeCount');
    if (savedDislikeCount !== null) {
        dislikeCount = parseInt(savedDislikeCount);
    }
    
    // Load user's vote
    const savedVote = getCookie('userVote');
    if (savedVote !== null) {
        hasVoted = true;
        voteType = savedVote;
    }
    
    // Load comments
    const savedComments = getCookie('comments');
    if (savedComments !== null) {
        try {
            comments = JSON.parse(decodeURIComponent(savedComments));
        } catch (e) {
            comments = [];
        }
    }
}

// Save state to cookies
function saveStateToCookies() {
    setCookie('likeCount', likeCount, 30);
    setCookie('dislikeCount', dislikeCount, 30);
    if (hasVoted) {
        setCookie('userVote', voteType, 30);
    }
    if (comments.length > 0) {
        setCookie('comments', encodeURIComponent(JSON.stringify(comments)), 30);
    }
}

// Handle like button click
function handleLikeClick() {
    if (hasVoted) {
        showMessage('You have already voted! 🗳️', 'error');
        return;
    }
    
    likeCount++;
    hasVoted = true;
    voteType = 'like';
    
    // Add animation
    likeBtn.classList.add('voted');
    
    saveStateToCookies();
    updateUI();
    showMessage('Thanks for your Like! 👍', 'success');
}

// Handle dislike button click
function handleDislikeClick() {
    if (hasVoted) {
        showMessage('You have already voted! 🗳️', 'error');
        return;
    }
    
    dislikeCount++;
    hasVoted = true;
    voteType = 'dislike';
    
    // Add animation
    dislikeBtn.classList.add('voted');
    
    saveStateToCookies();
    updateUI();
    showMessage('Thanks for your Dislike! 👎', 'success');
}

// Handle input change for character count
function handleInputChange() {
    const currentLength = commentInput.value.length;
    charCountElement.textContent = currentLength;
    
    // Limit characters
    if (currentLength > MAX_CHARS) {
        commentInput.value = commentInput.value.substring(0, MAX_CHARS);
        charCountElement.textContent = MAX_CHARS;
        showMessage(`Maximum ${MAX_CHARS} characters allowed!`, 'error');
    }
    
    // Change color based on length
    if (currentLength > MAX_CHARS * 0.9) {
        charCountElement.style.color = '#f5576c';
    } else if (currentLength > MAX_CHARS * 0.7) {
        charCountElement.style.color = '#ff9800';
    } else {
        charCountElement.style.color = '#667eea';
    }
}

// Handle comment submission
function handleCommentSubmit() {
    const commentText = commentInput.value.trim();
    
    if (commentText === '') {
        showMessage('Please write something before posting! ✍️', 'error');
        commentInput.focus();
        return;
    }
    
    // Check if user has already submitted a comment
    const hasCommented = getCookie('hasCommented');
    if (hasCommented === 'true') {
        showMessage('You can only post one comment! 📝', 'error');
        return;
    }
    
    // Add comment
    const comment = {
        text: commentText,
        date: new Date().toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    };
    
    comments.unshift(comment); // Add to beginning
    
    // Save to cookies
    setCookie('hasCommented', 'true', 30);
    saveStateToCookies();
    
    // Clear input and update UI
    commentInput.value = '';
    charCountElement.textContent = '0';
    updateUI();
    showMessage('Your comment has been posted! 🎉', 'success');
}

// Handle clear input button
function handleClearInput() {
    commentInput.value = '';
    charCountElement.textContent = '0';
    charCountElement.style.color = '#667eea';
    commentInput.focus();
}

// Handle reset button
function handleReset() {
    const confirmed = confirm('🔄 Are you sure you want to reset everything?\n\nThis will:\n• Reset all votes to default\n• Clear all comments\n• Allow you to vote and comment again');
    
    if (!confirmed) {
        return;
    }
    
    // Reset counts to original values
    likeCount = 42;
    dislikeCount = 13;
    
    // Reset user state
    hasVoted = false;
    voteType = null;
    
    // Clear comments
    comments = [];
    
    // Delete all cookies
    deleteCookie('likeCount');
    deleteCookie('dislikeCount');
    deleteCookie('userVote');
    deleteCookie('comments');
    deleteCookie('hasCommented');
    
    // Clear input
    commentInput.value = '';
    charCountElement.textContent = '0';
    charCountElement.style.color = '#667eea';
    
    // Remove voted classes
    likeBtn.classList.remove('voted');
    dislikeBtn.classList.remove('voted');
    
    // Update UI
    updateUI();
    showMessage('Everything has been reset! Start fresh! 🔄', 'info');
}

// Update the user interface
function updateUI() {
    // Update counts
    likeCountElement.textContent = likeCount;
    dislikeCountElement.textContent = dislikeCount;
    
    // Update total votes
    const totalVotes = likeCount + dislikeCount;
    totalVotesElement.textContent = totalVotes;
    
    // Update progress bar
    const likePercentage = (likeCount / totalVotes) * 100;
    likeProgressElement.style.width = likePercentage + '%';
    
    // Update button states
    if (hasVoted) {
        likeBtn.classList.add('disabled');
        dislikeBtn.classList.add('disabled');
        
        if (voteType === 'like') {
            likeBtn.classList.add('voted');
        } else if (voteType === 'dislike') {
            dislikeBtn.classList.add('voted');
        }
    } else {
        likeBtn.classList.remove('disabled', 'voted');
        dislikeBtn.classList.remove('disabled', 'voted');
    }
    
    // Update comment count
    commentCountElement.textContent = comments.length;
    
    // Display comments
    displayComments();
}

// Display comments
function displayComments() {
    if (comments.length === 0) {
        commentsDisplay.innerHTML = '<p style="text-align: center; color: #999; padding: 30px; font-style: italic;">No comments yet. Be the first to share your thoughts! 💭</p>';
        return;
    }
    
    commentsDisplay.innerHTML = comments.map((comment, index) => `
        <div class="comment-item" style="animation-delay: ${index * 0.1}s">
            <p>${escapeHtml(comment.text)}</p>
            <div class="comment-date">${comment.date}</div>
        </div>
    `).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show message to user
function showMessage(message, type) {
    // Remove any existing messages
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Insert message at top of comments section
    const commentsSection = document.querySelector('.comments-section');
    commentsSection.insertBefore(messageDiv, commentsSection.firstChild);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'fadeInUp 0.5s ease reverse';
        setTimeout(() => {
            messageDiv.remove();
        }, 500);
    }, 4000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
