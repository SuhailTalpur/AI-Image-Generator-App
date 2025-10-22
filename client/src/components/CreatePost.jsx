import React, { useState } from 'react';
import axios from 'axios';

const CreatePost = () => {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    try {
      setLoading(true);
      setImage('');
      setError(null);

      const response = await axios.post('http://localhost:5000/api/posts/generate', {
        prompt: prompt.trim(),
      });

      if (response.data.image) {
        setImage(response.data.image);
        setRetryCount(0);
      } else {
        throw new Error('No image data received');
      }
    } catch (error) {
      console.error('Error generating image:', error);

      let errorMessage = error.response?.data?.error || 'Failed to generate image';
      const details = error.response?.data?.details;

      if (error.response?.status === 503 && retryCount < 3) {
        errorMessage = `${errorMessage}. The model is loading, please try again in 10 seconds.`;
        setTimeout(() => {
          setRetryCount(retryCount + 1);
          handleGenerate();
        }, 10000);
      }

      setError(`${errorMessage}${details ? ` (${details})` : ''}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseError = () => {
    setError(null);
  };

  return (
    <div className="max-w-xl mx-auto mt-8 p-4 flex flex-col items-center">
      <h2 className="text-2xl text-slate-200 font-semibold mb-4 text-center">Visualize your Imagination</h2>

      <textarea
        className="w-full h-20 p-3 text-slate-200 border border-gray-200/60 rounded mb-4 resize-none focus:outline-none bg-gradient-to-r from-indigo-500/30 via-purple-500/30 to-pink-500/30"
        rows={3}
        placeholder="Enter your prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        disabled={loading}
        
      ></textarea>

      <button
        onClick={handleGenerate}
        disabled={!prompt || loading}
        className={`px-4 py-2 text-white rounded mt-2 mb-4 cursor-pointer transition-all  ${
          loading ? 'bg-purple-400 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700'
        } flex items-center`}
      >
        {loading ? (
          <>
            <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              ></path>
            </svg>
            {retryCount > 0 ? `Retrying (${retryCount}/3)` : 'Generating...'}
          </>
        ) : (
          'Generate'
        )}
      </button>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded relative">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
          <button
            onClick={handleCloseError}
            className="absolute top-2 right-2 text-red-700 hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}

      {image && (
        <div className="bg-white shadow-md rounded p-2 mt-4">
          <img
            src={image}
            alt={`Generated from prompt: ${prompt}`}
            className="w-full h-auto rounded"
          />
        </div>
      )}
    </div>
  );
};

export default CreatePost;
