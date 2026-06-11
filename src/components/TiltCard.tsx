import React, { useRef, useState } from "react";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  key?: React.Key;
}

export default function TiltCard({ children, className = "", ...props }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const [shineStyle, setShineStyle] = useState<React.CSSProperties>({
    opacity: 0,
    background: "radial-gradient(circle at 0% 0%, rgba(99, 102, 241, 0.1) 0%, transparent 60%)"
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const width = rect.width;
    const height = rect.height;

    // Normalize coordinates to -0.5 to 0.5
    const normX = (x / width) - 0.5;
    const normY = (y / height) - 0.5;

    // Elegant, smooth tilt limits
    const maxTiltX = 8;
    const execTiltY = -8;

    const rX = normY * maxTiltX;
    const rY = normX * execTiltY;

    setStyle({
      transform: `perspective(1000px) rotateX(${rX}deg) rotateY(${rY}deg) scale3d(1.025, 1.025, 1.025)`,
      boxShadow: `${-normX * 10}px ${-normY * 10}px 20px rgba(15, 23, 42, 0.05), 0 0 15px rgba(99, 102, 241, ${Math.abs(normX) * 0.08 + 0.03})`,
      transition: "transform 0.1s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.1s ease-out",
      transformStyle: "preserve-3d"
    });

    const shineX = (x / width) * 100;
    const shineY = (y / height) * 100;
    setShineStyle({
      opacity: 1,
      background: `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(99, 102, 241, 0.15) 0%, transparent 55%)`,
      transition: "opacity 0.25s ease-out"
    });
  };

  const handleMouseLeave = () => {
    // Smooth landing back to zero scale & tilt
    setStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
      boxShadow: "none",
      transition: "transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.5s cubic-bezier(0.25, 1, 0.5, 1)"
    });
    setShineStyle(prev => ({
      ...prev,
      opacity: 0,
      transition: "opacity 0.5s cubic-bezier(0.25, 1, 0.5, 1)"
    }));
  };

  const hasPadding = className.split(" ").some(c => c.startsWith("p-") || c.startsWith("px-") || c.startsWith("py-"));
  const paddingClass = hasPadding ? "" : "p-5";

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={style}
      className={`relative rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/25 transition-all duration-300 ease-out overflow-hidden flex flex-col justify-between ${paddingClass} ${className}`}
      {...props}
    >
      {/* Absolute Dynamic Laser Reflection */}
      <div 
        className="absolute inset-0 pointer-events-none z-10" 
        style={shineStyle}
      />
      
      {/* Parallax Content Layer */}
      <div className="relative z-20 h-full flex flex-col justify-between" style={{ transform: "translateZ(12px)" }}>
        {children}
      </div>
    </div>
  );
}
