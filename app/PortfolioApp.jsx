"use client";

// React and Third-party Imports
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Mail, ChevronRight, Cpu, HardHat, GitBranch, Sun, Moon, Menu, X, Users } from 'lucide-react';

// Local Imports
import {
  PAGES,
  BOUNCE_TRANSITION,
  containerVariants,
  itemVariants,
  navItems,
  projectsData,
  skillsData,
  experienceData,
  achievementsData,
  contactLinks,
  techFilters,
  typeFilters
} from './constants';

// =============================================================================
// UTILITY HOOKS
// =============================================================================

/**
 * Custom hook for Vanta.js NET background effect
 * @param {boolean} isLightMode - Theme mode
 * @param {Function} setDebugInfo - Debug info setter
 * @returns {Object} vantaRef for the background element
 */
const useVantaNet = (isLightMode, setDebugInfo) => {
  const [vantaEffect, setVantaEffect] = useState(null);
  const vantaRef = useRef(null);

  // Simple initialization effect
  useEffect(() => {
    if (!vantaEffect && vantaRef.current && typeof window !== 'undefined') {
      // Try to initialize immediately if dependencies are available
      const initVanta = () => {
        if (window.VANTA && window.VANTA.NET && window.THREE && vantaRef.current) {
          try {
            const effect = window.VANTA.NET({
              el: vantaRef.current,
              THREE: window.THREE,
              mouseControls: true,
              touchControls: true,
              gyroControls: false,
              minHeight: 200.00,
              minWidth: 200.00,
              scale: 1.00,
              scaleMobile: 0.8,
              // Use very contrasting colors for light mode
              color: isLightMode ? 0x000000 : 0x3b82f6,        // Black vs Blue
              backgroundColor: isLightMode ? 0xffffff : 0x030712, // White vs Dark
              points: 10,
              maxDistance: 20,
              spacing: 20,
              showDots: true
            });
            
            if (effect) {
              console.log('Vanta effect created for mode:', isLightMode ? 'LIGHT' : 'DARK');
              setVantaEffect(effect);
              setDebugInfo && setDebugInfo({ effect: true, mode: isLightMode ? 'Light' : 'Dark' });
              return true;
            }
          } catch (error) {
            console.error('Vanta creation failed:', error);
          }
        }
        return false;
      };

      // Try immediate initialization
      if (!initVanta()) {
        // If immediate init fails, load script
        const script = document.createElement('script');
        script.src = '/vanta.net.min.js';
        script.onload = () => {
          console.log('Vanta script loaded');
          setTimeout(initVanta, 100); // Small delay after script load
        };
        script.onerror = () => {
          console.error('Failed to load Vanta script');
        };
        
        if (!document.querySelector('script[src="/vanta.net.min.js"]')) {
          document.head.appendChild(script);
        }
      }
    }

    return () => {
      if (vantaEffect && typeof vantaEffect.destroy === 'function') {
        try {
          vantaEffect.destroy();
        } catch (error) {
          console.warn('Failed to destroy Vanta effect:', error);
        }
        setVantaEffect(null);
      }
    };
  }, []);

  // Update colors when theme changes
  useEffect(() => {
    if (vantaEffect && typeof vantaEffect.setOptions === 'function') {
      try {
        console.log('🎨 Updating Vanta colors for mode:', isLightMode ? 'LIGHT' : 'DARK');
        vantaEffect.setOptions({
          color: isLightMode ? 0x000000 : 0x3b82f6,
          backgroundColor: isLightMode ? 0xffffff : 0x030712,
          points: 10,
          maxDistance: 20,
          spacing: 20,
          showDots: true
        });
        setDebugInfo && setDebugInfo({ effect: true, mode: isLightMode ? 'Light' : 'Dark' });
      } catch (error) {
        console.warn('Failed to update Vanta effect options:', error);
      }
    }
  }, [isLightMode, vantaEffect]);

  return vantaRef;
};

/**
 * Custom hook for physics-based scroll with spring animation
 * @returns {Object} scrollRef and y spring value
 */
const usePhysicsScroll = () => {
  const scrollRef = useRef(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const y = useSpring(scrollYProgress, { stiffness: 80, damping: 15, mass: 0.5 });

  return { scrollRef, y };
};

/**
 * Custom hook to detect touch devices
 * @returns {boolean} Whether the device supports touch
 */
const useIsTouchDevice = () => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const checkTouchDevice = () => {
      setIsTouchDevice(
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        navigator.msMaxTouchPoints > 0
      );
    };

    checkTouchDevice();
    window.addEventListener('resize', checkTouchDevice);
    
    return () => window.removeEventListener('resize', checkTouchDevice);
  }, []);

  return isTouchDevice;
};

/**
 * Custom hook for typing animation effect with continuous loop
 * @param {string} text - Text to type
 * @param {number} typingSpeed - Typing speed in milliseconds
 * @param {number} deletingSpeed - Deleting speed in milliseconds
 * @param {number} pauseTime - Pause time after typing/deleting in milliseconds
 * @returns {string} Current typed text
 */
const useTypingEffect = (text, typingSpeed = 150, deletingSpeed = 100, pauseTime = 2000) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [index, setIndex] = useState(0);
  
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!isDeleting && index < text.length) {
        // Typing forward
        setDisplayedText(text.substring(0, index + 1));
        setIndex(index + 1);
      } else if (!isDeleting && index === text.length) {
        // Pause before deleting
        setTimeout(() => setIsDeleting(true), pauseTime);
      } else if (isDeleting && index > 0) {
        // Deleting backward
        setDisplayedText(text.substring(0, index - 1));
        setIndex(index - 1);
      } else if (isDeleting && index === 0) {
        // Pause before typing again
        setIsDeleting(false);
        setTimeout(() => {}, pauseTime);
      }
    }, isDeleting ? deletingSpeed : typingSpeed);
    
    return () => clearTimeout(timeout);
  }, [text, index, isDeleting, typingSpeed, deletingSpeed, pauseTime]);
  
  return displayedText;
};

// =============================================================================
// REUSABLE COMPONENTS
// =============================================================================

/**
 * CipherSlot component - Animated hex-to-character decoder
 * @param {string} initial - Initial hex value to display
 * @param {string} target - Target character to reveal
 * @param {boolean} isHovered - Whether the parent is being hovered
 * @param {number} index - Index for staggered animation timing
 * @param {Object} theme - Theme object with styling classes
 */
const CipherSlot = ({ initial, target, isHovered, index, theme = {} }) => {
  const [display, setDisplay] = useState(initial);

  // Safe access to theme properties with defaults to prevent crashes
  const hexTextClass = theme.hexText || 'text-blue-400';
  const hexTextHoverClass = theme.hexTextHover || 'text-green-500';

  useEffect(() => {
    let interval;
    let timeout;

    if (isHovered) {
      // "Sifting" Animation: rapidly cycle through random hex/numbers
      // Stagger the finish time based on index (left-to-right wave)
      const duration = 300 + index * 70; 

      interval = setInterval(() => {
        // Generate random 2-char hex string to mimic raw data sifting
        const randomHex = Math.floor(Math.random() * 255).toString(16).toUpperCase().padStart(2, '0');
        setDisplay(randomHex);
      }, 40); // Shuffle speed (40ms)

      // Stop shuffling and lock onto target character
      timeout = setTimeout(() => {
        clearInterval(interval);
        setDisplay(target);
      }, duration);
    } else {
      // Reset to initial hex code immediately on mouse leave
      setDisplay(initial);
      if (interval) clearInterval(interval);
      if (timeout) clearTimeout(timeout);
    }

    return () => {
      if (interval) clearInterval(interval);
      if (timeout) clearTimeout(timeout);
    };
  }, [isHovered, initial, target, index]);

  return (
    <span className={`font-mono text-[10px] sm:text-xs md:text-lg font-bold transition-all duration-200 ${isHovered ? hexTextHoverClass : hexTextClass}`}>
      {display}
    </span>
  );
};

