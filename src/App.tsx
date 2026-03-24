import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- Music Player Logic ---
const TRACKS = [
  { id: 1, title: 'DATA_STREAM_01', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'CORRUPT_SECTOR', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'VOID_PROTOCOL', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

// --- Snake Game Logic ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 250;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (!snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function App() {
  // Music Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Snake Game State
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isGamePaused, setIsGamePaused] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const directionRef = useRef(direction);
  directionRef.current = direction;

  // --- Music Player Handlers ---
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
          if (e.name !== 'AbortError') {
            console.error("Audio play failed:", e);
          }
        });
      }
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  // --- Snake Game Handlers ---
  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsGamePaused(false);
    setSpeed(INITIAL_SPEED);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys and space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) return;

      const { x, y } = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
        case 'p':
        case 'P':
          setIsGamePaused((prev) => !prev);
          break;
      }
    },
    [gameOver]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (gameOver || isGamePaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
          setSpeed((s) => Math.max(50, s - 2)); // Increase speed slightly
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, speed);
    return () => clearInterval(intervalId);
  }, [food, gameOver, isGamePaused, speed]);

  return (
    <div className="min-h-screen bg-black text-[#00FFFF] font-pixel flex flex-col items-center justify-center p-4 overflow-hidden relative scanlines">
      <div className="bg-static" />
      
      <div className="screen-tear w-full max-w-6xl z-10 flex flex-col items-center">
        <h1 
          className="text-3xl md:text-5xl mb-12 text-[#00FFFF] glitch-text uppercase"
          data-text="SYSTEM.OVERRIDE // SNAKE_PROTOCOL"
        >
          SYSTEM.OVERRIDE // SNAKE_PROTOCOL
        </h1>

        <div className="flex flex-col lg:flex-row gap-12 w-full items-center lg:items-start justify-center">
          
          {/* Game Container */}
          <div className="flex flex-col items-center bg-black p-6 border-4 border-[#00FFFF] shadow-[8px_8px_0px_#FF00FF]">
            <div className="flex justify-between w-full mb-4 px-2 items-end border-b-4 border-dashed border-[#FF00FF] pb-4">
              <div 
                className="text-[#00FFFF] font-digital text-5xl glitch-text"
                data-text={`SCORE:${score.toString().padStart(4, '0')}`}
              >
                SCORE:{score.toString().padStart(4, '0')}
              </div>
              <div className="text-[#FF00FF] text-sm uppercase animate-pulse">
                {isGamePaused ? '[ PAUSED ]' : '[ ACTIVE ]'}
              </div>
            </div>

            <div 
              className="relative bg-black border-4 border-[#00FFFF] overflow-hidden"
              style={{
                width: `${GRID_SIZE * 20}px`,
                height: `${GRID_SIZE * 20}px`,
              }}
            >
              {/* Grid Lines */}
              <div className="absolute inset-0 opacity-20 pointer-events-none" 
                   style={{
                     backgroundImage: 'linear-gradient(to right, #00FFFF 1px, transparent 1px), linear-gradient(to bottom, #00FFFF 1px, transparent 1px)',
                     backgroundSize: '20px 20px'
                   }} 
              />

              {/* Snake */}
              {snake.map((segment, index) => {
                const isHead = index === 0;
                const opacity = Math.max(0.2, 1 - (index / snake.length) * 0.8);
                
                return (
                  <div
                    key={`${segment.x}-${segment.y}-${index}`}
                    className="absolute flex items-center justify-center z-10"
                    style={{
                      left: `${segment.x * 20}px`,
                      top: `${segment.y * 20}px`,
                      width: '20px',
                      height: '20px',
                      opacity: opacity,
                      backgroundColor: isHead ? '#FFFFFF' : '#00FFFF',
                      boxShadow: isHead ? '0 0 10px #FFFFFF' : 'none',
                    }}
                  />
                );
              })}

              {/* Food */}
              <div
                className="absolute flex items-center justify-center z-10"
                style={{
                  left: `${food.x * 20}px`,
                  top: `${food.y * 20}px`,
                  width: '20px',
                  height: '20px',
                  backgroundColor: '#FF00FF',
                  boxShadow: '0 0 10px #FF00FF',
                }}
              />

              {/* Game Over Overlay */}
              {gameOver && (
                <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-[#FF00FF]">
                  <h2 
                    className="text-2xl text-[#FF00FF] mb-4 glitch-text"
                    data-text="FATAL_ERROR"
                  >
                    FATAL_ERROR
                  </h2>
                  <p className="text-[#00FFFF] text-sm mb-8">FINAL_SCORE: {score}</p>
                  <button
                    onClick={resetGame}
                    className="px-4 py-3 bg-transparent border-4 border-[#00FFFF] text-[#00FFFF] text-xs uppercase hover:bg-[#00FFFF] hover:text-black transition-none cursor-pointer"
                  >
                    [ EXECUTE_REBOOT ]
                  </button>
                </div>
              )}
            </div>
            
            <div className="mt-6 text-[#00FFFF] text-[10px] uppercase text-center opacity-70">
              INPUT: [W,A,S,D] OR [ARROWS] <br/>
              HALT: [SPACE]
            </div>
          </div>

          {/* Music Player Container */}
          <div className="w-full max-w-sm flex flex-col bg-black p-6 border-4 border-[#FF00FF] shadow-[-8px_8px_0px_#00FFFF]">
            <div className="flex items-center justify-between mb-6 border-b-4 border-dashed border-[#00FFFF] pb-4">
              <h3 className="text-xs text-[#FF00FF] uppercase">AUDIO_STREAM</h3>
              <div className="flex gap-1">
                {[1, 2, 3].map((bar) => (
                  <div 
                    key={bar} 
                    className={`w-2 bg-[#00FFFF] ${isPlaying ? 'animate-pulse' : 'h-2'}`}
                    style={{ 
                      height: isPlaying ? `${Math.random() * 20 + 10}px` : '8px',
                      animationDuration: `${0.2 + bar * 0.1}s`
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="text-center mb-8 border-4 border-[#00FFFF] p-4 bg-[#00FFFF]/10">
              <h2 className="text-sm text-[#FFFFFF] mb-2 uppercase">
                {TRACKS[currentTrackIndex].title}
              </h2>
              <p className="text-[10px] text-[#FF00FF] uppercase">SECTOR {currentTrackIndex + 1} // ONLINE</p>
            </div>

            <div className="flex items-center justify-center gap-8 mb-8">
              <button 
                onClick={prevTrack}
                className="text-[#00FFFF] hover:text-[#FF00FF] cursor-pointer text-xs"
              >
                [ PREV ]
              </button>
              
              <button 
                onClick={togglePlay}
                className="px-4 py-2 bg-[#00FFFF] text-black text-xs hover:bg-[#FF00FF] hover:text-white transition-none cursor-pointer"
              >
                {isPlaying ? 'PAUSE' : 'PLAY'}
              </button>
              
              <button 
                onClick={nextTrack}
                className="text-[#00FFFF] hover:text-[#FF00FF] cursor-pointer text-xs"
              >
                [ NEXT ]
              </button>
            </div>

            <div className="flex items-center justify-between">
              <button 
                onClick={toggleMute}
                className="text-[#FF00FF] text-[10px] hover:text-[#00FFFF] cursor-pointer"
              >
                {isMuted ? 'AUDIO: OFF' : 'AUDIO: ON'}
              </button>
              <div className="flex-1 mx-4 h-2 bg-black border-2 border-[#00FFFF] relative">
                <div className="absolute top-0 left-0 h-full bg-[#FF00FF] w-1/2 animate-pulse" />
              </div>
            </div>

            <audio 
              ref={audioRef}
              src={TRACKS[currentTrackIndex].url}
              muted={isMuted}
              onEnded={nextTrack}
              loop={false}
            />
          </div>

        </div>
      </div>
    </div>
  );
}
