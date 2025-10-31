"use client";

// React and Third-party Imports
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Mail, ChevronRight, Cpu, HardHat, GitBranch, Sun, Moon } from 'lucide-react';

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
  const Icon = isExpanded ? HardHat : ChevronRight;

  // Pink backgrounds with black/blue text
  const cardBg = isLightMode ? 'bg-rose-100' : 'bg-gray-800';
  const cardBorder = isLightMode ? 'border-rose-200' : 'border-gray-700';
  const titleColor = isLightMode ? 'text-gray-900' : 'text-white';
  const textColor = isLightMode ? 'text-gray-700' : 'text-gray-400';

  const hoverBoxShadow = isLightMode
    ? '0 10px 20px -5px rgba(244, 63, 94, 0.15)' // Soft pink shadow
    : '0 20px 40px -8px rgba(37, 99, 235, 0.4)';

  // Type Label Styling with soft colors
  const typeStyle = project.type === 'Professional'
    ? (isLightMode ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-green-900/40 text-green-300 border-green-700')
    : (isLightMode ? 'bg-pink-100 text-pink-800 border-pink-300' : 'bg-amber-900/40 text-amber-300 border-amber-700');

  return (
    <motion.div
      className={`relative ${cardBg} rounded-xl shadow-2xl border ${cardBorder} p-10 flex flex-col cursor-pointer overflow-hidden transition-colors duration-500`}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onExpand(project.id)}
      // Framer Motion 3D tilt
      initial={{ rotateX: 0, rotateY: 0 }}
      animate={{
        rotateX: isHovered ? -2 : 0,
        rotateY: isHovered ? 2 : 0,
        scale: isHovered ? 1.02 : 1,
      }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.8 }}
      style={{
        transformPerspective: '1000px',
          boxShadow: isHovered ? hoverBoxShadow : (isLightMode ? '0 2px 4px rgba(244, 63, 94, 0.08)' : '0 10px 15px -3px rgba(0, 0, 0, 0.5)'), // Soft pink shadow
          borderColor: isHovered ? '#60A5FA' : (isLightMode ? '#FECDD3' : '#374151'), // Rose-300 equivalent
      }}
    >
      {/* Project Type Label */}
      <div className={`absolute top-4 left-4 px-3 py-1 text-sm font-mono rounded-full border ${typeStyle} font-semibold uppercase z-10`}>
        {project.type}
      </div>

      <motion.img
        src={project.image}
        alt={project.title}
        className={`w-full h-52 object-cover rounded-md mb-6 border ${cardBorder}`}
        initial={{ filter: 'grayscale(100%)' }}
        animate={{ filter: isHovered ? 'grayscale(0%)' : 'grayscale(100%)' }}
        transition={{ duration: 0.4 }}
      />
      <div className="flex justify-between items-start mb-4">
        <h4 className={`text-4xl font-serif font-bold ${titleColor}`}>{project.title}</h4>
        <Icon className={`w-8 h-8 text-blue-500 transform transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
      </div>

      <p className={`text-lg ${textColor} mb-3`}>
        {project.impact} by <strong className="font-semibold">{project.result}</strong>
        </p>

      <div className="flex flex-wrap gap-4 mt-auto">
        {project.tech.map(t => (
          <span key={t} className={`px-5 py-2 text-base font-mono rounded-full border border-blue-500 ${isLightMode ? 'bg-blue-100 text-blue-800' : 'bg-blue-900/40 text-blue-300'}`}>
            {t}
          </span>
        ))}
      </div>
    </motion.div>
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

  // Pink backgrounds with black/blue text
  const bgClass = isLightMode ? 'bg-rose-100 border-rose-200' : 'bg-gray-800 border-gray-700';
  const textColor = isLightMode ? 'text-gray-800' : 'text-gray-300';
  const iconColor = isLightMode ? 'text-blue-700' : 'text-blue-400';


  return (
    <motion.div
      className={`flex items-center space-x-6 p-5 rounded-xl shadow-lg border ${bgClass} ${textColor}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 1 }}
      transition={{ delay: 0.8, duration: 0.5 }}
    >
      <Cpu className={`w-10 h-10 ${iconColor}`} />
      <div className="text-xl font-mono space-x-5">
        <span className={`${repoColor}`}>REPO: {repoStatus}</span>
        <span className={`${deployColor}`}>DELIVERY: {deployChannel}</span>
      </div>
    </motion.div>
  );
};