/**
 * HexStatusDecoder component - Interactive hex-to-text decoder
 * @param {boolean} isLightMode - Theme mode
 */
const HexStatusDecoder = ({ isLightMode }) => {
  const [hoveredHex, setHoveredHex] = useState(false);

  // Configuration - Split into two lines for mobile
  const line1Text = "OPEN TO";
  const line2Text = "OPPORTUNITY";
  
  const line1HexValues = line1Text.split('').map(char => char.charCodeAt(0).toString(16).toUpperCase());
  const line1CharValues = line1Text.split('');
  
  const line2HexValues = line2Text.split('').map(char => char.charCodeAt(0).toString(16).toUpperCase());
  const line2CharValues = line2Text.split('');

  // Theme Styles
  const theme = {
    text: isLightMode ? 'text-slate-900' : 'text-white',
    subText: isLightMode ? 'text-slate-500' : 'text-gray-400',
    hexBorder: isLightMode ? 'border-slate-200 bg-white/50' : 'border-blue-900/30 bg-gray-900/40',
    hexText: isLightMode ? 'text-blue-600' : 'text-blue-400',
    hexTextHover: 'text-green-500',
  };

  return (
    <div className="mb-12 md:mb-20 flex flex-col items-center z-10 px-2">
      
      <motion.div
        onMouseEnter={() => setHoveredHex(true)}
        onMouseLeave={() => setHoveredHex(false)}
        onTouchStart={() => setHoveredHex(true)}
        onTouchEnd={() => setTimeout(() => setHoveredHex(false), 2000)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className={`flex flex-col items-center px-3 sm:px-6 py-3 sm:py-4 rounded-xl border backdrop-blur-md cursor-help transition-all duration-300 ${theme.hexBorder} max-w-full overflow-hidden`}
      >
        {/* First Line - "OPEN TO" */}
        <div className="flex justify-center space-x-1 sm:space-x-2 md:space-x-3 mb-2 md:mb-3">
          {line1HexValues.map((hex, i) => (
            <div key={`line1-${i}`} className="flex flex-col items-center w-4 sm:w-5 md:w-7 min-w-[16px] sm:min-w-[20px] md:min-w-[28px]">
              <CipherSlot 
                initial={hex}
                target={line1CharValues[i]}
                isHovered={hoveredHex}
                index={i}
                theme={theme}
              />
              
              {/* Underline Animation */}
              <motion.div 
                className="h-[1.5px] sm:h-[2px] bg-green-500 w-full mt-0.5 sm:mt-1"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: hoveredHex ? 1 : 0 }}
                transition={{ duration: 0.2 }}
              />
            </div>
          ))}
        </div>

        {/* Second Line - "OPPORTUNITY" */}
        <div className="flex justify-center space-x-1 sm:space-x-2 md:space-x-3 mb-3 md:mb-4">
          {line2HexValues.map((hex, i) => (
            <div key={`line2-${i}`} className="flex flex-col items-center w-4 sm:w-5 md:w-7 min-w-[16px] sm:min-w-[20px] md:min-w-[28px]">
              <CipherSlot 
                initial={hex}
                target={line2CharValues[i]}
                isHovered={hoveredHex}
                index={i + line1HexValues.length} // Continue index from first line
                theme={theme}
              />
              
              {/* Underline Animation */}
              <motion.div 
                className="h-[1.5px] sm:h-[2px] bg-green-500 w-full mt-0.5 sm:mt-1"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: hoveredHex ? 1 : 0 }}
                transition={{ duration: 0.2 }}
              />
            </div>
          ))}
        </div>

        {/* Status Light */}
        <div className="flex items-center">
          <motion.div 
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ${hoveredHex ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-blue-500'}`}
          />
        </div>
      </motion.div>
    </div>
  );
};

/**
 * Typing animation component with blinking cursor
 * @param {string} text - Text to animate
 * @param {string} className - CSS classes
 * @param {number} typingSpeed - Typing speed in ms
 * @param {number} deletingSpeed - Deleting speed in ms
 * @param {number} pauseTime - Pause time in ms
 */
