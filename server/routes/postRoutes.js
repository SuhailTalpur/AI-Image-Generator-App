const express = require('express');
const router = express.Router();
const axios = require('axios');
const Post = require('../models/Post');

router.post('/generate', async (req, res) => {
  const { prompt } = req.body;
  
  if (!prompt || prompt.trim() === '') {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    const response = await axios.post(
      'https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev',
      { inputs: prompt },
      {
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          'Content-Type': 'application/json',
          'Accept': 'image/png' // Explicitly request image response
        },
        responseType: 'arraybuffer',
      }
    );

    // Check if response is actually an image
    if (response.headers['content-type'] !== 'image/png') {
      // Try to parse as JSON error message
      const errorData = JSON.parse(Buffer.from(response.data).toString());
      throw new Error(errorData.error || 'Unexpected response from API');
    }

    const imageBuffer = Buffer.from(response.data, 'binary').toString('base64');
    const imageUrl = `data:image/png;base64,${imageBuffer}`;

    // Save to database
    const newPost = new Post({
      prompt,
      imageUrl,
    });
    await newPost.save();

    res.json({ image: imageUrl });
  } catch (err) {
    console.error('Hugging Face API Error:', err);

    let errorMessage = 'Image generation failed';
    let statusCode = 500;
    let details = err.message;

    // Handle different types of errors
    if (err.response) {
      // The request was made and the server responded with a status code
      if (err.response.status === 503) {
        // Model loading error
        errorMessage = 'Model is loading, please try again in 10-20 seconds';
        statusCode = 503;
        try {
          details = JSON.parse(Buffer.from(err.response.data).toString()).error || details;
        } catch (e) {}
      } else if (err.response.data instanceof Buffer) {
        try {
          const errorData = JSON.parse(Buffer.from(err.response.data).toString());
          details = errorData.error || details;
        } catch (e) {}
      }
    } else if (err.request) {
      // The request was made but no response was received
      errorMessage = 'No response from the image generation service';
    }

    res.status(statusCode).json({ 
      error: errorMessage,
      details: details 
    });
  }
});

router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch posts', error: err });
  }
});
module.exports = router;