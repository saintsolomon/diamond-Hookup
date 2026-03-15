import React, { useState, useEffect } from 'react';
import { cn } from '../utils/cn';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  placeholderSrc?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({ 
  src, 
  alt, 
  className, 
  placeholderSrc = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  ...props 
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(placeholderSrc);

  useEffect(() => {
    const img = new Image();
    if (src) {
      img.src = src;
      img.onload = () => {
        setIsLoaded(true);
        setCurrentSrc(src);
      };
    }
  }, [src]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={cn(
        "transition-opacity duration-500",
        isLoaded ? "opacity-100" : "opacity-50 blur-sm",
        className
      )}
      loading="lazy"
      referrerPolicy="no-referrer"
      {...props}
    />
  );
};

interface LazyVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  // Add any specific props if needed
}

export const LazyVideo: React.FC<LazyVideoProps> = ({ 
  src, 
  className, 
  ...props 
}) => {
  return (
    <video
      src={src}
      className={cn("transition-opacity duration-500", className)}
      preload="metadata"
      playsInline
      {...props}
    />
  );
};