const TypingText = ({ text, className = '', typingSpeed = 150, deletingSpeed = 100, pauseTime = 2000 }) => {
  const displayedText = useTypingEffect(text, typingSpeed, deletingSpeed, pauseTime);
  
  return (
    <span className={className}>
      {displayedText}
      <span 
        className="inline-block w-1 h-[0.9em] ml-1 bg-current"
        style={{
          animation: 'blink 1s step-end infinite'
        }}
      />
      <style jsx>{`
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </span>
  );
};

/**
 * Interactive 3D Project Card with hover effects and expansion functionality
 * @param {Object} project - Project data object
 * @param {Function} onExpand - Callback for card expansion
 * @param {boolean} isExpanded - Whether card is currently expanded
 * @param {boolean} isLightMode - Theme mode
 */
const ProjectCard = ({ project, onExpand, isExpanded, isLightMode }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isTapped, setIsTapped] = useState(false);
  const isTouchDevice = useIsTouchDevice();
  const Icon = isExpanded ? HardHat : ChevronRight;

  // Semi-transparent backgrounds to show Vanta effect
  const cardBg = isLightMode ? 'bg-white/80 backdrop-blur-sm' : 'bg-gray-800/80 backdrop-blur-sm';
  const cardBorder = isLightMode ? 'border-gray-200/60' : 'border-gray-700/60';
  const titleColor = isLightMode ? 'text-slate-900' : 'text-white';
  const textColor = isLightMode ? 'text-slate-600' : 'text-gray-400';

  const hoverBoxShadow = isLightMode
    ? '0 10px 20px -5px rgba(37, 99, 235, 0.15)' // Soft blue shadow
    : '0 20px 40px -8px rgba(37, 99, 235, 0.4)';

  // Type Label Styling with soft colors
  const typeStyle = project.type === 'Professional'
    ? (isLightMode ? 'bg-green-100 text-green-700 border-green-300' : 'bg-green-900/40 text-green-300 border-green-700')
    : (isLightMode ? 'bg-amber-100 text-amber-700 border-amber-300' : 'bg-amber-900/40 text-amber-300 border-amber-700');

  return (
    <motion.div
      className={`relative ${cardBg} rounded-xl shadow-2xl border ${cardBorder} p-6 md:p-10 flex flex-col cursor-pointer overflow-hidden transition-colors duration-500`}
      onHoverStart={() => !isTouchDevice && setIsHovered(true)}
      onHoverEnd={() => !isTouchDevice && setIsHovered(false)}
      onTapStart={() => isTouchDevice && setIsTapped(true)}
      onTap={() => {
        onExpand(project.id);
        if (isTouchDevice) {
          setTimeout(() => setIsTapped(false), 150);
        }
      }}
      onClick={() => !isTouchDevice && onExpand(project.id)}
      // Framer Motion 3D tilt - reduced for mobile
      initial={{ rotateX: 0, rotateY: 0 }}
      animate={{
        rotateX: (isHovered || isTapped) && !isTouchDevice ? -2 : 0,
        rotateY: (isHovered || isTapped) && !isTouchDevice ? 2 : 0,
        scale: (isHovered || isTapped) ? (isTouchDevice ? 0.98 : 1.02) : 1,
      }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.8 }}
      style={{
        transformPerspective: '1000px',
        boxShadow: (isHovered || isTapped) ? hoverBoxShadow : (isLightMode ? '0 2px 4px rgba(0, 0, 0, 0.05)' : '0 10px 15px -3px rgba(0, 0, 0, 0.5)'),
        borderColor: (isHovered || isTapped) ? '#60A5FA' : (isLightMode ? '#E5E7EB' : '#374151'),
      }}
    >
      {/* Project Type Label */}
      <div className={`absolute top-4 left-4 px-3 py-1 text-sm font-mono rounded-full border ${typeStyle} font-semibold uppercase z-10`}>
        {project.type}
      </div>

      <motion.img
        src={project.image}
        alt={project.title}
        className={`w-full h-40 md:h-52 object-cover rounded-md mb-4 md:mb-6 border ${cardBorder}`}
        initial={{ filter: isTouchDevice ? 'grayscale(0%)' : 'grayscale(100%)' }}
        animate={{ 
          filter: isTouchDevice 
            ? 'grayscale(0%)' 
            : ((isHovered || isTapped) ? 'grayscale(0%)' : 'grayscale(100%)') 
        }}
        transition={{ duration: 0.4 }}
      />
      <div className="flex justify-between items-start mb-4">
        <h4 className={`text-2xl md:text-4xl font-serif font-bold ${titleColor}`}>{project.title}</h4>
        <Icon className={`w-8 h-8 text-blue-500 transform transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
      </div>

      <p className={`text-base md:text-lg ${textColor} mb-3`}>
        {project.impact} by <strong className="font-semibold">{project.result}</strong>
        </p>

      <div className="flex flex-wrap gap-2 md:gap-4 mt-auto">
        {project.tech.map(t => (
          <span key={t} className={`px-3 md:px-5 py-1 md:py-2 text-sm md:text-base font-mono rounded-full border border-blue-500 ${isLightMode ? 'bg-blue-100 text-blue-700' : 'bg-blue-900/40 text-blue-300'}`}>
            {t}
          </span>
        ))}
      </div>
    </motion.div>
  );
};


/**
 * SystemFlow - A minimalist representation of career progression
 * styled as a data pipeline with a traveling pulse.
 */
const CareerFlow = ({ isLightMode }) => {
  const [hoveredNode, setHoveredNode] = useState(null);

  const careerPoints = [
    { id: 0, label: "SALESFORCE INTERN", color: "#3B82F6" },
    { id: 1, label: "AMAZON INTERN", color: "#FF9900" },
    { id: 2, label: "SDE @ SALESFORCE", color: "#00A1E0" },
  ];

  const lineColor = isLightMode ? "bg-black" : "bg-white";
  const nodeBaseColor = isLightMode ? "bg-blue-500" : "bg-blue-400";
  const textColor = isLightMode ? "text-slate-900" : "text-white";

  return (
    <div className="flex flex-col items-center justify-center py-6 md:py-8 px-4">
      {/* The Flow Container */}
      <div className="relative flex items-center w-full max-w-xs md:max-w-md h-10 md:h-12">
        
        {/* Background Line */}
        <div className={`absolute left-0 right-0 h-[2px] md:h-[3px] ${lineColor} z-0 rounded-full`} />

        {/* The Pulse Effect (Traveling Glow) */}
        <motion.div
          className="absolute h-[3px] md:h-[4px] w-16 md:w-24 z-10 rounded-full"
          style={{
            background: `linear-gradient(90deg, transparent, ${isLightMode ? '#1D4ED8' : '#3B82F6'}, transparent)`,
            boxShadow: `0 0 10px ${isLightMode ? '#3B82F6' : '#60A5FA'}`,
          }}
          animate={{
            left: ["-20%", "120%"],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Nodes */}
        <div className="flex justify-between w-full relative z-20">
          {careerPoints.map((point) => (
            <div 
              key={point.id} 
              className="relative flex flex-col items-center"
              onMouseEnter={() => setHoveredNode(point.id)}
              onMouseLeave={() => setHoveredNode(null)}
              onTouchStart={() => setHoveredNode(point.id)}
              onTouchEnd={() => setTimeout(() => setHoveredNode(null), 2000)}
            >
              {/* The Dot */}
              <motion.div
                className={`w-3.5 h-3.5 md:w-5 md:h-5 rounded-full border-2 md:border-3 cursor-crosshair ${
                  hoveredNode === point.id ? 'bg-blue-400 scale-125' : nodeBaseColor
                } ${isLightMode ? 'border-white' : 'border-gray-900'}`}
                animate={{
                  boxShadow: hoveredNode === point.id 
                    ? "0px 0px 15px rgba(59, 130, 246, 0.8)" 
                    : "0px 0px 6px rgba(59, 130, 246, 0.4)"
                }}
                transition={{ duration: 0.2 }}
              />

              {/* Hover Label (Architectural Tooltip) */}
              <AnimatePresence>
                {hoveredNode === point.id && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 20, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute whitespace-nowrap z-50"
                  >
                    <span className={`text-[8px] md:text-[10px] font-mono font-bold tracking-[0.1em] md:tracking-[0.2em] uppercase p-1.5 md:p-2 rounded border ${
                      isLightMode ? 'bg-white border-slate-200 shadow-lg' : 'bg-gray-900 border-gray-700 shadow-xl'
                    } ${textColor} max-w-[120px] md:max-w-none text-center leading-tight`}>
                      {point.label}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

/**
 * Dynamic system status monitor with animated state changes
 * @param {boolean} isLightMode - Theme mode
 */
const PerformanceMeter = ({ isLightMode }) => {
  const [repoStatus, setRepoStatus] = useState('ACTIVE');
  const [deployChannel, setDeployChannel] = useState('STABLE');

  useEffect(() => {
    // Cycle between different simulated states for dynamic feedback
    const interval = setInterval(() => {
      const repoStates = ['ACTIVE', 'ACTIVE', 'IDLE SCAN'];
      setRepoStatus(repoStates[Math.floor(Math.random() * repoStates.length)]);

      const deployStates = ['STABLE', 'STABLE', 'VERIFYING'];
      setDeployChannel(deployStates[Math.floor(Math.random() * deployStates.length)]);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Determine color based on state
  const repoColor = repoStatus === 'ACTIVE' ? 'text-green-500' : 'text-amber-500';
  const deployColor = deployChannel === 'STABLE' ? 'text-green-500' : 'text-blue-500';

  // Semi-transparent backgrounds to show Vanta effect
  const bgClass = isLightMode ? 'bg-white/80 backdrop-blur-sm border-gray-200/60' : 'bg-gray-800/80 backdrop-blur-sm border-gray-700/60';
  const textColor = isLightMode ? 'text-slate-900' : 'text-gray-300';
  const iconColor = isLightMode ? 'text-blue-600' : 'text-blue-400';


  return <CareerFlow isLightMode={isLightMode} />;
};

/**
 * Interactive skill orb component with hover details
 * @param {Object} skill - Skill data object
 * @param {number} index - Index for staggered animations
 * @param {boolean} isLightMode - Theme mode
 */
const SkillOrb = ({ skill, index, isLightMode }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isTapped, setIsTapped] = useState(false);
  const isTouchDevice = useIsTouchDevice();
  const Icon = skill.icon;

  // Theme-based styling with transparency
  const cardBg = isLightMode ? 'bg-white/80 backdrop-blur-sm border-gray-200/60' : 'bg-gray-800/80 backdrop-blur-sm border-gray-700/60';
  const titleColor = isLightMode ? 'text-slate-900' : 'text-white';
  const textColor = isLightMode ? 'text-slate-600' : 'text-gray-400';
  const orbBg = isLightMode ? 'linear-gradient(45deg, #DBEAFE, #3B82F6)' : 'linear-gradient(45deg, #1f2937, #374151)';
  const orbIconColor = isLightMode ? 'text-white' : 'text-blue-400';
  const hoverBoxShadow = isLightMode ? '0 10px 20px -5px rgba(59, 130, 246, 0.15)' : '0 10px 20px -5px rgba(59, 130, 246, 0.4)';

  return (
    <motion.div
      className={`relative flex flex-col items-center justify-center p-6 md:p-10 rounded-xl shadow-lg border cursor-pointer overflow-hidden transition-colors duration-500 ${cardBg}`}
      onHoverStart={() => !isTouchDevice && setIsHovered(true)}
      onHoverEnd={() => !isTouchDevice && setIsHovered(false)}
      onTapStart={() => isTouchDevice && setIsTapped(true)}
      onTap={() => isTouchDevice && setTimeout(() => setIsTapped(false), 2000)}
      initial={{ opacity: 0, y: 50, scale: 0.95, rotate: -5 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ delay: index * 0.1, duration: 0.8, type: "spring", stiffness: 100, damping: 20 }}
      animate={{
        boxShadow: (isHovered || isTapped) ? hoverBoxShadow : (isLightMode ? '0 2px 4px rgba(0, 0, 0, 0.05)' : '0 4px 6px rgba(0, 0, 0, 0.5)'),
        borderColor: (isHovered || isTapped) ? '#60A5FA' : (isLightMode ? '#E5E7EB' : '#374151'),
      }}
    >
      <motion.div
        className="relative w-24 md:w-32 h-24 md:h-32 rounded-full flex items-center justify-center mb-6 md:mb-8 shadow-inner shadow-black/50"
        style={{ background: orbBg }}
        animate={{
          scale: (isHovered || isTapped) ? 1.1 : 1,
          rotate: (isHovered || isTapped) ? 10 : 0,
        }}
        transition={{ type: "spring", stiffness: 100, damping: 20, mass: 1 }}
      >
        <Icon className={`w-10 md:w-14 h-10 md:h-14 ${orbIconColor}`} />
      </motion.div>
      <h4 className={`text-xl md:text-3xl font-serif font-bold mb-3 md:mb-4 ${titleColor}`}>{skill.name}</h4>
      <AnimatePresence>
        {(isHovered || isTapped) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className={`text-center text-lg ${textColor} mt-4 overflow-hidden`}
          >
            <ul className="list-none space-y-1">
              {skill.details.map((detail, i) => (
                <li key={i}>{detail}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// =============================================================================
// PAGE COMPONENTS
// =============================================================================

/**
 * Home page component with hero section and about me
 * @param {boolean} isLightMode - Theme mode
 */
const HomePage = ({ isLightMode }) => {
  // Modern professional backgrounds with blue accents
  const titleColor = isLightMode ? 'text-slate-900' : 'text-white';
  const subtextColor = isLightMode ? 'text-slate-600' : 'text-gray-300';
  const sectionBorder = isLightMode ? 'border-gray-200' : 'border-gray-700';
  const cardBg = isLightMode ? 'bg-white/80 backdrop-blur-sm' : 'bg-gray-800/80 backdrop-blur-sm';

  return (
    <motion.div className="space-y-36">
      <section className="min-h-[70vh] flex flex-col items-center justify-center text-center pt-26">
        <div className="max-w-5xl w-full px-4">
          <motion.h1
            // FIXED SIZE - Added min-height to prevent layout shift
            className={`text-4xl sm:text-6xl md:text-7xl lg:text-9xl font-serif font-light leading-tight ${titleColor} mb-8 md:mb-12 tracking-tight transition-colors duration-500 min-h-[3rem] sm:min-h-[4rem] md:min-h-[5rem] lg:min-h-[8rem] relative`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={BOUNCE_TRANSITION}
          >
            {/* Invisible placeholder to maintain width */}
            <span className="invisible" aria-hidden="true">[Bhavya Sharma]</span>
            {/* Actual typing text positioned absolutely */}
            <span className="absolute inset-0 flex items-center justify-center">
              <TypingText 
                text="[Bhavya Sharma]" 
                typingSpeed={100} 
                deletingSpeed={80} 
                pauseTime={3000} 
              />
            </span>
          </motion.h1>
          <motion.h2
            // FIXED SIZE
            className={`text-lg sm:text-xl md:text-2xl lg:text-4xl font-sans font-normal mb-12 md:mb-20 ${subtextColor} max-w-3xl mx-auto transition-colors duration-500 px-4`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            Full-Stack Engineer. Blending code, creativity, and purpose.
          </motion.h2>
          
          {/* HEX STATUS DECODER */}
          <HexStatusDecoder isLightMode={isLightMode} />
          
          <PerformanceMeter isLightMode={isLightMode} />
        </div>
      </section>

      {/* About Me & Key Skills - Editorial Split Layout */}
      <section className={`grid md:grid-cols-5 gap-12 md:gap-24 border-t ${sectionBorder} pt-16 md:pt-32 lg:pt-43 pb-16 md:pb-36 mt-16 md:mt-40 mb-16 md:mb-40 transition-colors duration-500 px-4`}>

        {/* About Me Column (Slide from Left) */}
        <motion.div
          className="md:col-span-3 space-y-6 md:space-y-8 text-lg md:text-2xl"
          initial={{ opacity: 0, x: -50 }} // Slide from left initial
          whileInView={{ opacity: 1, x: 0 }} // Slide to final position
          viewport={{ once: true, amount: 0.5 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        >
          {/* Inner Staggered Content - using separate motion.div to apply stagger */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            variants={containerVariants}
          >
            <motion.h3 variants={itemVariants} className={`text-3xl md:text-5xl lg:text-6xl font-serif font-semibold ${titleColor} mb-6 md:mb-12 transition-colors duration-600`}>About Me</motion.h3>

            <motion.p variants={itemVariants} className={`${isLightMode ? 'text-slate-600' : 'text-gray-400'} text-lg md:text-2xl leading-relaxed`}>
              I am a SDE 1 specializing in performance engineering and system architecture. I approach development not just as writing code, but as building robust, efficient, and well-documented systems.
            </motion.p>
            <motion.p variants={itemVariants} className={`${isLightMode ? 'text-slate-600' : 'text-gray-400'} text-lg md:text-2xl leading-relaxed`}>
My journey in tech began with a curiosity to understand how things work — and evolved into building systems that make an impact.
Over the years, I’ve worked with teams at Amazon and Salesforce, won national hackathon, and developed a deep interest in tech.
I believe great engineering lies in simplicity, creativity, and purpose-driven design. I best describe myself as a learner.
            </motion.p>
          </motion.div>
        </motion.div>

        {/* Core Competencies Column (Slide from Right) */}
        <motion.div
          className="md:col-span-2 space-y-6"
          initial={{ opacity: 0, x: 50 }} // Slide from right initial
          whileInView={{ opacity: 1, x: 0 }} // Slide to final position
          viewport={{ once: true, amount: 0.5 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }} // Parent horizontal spring
        >
          <h3 className={`text-2xl md:text-4xl lg:text-5xl font-sans font-semibold ${titleColor} mb-6 md:mb-10 transition-colors duration-600`}>Core Competencies</h3>

          {/* Skill Chips Stagger */}
          <motion.div
            className="flex flex-wrap gap-5"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.8 }}
            variants={containerVariants}
          >
              {["React", "TypeScript", "Python", "PostgreSQL", "AWS"].map((skill) => (
                  <motion.span
                    key={skill}
                    variants={itemVariants} // Apply item variants to each chip
                    className={`px-6 py-2.5 rounded-full text-lg font-mono border transition-colors duration-600 ${isLightMode ? 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200' : 'bg-gray-700 text-gray-200 border-gray-600 hover:bg-blue-600/40'}`}
                  >
                      {skill}
                  </motion.span>
              ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Education */}
      <section className={`border-t ${sectionBorder} pt-16 md:pt-32 pb-20 md:pb-40 transition-colors duration-500 flex flex-col gap-8 md:gap-12 px-4`}>
        <h3 className={`text-3xl md:text-5xl font-serif font-semibold ${titleColor} mb-8 md:mb-12 transition-colors duration-500`}>Education</h3>
        <motion.div
          className={`${cardBg} p-6 md:p-10 rounded-xl shadow-lg border ${sectionBorder} transition-colors duration-500`}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
        >
          <h4 className={`text-2xl md:text-3xl font-semibold ${titleColor}`}>B.Tech. in Computer Science</h4>
          <p className={isLightMode ? 'text-slate-600 text-xl' : 'text-gray-400 text-xl'}>NIT Jalandhar | 2021 - 2025 | 8.79 GPA</p>
          <p className={isLightMode ? 'text-slate-500 text-lg mt-4' : 'text-gray-500 text-lg mt-4'}>
            Relevant Coursework: DBMS, Computer Networks, Object Oriented Programming.
          </p>
        </motion.div>
        <motion.div
          className={`${cardBg} p-6 md:p-10 rounded-xl shadow-lg border ${sectionBorder} transition-colors duration-500`}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
        >
          <h4 className={`text-2xl md:text-3xl font-semibold ${titleColor}`}>Higher Secondary and Seconday</h4>
          <p className={isLightMode ? 'text-slate-600 text-xl' : 'text-gray-400 text-xl'}>Sacred Heart Convent School | 2017 - 2021 | 97.5 % </p>
          <p className={isLightMode ? 'text-slate-500 text-lg mt-4' : 'text-gray-500 text-lg mt-4'}>
            Secured 96.8% in ICSE (Class 10) and 97.5% in ISC (Class 12, Non-Medical), earning the distinction of District Topper twice.
          </p>
        </motion.div>
      </section>
    </motion.div>
  );
};

/**
 * Projects page with filtering and expandable project cards
 * @param {boolean} isLightMode - Theme mode
 */
const ProjectsPage = ({ isLightMode }) => {
  const [expandedId, setExpandedId] = useState(null);
  const [techFilter, setTechFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All'); // State for Professional/Personal filtering


  const handleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // --- Filtering Logic (Combined Tech and Type) ---
  const filteredProjects = projectsData
  .filter(p => typeFilter === 'All' || p.type === typeFilter)
  .filter(p => {
    if (techFilter === 'All') return true;

    // --- FRONTEND ---
    if (techFilter === 'Frontend' && (
      p.tech.includes('React') ||
      p.tech.includes('HTML') ||
      p.tech.includes('CSS') ||
      p.tech.includes('JavaScript') ||
      p.tech.includes('TypeScript')
    )) return true;

    // --- BACKEND ---
    if (techFilter === 'Backend' && (
      p.tech.includes('Python') ||
      p.tech.includes('FastAPI') ||
      p.tech.includes('Node.js') ||
      p.tech.includes('Express') ||
      p.tech.includes('Java')
    )) return true;

    // --- DEVOPS / CLOUD ---
    if (techFilter === 'DevOps / Cloud' && (
      p.tech.includes('Docker') ||
      p.tech.includes('Kubernetes') ||
      p.tech.includes('AWS') ||
      p.tech.includes('CDK') ||
      p.tech.includes('S3') ||
      p.tech.includes('Step Functions')
    )) return true;

    // --- DATA / INFRA ---
    if (techFilter === 'Data' && (
      p.tech.includes('PostgreSQL') ||
      p.tech.includes('DynamoDB') ||
      p.tech.includes('MongoDB') ||
      p.tech.includes('Athena') ||
      p.tech.includes('Glue') ||
      p.tech.includes('Kinesis')
    )) return true;

    // --- AI / ML ---
    if (techFilter === 'AI/ML' && (
      p.tech.includes('TensorFlow') ||
      p.tech.includes('Keras') ||
      p.tech.includes('Google AI Studio') ||
      p.tech.includes('Teachable Machine') ||
      p.tech.includes('Hugging Face') ||
      p.tech.includes('NLP')
    )) return true;

    return false;
  });


  const titleColor = isLightMode ? 'text-slate-900' : 'text-white';
  const linkColor = isLightMode ? 'text-blue-600' : 'text-blue-400';
  const detailBg = isLightMode ? 'bg-blue-100 border-blue-500' : 'bg-gray-900 border-blue-600/50';
  const detailTextColor = isLightMode ? 'text-slate-900' : 'text-gray-300';
  const codeBg = isLightMode ? 'bg-slate-50 border-gray-200' : 'bg-gray-800 border-gray-700';

  return (
    <motion.div className="space-y-8 md:space-y-16 py-8 md:py-16 px-4">
      <h3 className={`text-3xl md:text-5xl lg:text-6xl font-serif font-semibold ${titleColor} mb-6 md:mb-8 transition-colors duration-500`}>Projects: </h3>

      {/* --- Mobile Filter Section --- */}
      <div className="block md:hidden space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h4 className={isLightMode ? "text-slate-600 text-xl mb-3" : "text-gray-300 text-xl mb-3"}>PROJECT CATEGORY:</h4>
          <MobileFilterDropdown
            options={typeFilters}
            currentValue={typeFilter}
            onChange={setTypeFilter}
            isLightMode={isLightMode}
            placeholder="Select category"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <h4 className={isLightMode ? "text-slate-600 text-xl mb-3" : "text-gray-300 text-xl mb-3"}>TECHNOLOGY FOCUS:</h4>
          <MobileFilterDropdown
            options={techFilters}
            currentValue={techFilter}
            onChange={setTechFilter}
            isLightMode={isLightMode}
            placeholder="Select technology"
          />
        </motion.div>
      </div>

      {/* --- Desktop Filter Section --- */}
      <div className="hidden md:block space-y-8">
        {/* --- Filter Section 1: Project Context (Type) --- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h4 className={isLightMode ? "text-slate-600 text-2xl mb-4" : "text-gray-300 text-2xl mb-4"}>PROJECT CATEGORY:</h4>
          <div className="flex flex-wrap gap-4">
            {typeFilters.map((f) => (
              <FilterButton
                key={f}
                label={f}
                currentFilter={typeFilter}
                setFilterState={setTypeFilter}
                isLightMode={isLightMode}
              />
            ))}
          </div>
        </motion.div>

        {/* --- Filter Section 2: Technology Focus (Tech) --- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <h4 className={isLightMode ? "text-slate-600 text-2xl mb-4" : "text-gray-300 text-2xl mb-4"}>TECHNOLOGY FOCUS:</h4>
          <div className="flex flex-wrap gap-4">
            {techFilters.map((f) => (
              <FilterButton
                key={f}
                label={f}
                currentFilter={techFilter}
                setFilterState={setTechFilter}
                isLightMode={isLightMode}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Project Grid with Dynamic Layout (Interactive State Machine) */}
      <motion.div
        layout
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-12 pt-4 md:pt-8"
      >
        <AnimatePresence>
          {filteredProjects.map(project => (
            <React.Fragment key={project.id}>
              <motion.div
                layout // Key for seamless re-flow animation!
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.4 }}
              >
                <ProjectCard
                  project={project}
                  onExpand={handleExpand}
                  isExpanded={expandedId === project.id}
                  isLightMode={isLightMode}
                />
              </motion.div>
              
              {/* Inline Detail View (Accordion Style) - Appears right after clicked card */}
              {expandedId === project.id && (
                <motion.div
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ type: "spring", stiffness: 80, damping: 15 }} // Softer spring
                  className={`lg:col-span-2 ${detailBg} border p-6 md:p-12 rounded-xl shadow-inner shadow-black/50 overflow-hidden ${detailTextColor} transition-colors duration-500`}
                >
                  <div className="mb-6 md:mb-8">
                    <h5 className={`text-2xl md:text-3xl font-serif font-bold ${linkColor}`}>Technical Deep Dive: {project.title}</h5>
                  </div>

                  <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="space-y-4 md:space-y-8"
                  >
                    <motion.p variants={itemVariants} className={`font-semibold ${isLightMode ? 'text-slate-900' : 'text-white'} text-lg md:text-xl`}>Problem:</motion.p>
                    <motion.p variants={itemVariants} className={`${isLightMode ? 'text-slate-600' : 'text-gray-400'} text-base md:text-lg leading-relaxed`}>{project.details.problem}</motion.p>

                    <motion.p variants={itemVariants} className={`font-semibold ${isLightMode ? 'text-slate-900' : 'text-white'} text-lg md:text-xl mt-6 md:mt-8`}>Solution (STAR):</motion.p>
                    <motion.p variants={itemVariants} className={`${isLightMode ? 'text-slate-600' : 'text-gray-400'} text-base md:text-lg leading-relaxed`}>{project.details.solution}</motion.p>

                    <motion.p variants={itemVariants} className={`font-semibold ${isLightMode ? 'text-slate-900' : 'text-white'} text-lg md:text-xl mt-6 md:mt-8`}>Learnings/Architecture:</motion.p>
                    <motion.div variants={itemVariants} className={`font-mono text-sm md:text-lg p-4 md:p-5 rounded-lg border ${codeBg} ${isLightMode ? 'text-slate-900' : 'text-gray-300'} overflow-x-auto`}>
                      <pre className="whitespace-pre-wrap break-words">{project.details.techDive}</pre>
                    </motion.div>
                  </motion.div>
                </motion.div>
              )}
            </React.Fragment>
          ))}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

/**
 * Experience page with timeline and skill orbs
 * @param {boolean} isLightMode - Theme mode
 */
const ExperiencePage = ({ isLightMode }) => {

  const titleColor = isLightMode ? 'text-slate-900' : 'text-white';
  const timelineBorder = isLightMode ? 'border-blue-600' : 'border-blue-600';
  const nodeBg = isLightMode ? 'bg-slate-50 border-blue-600' : 'bg-gray-950 border-blue-600'; // Match mainBg
  const cardBg = isLightMode ? 'bg-white border-gray-200' : 'bg-gray-800 border-gray-700';
  const secondaryTextColor = isLightMode ? 'text-slate-600' : 'text-gray-400';
  const hoverBorderColor = isLightMode ? '#3B82F6' : '#60A5FA';
  const hoverBoxShadow = isLightMode ? '0 10px 20px -5px rgba(59, 130, 246, 0.15)' : '0 20px 40px -8px rgba(37, 99, 235, 0.4)';


  return (
    <motion.div className="space-y-8 md:space-y-16 py-8 md:py-16 px-4">
      <h3 className={`text-3xl md:text-5xl lg:text-6xl font-serif font-semibold ${titleColor} mb-8 md:mb-16 transition-colors duration-500`}>Experience:</h3>

      {/* Timeline (Process Flow USP) */}
      <div className={`relative border-l ${timelineBorder} ml-4 md:ml-8 pl-6 md:pl-12 space-y-12 md:space-y-24 transition-colors duration-500`}>
        {experienceData.map((job, index) => (
          <motion.div
            key={index}
            className="relative"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ delay: index * 0.1, duration: 0.6 }}
          >
            {/* Timeline Node */}
            <div className={`absolute -left-8 md:-left-16 top-0 transform -translate-x-1/2 -translate-y-1/2 ${nodeBg} border-4 rounded-full p-2 md:p-4 transition-colors duration-500`}>
              {job.icon}
            </div>

            {/* Content Card */}
            <motion.div
              className={`${cardBg} p-6 md:p-10 rounded-xl shadow-xl transition-all duration-500 border`}
              whileHover={{
                boxShadow: hoverBoxShadow,
                borderColor: hoverBorderColor
              }}
              style={{ borderColor: isLightMode ? '#E5E7EB' : '#374151', borderWidth: '1px' }}
            >
              <p className={`text-lg font-mono ${secondaryTextColor} transition-colors duration-500`}>{job.years}</p>
              <h4 className={`text-2xl md:text-4xl font-serif font-bold ${titleColor} mt-2 transition-colors duration-500`}>{job.title}</h4>
              <p className="text-blue-600 font-semibold mb-8 text-xl">{job.company}</p>

              <motion.ul
                className={`list-disc list-inside space-y-4 ${secondaryTextColor} text-xl`}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.8 }}
                variants={containerVariants}
              >
                {job.metrics.map((metric, i) => (
                  <motion.li
                    key={i}
                    className="text-lg"
                    variants={itemVariants}
                  >
                    {metric}
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Skill Orbs Section */}
      <section className={`border-t ${isLightMode ? 'border-gray-200' : 'border-gray-700'} pt-32 transition-colors duration-500`}>
        <h3 className={`text-5xl font-serif font-semibold ${titleColor} mb-10 transition-colors duration-500`}>Skill Orbs</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-12">
          {skillsData.map((skill, index) => (
            <SkillOrb key={index} skill={skill} index={index} isLightMode={isLightMode} />
          ))}
        </div>
      </section>
    </motion.div>
  );
};



/**
 * Achievements page displaying certifications, awards, and accomplishments
 * @param {boolean} isLightMode - Theme mode
 */
const AchievementsPage = ({ isLightMode }) => {

  const titleColor = isLightMode ? 'text-slate-900' : 'text-white';
  const cardBg = isLightMode ? 'bg-white/80 backdrop-blur-sm' : 'bg-gray-800/80 backdrop-blur-sm';
  const textColor = isLightMode ? 'text-slate-600' : 'text-gray-400';
  const monoColor = isLightMode ? 'text-slate-500' : 'text-gray-500';
  const hoverBoxShadow = isLightMode ? '0 15px 30px -5px rgba(59, 130, 246, 0.15)' : '0 15px 30px -5px rgba(37, 99, 235, 0.4)';


  return (
    <motion.div className="space-y-8 md:space-y-16 py-8 md:py-16 px-4">
      <h3 className={`text-3xl md:text-5xl lg:text-6xl font-serif font-semibold ${titleColor} mb-8 md:mb-16 transition-colors duration-500`}>Other Achievements:</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
        {achievementsData.map((ach, index) => (
          <motion.div
            key={index}
            className={`flex flex-col items-center text-center p-6 md:p-10 ${cardBg} rounded-xl shadow-lg border-t-4 border-blue-600 transition-all duration-300 ${isLightMode ? 'text-slate-900' : 'text-white'}`}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ delay: index * 0.1, duration: 0.6 }}
            whileHover={{
              scale: 1.02,
              boxShadow: hoverBoxShadow,
              rotateY: 2,
              rotateX: -2
            }}
          >
            {/* NEW IMAGE ELEMENT */}
            {ach.image && (
              <motion.img
                src={ach.image}
                alt={ach.title}
                className="w-24 md:w-32 h-24 md:h-32 rounded-lg object-cover mb-4 md:mb-6 border-4 border-blue-500" // Substantial size and border for badge effect
                initial={{ scale: 0.5, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ type: "spring", stiffness: 150 }}
              />
            )}

            <div className="mb-6">{ach.icon}</div>
            <p className={`text-lg font-mono uppercase tracking-widest ${monoColor}`}>{ach.type}</p>
            <h4 className="text-lg md:text-2xl font-serif font-bold my-3 md:my-4">{ach.title}</h4>
            <p className={`text-lg ${textColor}`}>{ach.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

/**
 * Contact footer with social links and contact information
 * @param {boolean} isLightMode - Theme mode
 */
const ContactFooter = ({ isLightMode }) => {
  const footerBg = isLightMode ? 'bg-white/80 backdrop-blur-sm border-gray-200/60' : 'bg-gray-900/80 backdrop-blur-sm border-gray-700/60';
  const textColor = isLightMode ? 'text-slate-600' : 'text-gray-400';
  const titleColor = isLightMode ? 'text-slate-900' : 'text-white';
  const linkColor = isLightMode ? 'text-blue-600' : 'text-blue-400';


  return (
    <footer className={`text-center py-8 md:py-16 border-t ${footerBg} mt-16 md:mt-32 transition-colors duration-500`}>
      <div className="max-w-7xl mx-auto px-4">
        <h3 className={`text-3xl md:text-5xl font-serif font-bold ${titleColor} mb-6 md:mb-8 transition-colors duration-500`}>Let's Connect</h3>
        
        {/* Email - Mobile responsive layout */}
        <a 
          href="mailto:bhavya0002sharma@gmail.com" 
          className={`${linkColor} hover:${isLightMode ? 'text-slate-900' : 'text-white'} transition duration-200 text-lg md:text-3xl flex flex-col md:flex-row justify-center items-center mb-8 md:mb-10 gap-2 md:gap-0`}
        >
          <Mail className="w-6 h-6 md:w-8 md:h-8 md:mr-4" />
          <span className="break-all md:break-normal">bhavya0002sharma@gmail.com</span>
        </a>
        
        {/* Social Links - Mobile responsive */}
        <motion.div
          className={`flex flex-wrap justify-center gap-4 md:gap-10 ${textColor} text-base md:text-xl px-2`}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.8 }}
          variants={containerVariants}
        >
          {contactLinks.map((link, index) => (
            <motion.div key={index} className="flex items-center">
              <motion.a
                variants={itemVariants}
                href={link.href}
                className={`hover:${isLightMode ? 'text-slate-900' : 'text-white'} transition duration-200 px-2 py-1 rounded-md hover:bg-blue-500/10`}
              >
                {link.text}
              </motion.a>
              {index < contactLinks.length - 1 && (
                <span className={`hidden md:inline ml-4 ${isLightMode ? 'text-slate-400' : 'text-gray-600'}`}>|</span>
              )}
            </motion.div>
          ))}
        </motion.div>
        
        {/* Copyright - Mobile responsive */}
        <p className={`text-sm md:text-base mt-6 md:mt-8 ${isLightMode ? 'text-slate-500' : 'text-gray-500'} px-4`}>
          &copy; 2025 Bhavya Sharma.
        </p>
      </div>
    </footer>
  );
};


// =============================================================================
// NAVIGATION COMPONENTS
// =============================================================================

/**
 * Filter button component for projects page
 * @param {string} label - Button label
 * @param {string} currentFilter - Currently active filter
 * @param {Function} setFilterState - Filter state setter
 * @param {boolean} isLightMode - Theme mode
 */
const FilterButton = ({ label, currentFilter, setFilterState, isLightMode }) => {
  const isActive = currentFilter === label;
  const baseClasses = 'px-7 py-3 rounded-full font-mono font-semibold transition-colors duration-300 text-lg relative';

  const classes = isActive
    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/40'
    : (isLightMode ? 'bg-white text-slate-600 hover:bg-blue-50 border border-gray-200' : 'bg-gray-700 text-gray-300 hover:bg-gray-600/70 border border-gray-600');

    return (
    <motion.button
      onClick={() => setFilterState(label)}
      className={`${baseClasses} ${classes}`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {label}
    </motion.button>
  );
};

/**
 * Mobile-friendly dropdown filter component
 * @param {Array} options - Filter options array
 * @param {string} currentValue - Currently selected value
 * @param {Function} onChange - Change handler function
 * @param {boolean} isLightMode - Theme mode
 * @param {string} placeholder - Placeholder text
 */
const MobileFilterDropdown = ({ options, currentValue, onChange, isLightMode, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const dropdownBg = isLightMode 
    ? 'bg-white/90 backdrop-blur-sm border-gray-200 shadow-lg' 
    : 'bg-gray-800/90 backdrop-blur-sm border-gray-600 shadow-xl shadow-black/20';
  
  const buttonBg = isLightMode
    ? 'bg-white/80 backdrop-blur-sm border-gray-200 text-slate-700'
    : 'bg-gray-800/80 backdrop-blur-sm border-gray-600 text-gray-300';
  
  const optionBg = isLightMode
    ? 'hover:bg-blue-50 text-slate-700'
    : 'hover:bg-gray-700 text-gray-300';

  const selectedOptionBg = isLightMode
    ? 'bg-blue-100 text-blue-700'
    : 'bg-blue-900/50 text-blue-300';

  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-4 py-3 rounded-lg border transition-all duration-300 font-mono font-medium text-left flex items-center justify-between ${buttonBg}`}
        whileTap={{ scale: 0.98 }}
      >
        <span className="truncate">
          {currentValue === 'All' ? placeholder : currentValue}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={`absolute top-full left-0 right-0 mt-2 rounded-lg border z-50 overflow-hidden ${dropdownBg}`}
          >
            {options.map((option, index) => (
              <motion.button
                key={option}
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left font-mono font-medium transition-colors duration-200 ${
                  currentValue === option ? selectedOptionBg : optionBg
                } ${index === 0 ? '' : 'border-t border-gray-200 dark:border-gray-600'}`}
                whileHover={{ x: 4 }}
                transition={{ duration: 0.1 }}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {currentValue === option && (
                    <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Overlay to close dropdown when clicking outside */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

/**
 * Mobile navigation menu component
 * @param {string} currentPage - Currently active page
 * @param {Function} setCurrentPage - Page setter function
 * @param {boolean} isLightMode - Theme mode
 * @param {boolean} isOpen - Mobile menu open state
 * @param {Function} onClose - Close menu callback
 */
const MobileNav = ({ currentPage, setCurrentPage, isLightMode, isOpen, onClose }) => {
  const overlayBg = isLightMode ? 'bg-slate-50/95' : 'bg-gray-950/95';
  const linkColor = isLightMode ? 'text-slate-600' : 'text-gray-400';
  const linkHoverBg = isLightMode ? 'hover:bg-blue-50' : 'hover:bg-gray-800';

  const handleNavClick = (pageId) => {
    setCurrentPage(pageId);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <motion.div
      className={`fixed inset-0 z-40 ${overlayBg} backdrop-blur-md`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="flex flex-col items-center justify-center h-full space-y-8"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        transition={{ delay: 0.1 }}
        onClick={(e) => e.stopPropagation()}
      >
        {navItems.map((item, index) => {
          const isActive = currentPage === item.id;
          const ItemIcon = item.icon;

          return (
            <motion.button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex items-center px-8 py-4 rounded-full transition-all duration-300 text-2xl ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-lg shadow-blue-500/40'
                  : `${linkColor} ${linkHoverBg}`
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 0.2 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ItemIcon className="w-6 h-6 mr-3" />
              {item.name}
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
};

/**
 * Dependency graph navigation component
 * @param {string} currentPage - Currently active page
 * @param {Function} setCurrentPage - Page setter function
 * @param {boolean} isLightMode - Theme mode
 */
const DependencyGraphNav = ({ currentPage, setCurrentPage, isLightMode }) => {
  const linkColor = isLightMode ? 'text-slate-600' : 'text-gray-400';
  const linkHoverBg = isLightMode ? 'hover:bg-blue-50' : 'hover:bg-gray-800';
  const connectorColor = isLightMode ? 'bg-gray-300' : 'bg-gray-700';
  const activeConnectorColor = isLightMode ? 'bg-blue-600' : 'bg-blue-600';

  return (
    <nav className="hidden md:flex space-x-4 text-2xl font-mono items-center">
      {navItems.map((item, index) => {
        const isActive = currentPage === item.id;
        const ItemIcon = item.icon;

        return (
          <React.Fragment key={item.id}>
            <motion.button
              onClick={() => setCurrentPage(item.id)}
              className={`flex items-center px-6 py-3 rounded-full transition-all duration-300 ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-lg shadow-blue-500/40'
                  : `${linkColor} ${linkHoverBg}`
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ItemIcon className="w-6 h-6 mr-2" />
              <span className="hidden lg:inline">{item.name}</span>
              <span className="inline lg:hidden">{item.name.charAt(0)}</span>
            </motion.button>

            {/* Dependency Connector Line */}
            {index < navItems.length - 1 && (
              <motion.div
                className={`h-0.5 w-10 ${isActive || currentPage === navItems[index + 1].id ? activeConnectorColor : connectorColor}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              ></motion.div>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

// =============================================================================
// MAIN APPLICATION COMPONENT
// =============================================================================

/**
 * Main portfolio application component
 */
const App = () => {
  // State management
  const [currentPage, setCurrentPage] = useState(PAGES.HOME);
  const [isLightMode, setIsLightMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [vantaDebugInfo, setVantaDebugInfo] = useState({ effect: false, mode: 'unknown' });
  const { scrollRef } = usePhysicsScroll();
  const vantaRef = useVantaNet(isLightMode, setVantaDebugInfo);

  // Theme toggle handler
  const toggleTheme = () => setIsLightMode(!isLightMode);

  // Mobile menu handlers
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  /**
   * Renders the current page with smooth transitions
   * @returns {JSX.Element} Current page component
   */
  const renderPage = () => {
    const pageComponents = {
      [PAGES.HOME]: <HomePage isLightMode={isLightMode} />,
      [PAGES.PROJECTS]: <ProjectsPage isLightMode={isLightMode} />,
      [PAGES.EXPERIENCE]: <ExperiencePage isLightMode={isLightMode} />,
      [PAGES.ACHIEVEMENTS]: <AchievementsPage isLightMode={isLightMode} />
    };

    return (
      <AnimatePresence mode='wait'>
        <motion.div
          key={currentPage}
          className="max-w-7xl mx-auto px-4 md:px-6"
          initial={{ opacity: 0, y: -200, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 200, scale: 0.9 }}
          transition={BOUNCE_TRANSITION}
        >
          {pageComponents[currentPage]}
        </motion.div>
      </AnimatePresence>
    );
  };


  // Theme-based styling with transparent backgrounds to show Vanta effect
  const themeStyles = {
    mainBg: isLightMode ? 'bg-transparent' : 'bg-gray-950/80', // Fully transparent in light mode to show Vanta
    headerBg: isLightMode ? 'bg-white/90 border-gray-200 backdrop-blur-md' : 'bg-gray-950/90 border-gray-800 backdrop-blur-md',
    headerShadow: isLightMode ? 'shadow-gray-200/40' : 'shadow-black/50',
    titleColor: isLightMode ? 'text-slate-900' : 'text-white',
    titleHover: isLightMode ? 'hover:text-blue-600' : 'hover:text-blue-400',
    iconColor: isLightMode ? 'text-slate-600' : 'text-gray-400',
    iconHoverBg: isLightMode ? 'hover:bg-blue-50/50' : 'hover:bg-gray-800'
  };
  
  const ThemeIcon = isLightMode ? Moon : Sun;

  return (
    <div className={`min-h-screen ${themeStyles.mainBg} flex flex-col font-sans transition-colors duration-500 relative`}>
      {/* Vanta.js NET Background */}
      <div 
        ref={vantaRef}
        className="fixed inset-0 z-0"
        style={{ 
          pointerEvents: 'none',
          opacity: 1.0,
          backgroundColor: isLightMode ? '#f8fafc' : '#030712',
          // Debug border to see if element is there
          border: process.env.NODE_ENV === 'development' ? (isLightMode ? '2px solid red' : '2px solid yellow') : 'none'
        }}
      >
        {/* Debug text to verify element exists */}
        {process.env.NODE_ENV === 'development' && (
          <div style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            color: isLightMode ? 'red' : 'yellow',
            fontSize: '12px',
            zIndex: 1000,
            pointerEvents: 'all'
          }}>
            Vanta Container - Mode: {vantaDebugInfo.mode} - Effect: {vantaDebugInfo.effect ? 'Active' : 'None'}
          </div>
        )}
      </div>
      
      <header className={`fixed top-0 left-0 right-0 z-50 ${themeStyles.headerBg} shadow-xl ${themeStyles.headerShadow} border-b transition-colors duration-500`} style={{ position: 'fixed' }}>
        <div className="max-w-8xl mx-auto px-4 md:px-16 py-4 md:py-8 flex items-center">
          <div className="flex-shrink-0">
          <motion.button
            onClick={() => {setCurrentPage(PAGES.HOME); closeMobileMenu();}}
              className={`text-3xl md:text-5xl font-serif font-extrabold ${themeStyles.titleColor} transition duration-300 ${themeStyles.titleHover}`}
              initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
              transition={BOUNCE_TRANSITION}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {'[ Dev ]'}
          </motion.button>
          </div>

          {/* Spacer to push navigation to the right */}
          <div className="flex-grow"></div>

          <div className="flex items-center space-x-4 md:space-x-8">
            {/* Desktop Navigation */}
            <DependencyGraphNav 
              currentPage={currentPage} 
              setCurrentPage={setCurrentPage} 
              isLightMode={isLightMode} 
            />
            
            {/* Mobile Menu Button */}
            <motion.button
              onClick={toggleMobileMenu}
              className={`md:hidden p-3 rounded-full ${themeStyles.iconColor} ${themeStyles.iconHoverBg} transition duration-200`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.button>

            {/* Theme Toggle */}
            <motion.button
              onClick={toggleTheme}
              className={`p-3 md:p-4 rounded-full ${themeStyles.iconColor} ${themeStyles.iconHoverBg} transition duration-200`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label={`Switch to ${isLightMode ? 'dark' : 'light'} mode`}
            >
              <ThemeIcon className="w-6 h-6 md:w-8 md:h-8" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Overlay */}
      <AnimatePresence>
        <MobileNav
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          isLightMode={isLightMode}
          isOpen={isMobileMenuOpen}
          onClose={closeMobileMenu}
        />
      </AnimatePresence>

      {/* Physics-Based Scroll Container */}
      <motion.main
        ref={scrollRef}
        className="flex-grow overflow-y-scroll pt-20 md:pt-32 relative z-10"
        style={{ scrollBehavior: 'smooth' }}
      >
        {renderPage()}
        <ContactFooter isLightMode={isLightMode} />
      </motion.main>
    </div>
  );
};

export default App;
