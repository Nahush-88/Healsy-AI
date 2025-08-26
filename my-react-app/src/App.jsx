import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import './App.css'

// Import Pages
import Dashboard from './Pages/Dashboard.jsx'
import Home from './Pages/Home.jsx'
import Water from './Pages/Water.jsx'
import Sleep from './Pages/Sleep.jsx'
import Mood from './Pages/Mood.jsx'
import Mind from './Pages/Mind.jsx'
import Body from './Pages/Body.jsx'
import Setting from './Pages/Setting.jsx'
import Onboarding from './Pages/Onboarding.jsx'
import Challenges from './Pages/Challenges.jsx'

// Import Components
import StatCard from './Components/StatCard.jsx'
import GradientCard from './Components/Gradientcard.jsx'
import MoodSelector from './Components/Moodselector.jsx'
import WaterBottleAnimation from './Components/WaterBottleAnimation.jsx'
import AIResponse from './Components/AIResponse.jsx'
import ChallengeCard from './Components/ChallengeCard.jsx'
import PremiumPaywall from './Components/PremiumPaywall.jsx'

// Import Icons
import { 
  Home as HomeIcon, 
  Droplet, 
  Moon, 
  Smile, 
  Brain, 
  Heart, 
  Settings,
  Trophy
} from 'lucide-react'

function App() {
  const [darkMode, setDarkMode] = useState(false)
  const [isOnboarded, setIsOnboarded] = useState(false)
  const location = useLocation()

  // Check if user has completed onboarding
  useEffect(() => {
    const onboardingCompleted = localStorage.getItem('onboardingCompleted')
    if (onboardingCompleted === 'true') {
      setIsOnboarded(true)
    }
  }, [])

  // Toggle dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Complete onboarding
  const completeOnboarding = () => {
    localStorage.setItem('onboardingCompleted', 'true')
    setIsOnboarded(true)
  }

  // Navigation items
  const navItems = [
    { path: '/', icon: HomeIcon, label: 'Home' },
    { path: '/water', icon: Droplet, label: 'Water' },
    { path: '/sleep', icon: Moon, label: 'Sleep' },
    { path: '/mood', icon: Smile, label: 'Mood' },
    { path: '/mind', icon: Brain, label: 'Mind' },
    { path: '/body', icon: Heart, label: 'Body' },
    { path: '/challenges', icon: Trophy, label: 'Goals' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ]

  // Check if current path is active
  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <div className="app-container">
      {!isOnboarded ? (
        <Onboarding onComplete={completeOnboarding} />
      ) : (
        <>
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/water" element={<Water />} />
              <Route path="/sleep" element={<Sleep />} />
              <Route path="/mood" element={<Mood />} />
              <Route path="/mind" element={<Mind />} />
              <Route path="/body" element={<Body />} />
              <Route path="/challenges" element={<Challenges />} />
              <Route path="/settings" element={
                <Setting 
                  darkMode={darkMode} 
                  setDarkMode={setDarkMode} 
                />
              } />
            </Routes>
          </div>
          
          <nav className="bottom-nav">
            {navItems.map((item) => (
              <Link 
                key={item.path}
                to={item.path} 
                className={`bottom-nav-item ${isActive(item.path) ? 'active' : ''}`}
              >
                <item.icon className="bottom-nav-icon" size={24} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  )
}

export default App