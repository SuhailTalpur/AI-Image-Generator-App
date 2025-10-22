import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import CreatePost from './components/CreatePost'
import ViewPosts from './components/ViewPosts'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <header>
      <h1 className='text-purple-400 font-heading text-4xl text-center my-6'>AiMAGE</h1>
    </header>
      <CreatePost/>
      <ViewPosts/>
    </>
  )
}

export default App
