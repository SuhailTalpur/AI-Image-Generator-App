import React, { useEffect, useState } from 'react';

const ViewPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/posts'); // Replace with your actual endpoint
        const data = await response.json();
        setPosts(data);
      } catch (error) {
        console.error('Failed to fetch posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-2xl text-slate-200 mb-10 text-center">Previously Generated</h1>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {posts.map((post) => (
            <div
              key={post._id}
              className="bg-white w-80 border-2 border-slate-400 rounded-xl overflow-hidden shadow hover:scale-105 transition-transform duration-200"
            >
              <img
                src={post.imageUrl}
                alt="User Post"
                className="w-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewPosts;
