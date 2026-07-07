// 1. SECURITY CHECK & USER SETUP
const userString = localStorage.getItem('social_user');
let currentUser = null;

if (!userString) {
    alert("You must be logged in to view the feed.");
    window.location.href = "login.html";
} else {
    currentUser = JSON.parse(userString);
    document.getElementById('welcome-message').innerText = `Hello, ${currentUser.username}!`;
    fetchFeed(); 
}

// 2. FETCH THE GLOBAL FEED (Now with Comments & Follows!)
async function fetchFeed() {
    const postsList = document.getElementById('posts-list');
    try {
        const response = await fetch('http://localhost:5000/api/posts');
        const posts = await response.json();

        postsList.innerHTML = ''; 

        if (posts.length === 0) {
            postsList.innerHTML = '<p style="text-align: center; color: #666;">No posts yet. Be the first to say something!</p>';
            return;
        }

        posts.forEach(post => {
            const authorName = post.user ? post.user.username : 'Unknown User';
            const authorId = post.user ? post.user._id : null;
            
            // Like Logic
            const likeCount = post.likes ? post.likes.length : 0;
            const hasLiked = post.likes && post.likes.includes(currentUser.id);
            const btnColor = hasLiked ? '#ff4757' : '#e0e0e0';
            const textColor = hasLiked ? 'white' : '#333';
            
            // Render Comments HTML
            let commentsHTML = '';
            if (post.comments && post.comments.length > 0) {
                post.comments.forEach(comment => {
                    commentsHTML += `<div style="background: #f9f9f9; padding: 8px; border-radius: 5px; margin-top: 5px; font-size: 14px;">
                        <strong>User:</strong> ${comment.text}
                    </div>`;
                });
            }

            const postElement = document.createElement('div');
            postElement.className = 'create-post-box'; 
            
            postElement.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <h4 style="margin-bottom: 5px; color: #4a90e2;">@${authorName}</h4>
                    ${authorId && authorId !== currentUser.id ? 
                        `<button onclick="toggleFollow('${authorId}')" style="padding: 4px 10px; background: #4a90e2; color: white; border: none; border-radius: 4px; cursor: pointer;">Follow</button>` 
                        : ''}
                </div>
                
                <p style="font-size: 16px; color: #333; margin-bottom: 10px;">${post.content}</p>
                
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #eee; padding-top: 10px; margin-bottom: 15px;">
                    <small style="color: #999;">${new Date(post.createdAt).toLocaleString()}</small>
                    <button onclick="toggleLike('${post._id}')" style="padding: 5px 12px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; background-color: ${btnColor}; color: ${textColor}; transition: 0.3s;">
                        ${hasLiked ? '❤️ Liked' : '🤍 Like'} (${likeCount})
                    </button>
                </div>

                <div style="border-top: 1px solid #eee; padding-top: 10px;">
                    <h5 style="margin-bottom: 10px; color: #666;">Comments</h5>
                    <div style="margin-bottom: 10px; max-height: 150px; overflow-y: auto;">
                        ${commentsHTML || '<p style="font-size: 13px; color: #999;">No comments yet.</p>'}
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="comment-input-${post._id}" placeholder="Write a comment..." style="flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 4px; outline: none;">
                        <button onclick="addComment('${post._id}')" style="padding: 8px 15px; background: #2ed573; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">Reply</button>
                    </div>
                </div>
            `;
            postsList.appendChild(postElement);
        });
    } catch (error) {
        postsList.innerHTML = '<p style="text-align: center; color: red;">Failed to load feed.</p>';
    }
}

// 3. CREATE A NEW POST
const postBtn = document.getElementById('post-btn');
if (postBtn) {
    postBtn.addEventListener('click', async () => {
        const content = document.getElementById('post-content').value;
        if (!content.trim()) return alert("Post cannot be empty!");

        try {
            const response = await fetch('http://localhost:5000/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id, content: content })
            });

            if (response.ok) {
                document.getElementById('post-content').value = ''; 
                fetchFeed(); 
            }
        } catch (error) { alert("Server connection failed."); }
    });
}

// 4. ACTION CONTROLLERS (Likes, Comments, Follows)
window.toggleLike = async function(postId) {
    await fetch(`http://localhost:5000/api/posts/${postId}/like`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
    });
    fetchFeed();
}

window.addComment = async function(postId) {
    const inputField = document.getElementById(`comment-input-${postId}`);
    const text = inputField.value;
    
    if (!text.trim()) return;

    await fetch(`http://localhost:5000/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, text: text })
    });
    fetchFeed();
}

window.toggleFollow = async function(targetUserId) {
    await fetch(`http://localhost:5000/api/users/${targetUserId}/follow`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUserId: currentUser.id })
    });
    alert("Follow status updated!"); // Simple feedback for the UI
    fetchFeed();
}

// 5. LOGOUT LOGIC
document.getElementById('logout-btn')?.addEventListener('click', () => {
    localStorage.removeItem('social_user');
    window.location.href = "login.html";
});