/**
 * Interactive skill orb component with hover details
 * @param {Object} skill - Skill data object
 * @param {number} index - Index for staggered animations
 * @param {boolean} isLightMode - Theme mode
 */
const SkillOrb = ({ skill, index, isLightMode }) => {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = skill.icon;

  // Theme-based styling
  const cardBg = isLightMode ? 'bg-rose-100 border-rose-200' : 'bg-gray-800 border-gray-700';
  const titleColor = isLightMode ? 'text-gray-900' : 'text-white';
  const textColor = isLightMode ? 'text-gray-700' : 'text-gray-400';
  const orbBg = isLightMode ? 'linear-gradient(45deg, #DBEAFE, #3B82F6)' : 'linear-gradient(45deg, #1f2937, #374151)';
  const orbIconColor = isLightMode ? 'text-white' : 'text-blue-400';
  const hoverBoxShadow = isLightMode ? '0 10px 20px -5px rgba(59, 130, 246, 0.15)' : '0 10px 20px -5px rgba(59, 130, 246, 0.4)';

  return (
    <motion.div
      className={`relative flex flex-col items-center justify-center p-10 rounded-xl shadow-lg border cursor-pointer overflow-hidden transition-colors duration-500 ${cardBg}`}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 50, scale: 0.95, rotate: -5 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ delay: index * 0.1, duration: 0.8, type: "spring", stiffness: 100, damping: 20 }}
      animate={{
        boxShadow: isHovered ? hoverBoxShadow : (isLightMode ? '0 2px 4px rgba(244, 63, 94, 0.08)' : '0 4px 6px rgba(0, 0, 0, 0.5)'),
        borderColor: isHovered ? '#60A5FA' : (isLightMode ? '#FECDD3' : '#374151'),
      }}
    >
      <motion.div
        className="relative w-32 h-32 rounded-full flex items-center justify-center mb-8 shadow-inner shadow-black/50"
        style={{ background: orbBg }}
        animate={{
          scale: isHovered ? 1.1 : 1,
          rotate: isHovered ? 10 : 0,
        }}
        transition={{ type: "spring", stiffness: 100, damping: 20, mass: 1 }}
      >
        <Icon className={`w-14 h-14 ${orbIconColor}`} />
      </motion.div>
      <h4 className={`text-3xl font-serif font-bold mb-4 ${titleColor}`}>{skill.name}</h4>
      <AnimatePresence>
        {isHovered && (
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
  // Pink backgrounds with black/blue text
  const titleColor = isLightMode ? 'text-gray-900' : 'text-white';
  const subtextColor = isLightMode ? 'text-gray-700' : 'text-gray-300';
  const sectionBorder = isLightMode ? 'border-rose-200' : 'border-gray-700';
  const cardBg = isLightMode ? 'bg-rose-100' : 'bg-gray-800';

  return (
    <motion.div className="space-y-36">
      <section className="min-h-[70vh] flex flex-col items-center justify-center text-center pt-26">
        <div className="max-w-5xl w-full">
          <motion.h1
            // FIXED SIZE - Added min-height to prevent layout shift
            className={`text-7xl md:text-9xl font-serif font-light leading-tight ${titleColor} mb-12 tracking-tight transition-colors duration-500 min-h-[5rem] md:min-h-[8rem] relative`}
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
            className={`text-2xl md:text-4xl font-sans font-normal mb-20 ${subtextColor} max-w-3xl mx-auto transition-colors duration-500`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            Full-Stack Engineer. Blending code, creativity, and purpose.
          </motion.h2>
          <PerformanceMeter isLightMode={isLightMode} />
        </div>
      </section>

      {/* About Me & Key Skills - Editorial Split Layout */}
      <section className={`grid md:grid-cols-5 gap-24 border-t ${sectionBorder} pt-43 pb-36 mt-40 mb-40 transition-colors duration-500`}>

        {/* About Me Column (Slide from Left) */}
        <motion.div
          className="md:col-span-3 space-y-8 text-2xl"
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
            <motion.h3 variants={itemVariants} className={`text-6xl font-serif font-semibold ${titleColor} mb-12 transition-colors duration-600`}>About Me</motion.h3>

            <motion.p variants={itemVariants} className={`${isLightMode ? 'text-gray-800' : 'text-gray-400'} text-2xl leading-relaxed`}>
              I am a SDE 1 specializing in performance engineering and system architecture. I approach development not just as writing code, but as building robust, efficient, and well-documented systems.
            </motion.p>
            <motion.p variants={itemVariants} className={`${isLightMode ? 'text-gray-800' : 'text-gray-400'} text-2xl leading-relaxed`}>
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
          <h3 className={`text-5xl font-sans font-semibold ${titleColor} mb-10 transition-colors duration-600`}>Core Competencies</h3>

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
                    className={`px-6 py-2.5 rounded-full text-lg font-mono border transition-colors duration-600 ${isLightMode ? 'bg-rose-200 text-gray-900 border-rose-300 hover:bg-blue-100' : 'bg-gray-700 text-gray-200 border-gray-600 hover:bg-blue-600/40'}`}
                  >
                      {skill}
                  </motion.span>
              ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Education */}
      <section className={`border-t ${sectionBorder} pt-32 pb-40 transition-colors duration-500 flex flex-col gap-12`}>
        <h3 className={`text-5xl font-serif font-semibold ${titleColor} mb-12 transition-colors duration-500`}>Education</h3>
        <motion.div
          className={`${cardBg} p-10 rounded-xl shadow-lg border ${sectionBorder} transition-colors duration-500`}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
        >
          <h4 className={`text-3xl font-semibold ${titleColor}`}>B.Tech. in Computer Science</h4>
          <p className={isLightMode ? 'text-gray-600 text-xl' : 'text-gray-400 text-xl'}>NIT Jalandhar | 2021 - 2025 | 8.79 GPA</p>
          <p className={isLightMode ? 'text-gray-500 text-lg mt-4' : 'text-gray-500 text-lg mt-4'}>
            Relevant Coursework: DBMS, Computer Networks, Object Oriented Programming.
          </p>
        </motion.div>
        <motion.div
          className={`${cardBg} p-10 rounded-xl shadow-lg border ${sectionBorder} transition-colors duration-500`}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
        >
          <h4 className={`text-3xl font-semibold ${titleColor}`}>Higher Secondary and Seconday</h4>
          <p className={isLightMode ? 'text-gray-600 text-xl' : 'text-gray-400 text-xl'}>Sacred Heart Convent School | 2017 - 2021 | 97.5 % </p>
          <p className={isLightMode ? 'text-gray-500 text-lg mt-4' : 'text-gray-500 text-lg mt-4'}>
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


  const titleColor = isLightMode ? 'text-gray-900' : 'text-white';
  const linkColor = isLightMode ? 'text-blue-700' : 'text-blue-400';
  const detailBg = isLightMode ? 'bg-rose-100 border-blue-500' : 'bg-gray-900 border-blue-600/50';
  const detailTextColor = isLightMode ? 'text-gray-800' : 'text-gray-300';
  const codeBg = isLightMode ? 'bg-rose-200 border-rose-300' : 'bg-gray-800 border-gray-700';

  return (
    <motion.div className="space-y-16 py-16">
      <h3 className={`text-6xl font-serif font-semibold ${titleColor} mb-8 transition-colors duration-500`}>Projects: </h3>

      {/* --- Filter Section 1: Project Context (Type) --- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <h4 className={isLightMode ? "text-gray-800 text-2xl mb-4" : "text-gray-300 text-2xl mb-4"}>PROJECT CATEGORY:</h4>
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
        <h4 className={isLightMode ? "text-gray-800 text-2xl mb-4" : "text-gray-300 text-2xl mb-4"}>TECHNOLOGY FOCUS:</h4>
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

      {/* Project Grid with Dynamic Layout (Interactive State Machine) */}
      <motion.div
        layout
        className="grid md:grid-cols-2 gap-12 pt-8"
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
                  className={`md:col-span-2 ${detailBg} border p-12 rounded-xl shadow-inner shadow-black/50 overflow-hidden ${detailTextColor} transition-colors duration-500`}
                >
                  <div className="flex justify-between items-center mb-8">
                    <h5 className={`text-3xl font-serif font-bold ${linkColor}`}>Technical Deep Dive: {project.title}</h5>
                    <div className="flex space-x-6 text-lg font-semibold">
                      <a href="#" target="_blank" className={`text-gray-500 hover:${linkColor} transition duration-200`}>Demo Link</a>
                      <a href="#" target="_blank" className={`text-gray-500 hover:${linkColor} transition duration-200`}>GitHub Repo</a>
                    </div>
                  </div>

                  <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="space-y-8"
                  >
                    <motion.p variants={itemVariants} className={`font-semibold ${isLightMode ? 'text-gray-900' : 'text-white'} text-xl`}>Problem:</motion.p>
                    <motion.p variants={itemVariants} className={isLightMode ? 'text-gray-700 text-lg' : 'text-gray-400 text-lg'}>{project.details.problem}</motion.p>

                    <motion.p variants={itemVariants} className={`font-semibold ${isLightMode ? 'text-gray-900' : 'text-white'} text-xl`}>Solution (STAR):</motion.p>
                    <motion.p variants={itemVariants} className={isLightMode ? 'text-gray-700 text-lg' : 'text-gray-400 text-lg'}>{project.details.solution}</motion.p>

                    <motion.p variants={itemVariants} className={`font-semibold ${isLightMode ? 'text-gray-900' : 'text-white'} text-xl`}>Learnings/Architecture:</motion.p>
                    <motion.p variants={itemVariants} className={`font-mono text-lg p-5 rounded-lg border ${codeBg} ${isLightMode ? 'text-gray-900' : 'text-gray-300'} overflow-x-auto`}>
                      {project.details.techDive}
                    </motion.p>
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

  const titleColor = isLightMode ? 'text-gray-900' : 'text-white';
  const timelineBorder = isLightMode ? 'border-blue-500' : 'border-blue-600';
  const nodeBg = isLightMode ? 'bg-rose-50 border-blue-600' : 'bg-gray-950 border-blue-600'; // Match mainBg
  const cardBg = isLightMode ? 'bg-rose-100 border-rose-200' : 'bg-gray-800 border-gray-700';
  const secondaryTextColor = isLightMode ? 'text-gray-700' : 'text-gray-400';
  const hoverBorderColor = isLightMode ? '#3B82F6' : '#60A5FA';
  const hoverBoxShadow = isLightMode ? '0 10px 20px -5px rgba(59, 130, 246, 0.15)' : '0 20px 40px -8px rgba(37, 99, 235, 0.4)';


  return (
    <motion.div className="space-y-16 py-16">
      <h3 className={`text-6xl font-serif font-semibold ${titleColor} mb-16 transition-colors duration-500`}>Experience:</h3>

      {/* Timeline (Process Flow USP) */}
      <div className={`relative border-l ${timelineBorder} ml-8 pl-12 space-y-24 transition-colors duration-500`}>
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
            <div className={`absolute -left-16 top-0 transform -translate-x-1/2 -translate-y-1/2 ${nodeBg} border-4 rounded-full p-4 transition-colors duration-500`}>
              {job.icon}
            </div>

            {/* Content Card */}
            <motion.div
              className={`${cardBg} p-10 rounded-xl shadow-xl transition-all duration-500 border`}
              whileHover={{
                boxShadow: hoverBoxShadow,
                borderColor: hoverBorderColor
              }}
              style={{ borderColor: isLightMode ? '#FECDD3' : '#374151', borderWidth: '1px' }}
            >
              <p className={`text-lg font-mono ${secondaryTextColor} transition-colors duration-500`}>{job.years}</p>
              <h4 className={`text-4xl font-serif font-bold ${titleColor} mt-2 transition-colors duration-500`}>{job.title}</h4>
              <p className="text-blue-500 font-semibold mb-8 text-xl">{job.company}</p>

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
      <section className={`border-t ${isLightMode ? 'border-rose-200' : 'border-gray-700'} pt-32 transition-colors duration-500`}>
        <h3 className={`text-5xl font-serif font-semibold ${titleColor} mb-10 transition-colors duration-500`}>Skill Orbs</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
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

  const titleColor = isLightMode ? 'text-gray-900' : 'text-white';
  const cardBg = isLightMode ? 'bg-rose-100' : 'bg-gray-800';
  const textColor = isLightMode ? 'text-gray-700' : 'text-gray-400';
  const monoColor = isLightMode ? 'text-gray-800' : 'text-gray-500';
  const hoverBoxShadow = isLightMode ? '0 15px 30px -5px rgba(59, 130, 246, 0.15)' : '0 15px 30px -5px rgba(37, 99, 235, 0.4)';


  return (
    <motion.div className="space-y-16 py-16">
      <h3 className={`text-6xl font-serif font-semibold ${titleColor} mb-16 transition-colors duration-500`}>Other Achievements:</h3>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
        {achievementsData.map((ach, index) => (
          <motion.div
            key={index}
            className={`flex flex-col items-center text-center p-10 ${cardBg} rounded-xl shadow-lg border-t-4 border-blue-600 transition-all duration-300 ${isLightMode ? 'text-gray-900' : 'text-white'}`}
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
                className="w-32 h-32 rounded-lg object-cover mb-6 border-4 border-blue-500" // Substantial size and border for badge effect
                initial={{ scale: 0.5, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ type: "spring", stiffness: 150 }}
              />
            )}

            <div className="mb-6">{ach.icon}</div>
            <p className={`text-lg font-mono uppercase tracking-widest ${monoColor}`}>{ach.type}</p>
            <h4 className="text-2xl font-serif font-bold my-4">{ach.title}</h4>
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
  const footerBg = isLightMode ? 'bg-rose-100 border-rose-200' : 'bg-gray-900 border-gray-700';
  const textColor = isLightMode ? 'text-gray-700' : 'text-gray-400';
  const titleColor = isLightMode ? 'text-gray-900' : 'text-white';
  const linkColor = isLightMode ? 'text-blue-700' : 'text-blue-400';


  return (
    <footer className={`text-center py-16 border-t ${footerBg} mt-32 transition-colors duration-500`}>
      <div className="max-w-7xl mx-auto px-4">
        <h3 className={`text-5xl font-serif font-bold ${titleColor} mb-8 transition-colors duration-500`}>Let's Connect</h3>
        <a href="mailto:bhavya0002sharma@gmail.com" className={`${linkColor} hover:${isLightMode ? 'text-gray-900' : 'text-white'} transition duration-200 text-3xl flex justify-center items-center mb-10`}>
          <Mail className="w-8 h-8 mr-4" /> bhavya0002sharma@gmail.com
        </a>
        <motion.div
          className={`flex justify-center space-x-10 ${textColor} text-xl`}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.8 }}
          variants={containerVariants}
        >
          {contactLinks.map((link, index) => (
            <React.Fragment key={index}>
                <motion.a
                    variants={itemVariants}
                    href={link.href}
                    className={`hover:${isLightMode ? 'text-gray-900' : 'text-white'} transition duration-200`}
                >
                    {link.text}
                </motion.a>
                {index < contactLinks.length - 1 && (
                    <span className={isLightMode ? 'text-gray-500' : 'text-gray-700'}>|</span>
                )}
            </React.Fragment>
          ))}
        </motion.div>
        <p className={`text-base mt-8 ${isLightMode ? 'text-gray-600' : 'text-gray-600'}`}>&copy; 2025 Bhavya Sharma. Engineered with React & Framer Motion.</p>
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
    : (isLightMode ? 'bg-rose-200 text-gray-900 hover:bg-rose-300 border border-rose-300' : 'bg-gray-700 text-gray-300 hover:bg-gray-600/70 border border-gray-600');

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
 * Dependency graph navigation component
 * @param {string} currentPage - Currently active page
 * @param {Function} setCurrentPage - Page setter function
 * @param {boolean} isLightMode - Theme mode
 */
const DependencyGraphNav = ({ currentPage, setCurrentPage, isLightMode }) => {
  const linkColor = isLightMode ? 'text-gray-700' : 'text-gray-400';
  const linkHoverBg = isLightMode ? 'hover:bg-rose-100' : 'hover:bg-gray-800';
  const connectorColor = isLightMode ? 'bg-rose-300' : 'bg-gray-700';
    const activeConnectorColor = isLightMode ? 'bg-blue-600' : 'bg-blue-600';

    return (
      <nav className="flex space-x-4 text-2xl font-mono items-center">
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
                <span className="hidden sm:inline">{item.name}</span>
                <span className="inline sm:hidden">{item.name.charAt(0)}</span>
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
  const { scrollRef } = usePhysicsScroll();

  // Theme toggle handler
  const toggleTheme = () => setIsLightMode(!isLightMode);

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
          className="max-w-7xl mx-auto px-6"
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


  // Theme-based styling with pink backgrounds and black/blue text
  const themeStyles = {
    mainBg: isLightMode ? 'bg-rose-50' : 'bg-gray-950',
    headerBg: isLightMode ? 'bg-rose-100/95 border-rose-200 backdrop-blur-md' : 'bg-gray-950/95 border-gray-800 backdrop-blur-md',
    headerShadow: isLightMode ? 'shadow-rose-200/40' : 'shadow-black/50',
    titleColor: isLightMode ? 'text-gray-900' : 'text-white',
    titleHover: isLightMode ? 'hover:text-blue-700' : 'hover:text-blue-400',
    iconColor: isLightMode ? 'text-gray-700' : 'text-gray-400',
    iconHoverBg: isLightMode ? 'hover:bg-rose-200/50' : 'hover:bg-gray-800'
  };
  
  const ThemeIcon = isLightMode ? Moon : Sun;

  return (
    <div className={`min-h-screen ${themeStyles.mainBg} flex flex-col font-sans transition-colors duration-500`}>
      <header className={`fixed top-0 left-0 right-0 z-50 ${themeStyles.headerBg} shadow-xl ${themeStyles.headerShadow} border-b transition-colors duration-500`} style={{ position: 'fixed' }}>
        <div className="max-w-8xl mx-auto px-16 py-8 flex items-center">
          <div className="flex-shrink-0">
          <motion.button
            onClick={() => setCurrentPage(PAGES.HOME)}
              className={`text-5xl font-serif font-extrabold ${themeStyles.titleColor} transition duration-300 ${themeStyles.titleHover}`}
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

          <div className="flex items-center space-x-8 text-6xl  font-large ">
            <DependencyGraphNav 
              currentPage={currentPage} 
              setCurrentPage={setCurrentPage} 
              isLightMode={isLightMode} 
            />
            <motion.button
              onClick={toggleTheme}
              className={`p-4 rounded-full ${themeStyles.iconColor} ${themeStyles.iconHoverBg} transition duration-200`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label={`Switch to ${isLightMode ? 'dark' : 'light'} mode`}
            >
              <ThemeIcon className="w-8 h-8" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Physics-Based Scroll Container */}
      <motion.main
        ref={scrollRef}
        className="flex-grow overflow-y-scroll pt-32"
        style={{ scrollBehavior: 'smooth' }}
      >
        {renderPage()}
        <ContactFooter isLightMode={isLightMode} />
      </motion.main>
    </div>
  );
};

export default App;
