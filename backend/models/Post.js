const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    // We link the post to the exact user who made it using 'ref'
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    image: { type: String }, 
    
    // Likes are just an array of User IDs
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    
    // Comments are an array of objects
    comments: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        text: { type: String, required: true },
        date: { type: Date, default: Date.now }
    }]
}, { timestamps: true }); 

module.exports = mongoose.model('Post', postSchema);