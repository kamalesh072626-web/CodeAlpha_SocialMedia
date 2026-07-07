const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // Security tool for scrambling passwords
require('dotenv').config(); 

// --- DATABASE BLUEPRINTS (MODELS) ---
// We must import these before we use them in our routes!
const User = require('./models/User');
const Post = require('./models/Post');
// (We will import the Post model here when we build the feed)

const app = express();
const PORT = process.env.PORT || 5000;

// --- MIDDLEWARE ---
// These act as the bouncers for our server, allowing data to flow in securely
app.use(cors());
app.use(express.json());

// --- CLOUD DATABASE CONNECTION ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("🟢 Connected to MongoDB: Social Media Edition!"))
    .catch((error) => console.error("🔴 MongoDB connection error:", error));

// --- API ROUTES ---

// 0. A simple test route to ensure the server is alive
app.get('/', (req, res) => {
    res.send("Welcome to the Social Media API");
});

// 1. User Registration (Signup)
app.post('/api/signup', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if someone already claimed this email or username
        const existingUser = await User.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).json({ message: "Username or email already in use." });
        }

        // Securely scramble the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Save the new user to the cloud
        const newUser = new User({
            username,
            email,
            password: hashedPassword
        });
        await newUser.save();

        res.status(201).json({ message: "Social account created successfully!" });

    } catch (error) {
        console.error("Signup error:", error);
        res.status(500).json({ message: "Server error during registration." });
    }
});

// 2. User Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Search the database for this specific email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password." });
        }

        // Compare the password they typed with the scrambled one in the database
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid email or password." });
        }

        // If everything matches, let them in and send back their digital ID card!
        res.status(200).json({ 
            message: "Welcome to the network!",
            user: {
                id: user._id,
                username: user.username,
                profilePic: user.profilePic
            }
        });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Server error during login." });
    }
});

// --- CONTENT ENGINE (POSTS) ---

// 1. Create a new post
app.post('/api/posts', async (req, res) => {
    try {
        const { userId, content } = req.body;

        // Create the post and link it to the specific user's ID
        const newPost = new Post({
            user: userId,
            content: content
        });
        
        await newPost.save();
        res.status(201).json({ message: "Post published successfully!", post: newPost });

    } catch (error) {
        console.error("Error creating post:", error);
        res.status(500).json({ message: "Server error while posting." });
    }
});

// 2. Fetch the global feed
app.get('/api/posts', async (req, res) => {
    try {
        // Find all posts, sort by newest first (-1), and grab the user's name and picture!
        const posts = await Post.find()
            .populate('user', 'username profilePic') 
            .sort({ createdAt: -1 });
            
        res.status(200).json(posts);

    } catch (error) {
        console.error("Error fetching feed:", error);
        res.status(500).json({ message: "Server error while fetching posts." });
    }
});

// 3. Like or Unlike a post
app.put('/api/posts/:id/like', async (req, res) => {
    try {
        const postId = req.params.id; // The ID of the post being liked
        const { userId } = req.body;  // The ID of the user clicking the button

        // Find the specific post in the database
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Check if this user's ID is already inside the post's 'likes' array
        const hasLiked = post.likes.includes(userId);

        if (hasLiked) {
            // UNLIKE: Filter the user's ID out of the array
            post.likes = post.likes.filter(id => id.toString() !== userId);
        } else {
            // LIKE: Push the user's ID into the array
            post.likes.push(userId);
        }

        // Save the updated post back to the cloud
        await post.save();
        
        // Send back the new total number of likes so the frontend can update immediately
        res.status(200).json({ 
            message: hasLiked ? "Post unliked" : "Post liked", 
            likesCount: post.likes.length 
        });

    } catch (error) {
        console.error("Error toggling like:", error);
        res.status(500).json({ message: "Server error while liking post." });
    }
});

// --- ENGAGEMENT PHASE 2 (COMMENTS & FOLLOWS) ---

// 4. Add a comment to a post
app.post('/api/posts/:id/comment', async (req, res) => {
    try {
        const postId = req.params.id;
        const { userId, text } = req.body;

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Push the new comment object into the post's comments array
        post.comments.push({ user: userId, text: text });
        await post.save();

        res.status(201).json({ message: "Comment added successfully!" });
    } catch (error) {
        console.error("Error adding comment:", error);
        res.status(500).json({ message: "Server error while commenting." });
    }
});

// 5. Follow or Unfollow a user
app.put('/api/users/:id/follow', async (req, res) => {
    try {
        const targetUserId = req.params.id; // The person being followed
        const { currentUserId } = req.body; // The person clicking the button

        if (targetUserId === currentUserId) {
            return res.status(400).json({ message: "You cannot follow yourself." });
        }

        const targetUser = await User.findById(targetUserId);
        const currentUser = await User.findById(currentUserId);

        const isFollowing = currentUser.following.includes(targetUserId);

        if (isFollowing) {
            // UNFOLLOW: Remove IDs from both arrays
            currentUser.following = currentUser.following.filter(id => id.toString() !== targetUserId);
            targetUser.followers = targetUser.followers.filter(id => id.toString() !== currentUserId);
        } else {
            // FOLLOW: Add IDs to both arrays
            currentUser.following.push(targetUserId);
            targetUser.followers.push(currentUserId);
        }

        await currentUser.save();
        await targetUser.save();

        res.status(200).json({ message: isFollowing ? "Unfollowed" : "Followed" });
    } catch (error) {
        console.error("Error toggling follow:", error);
        res.status(500).json({ message: "Server error while following." });
    }
});

// --- SERVER IGNITION ---
app.listen(PORT, () => {
    console.log(`🚀 Social Server is running on http://localhost:${PORT}`);
});