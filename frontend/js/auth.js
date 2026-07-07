// --- SIGNUP LOGIC ---
const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('http://localhost:5000/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert("Account created! Please log in.");
                window.location.href = 'login.html';
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert("Server connection failed.");
        }
    });
}

// --- LOGIN LOGIC ---
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // THE SECRET WEAPON: Save the user's identity to browser memory!
                localStorage.setItem('social_user', JSON.stringify(data.user));
                
                alert("Login successful!");
                window.location.href = 'feed.html'; // We will build this next!
            } else {
                alert(data.message);
            }
        } catch (error) {
            alert("Server connection failed.");
        }
    });
}