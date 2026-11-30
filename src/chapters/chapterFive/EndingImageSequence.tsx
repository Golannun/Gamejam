import { useEffect } from 'react';

type EndingImageSequenceProps = {
  src: string;
  alt: string;
  onComplete: () => void;
};

export default function EndingImageSequence({ src, alt, onComplete }: EndingImageSequenceProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 3000);
    return () => window.clearTimeout(timer);
  }, [onComplete, src]);

  return <img className="cfive-ending-image" src={src} alt={alt} draggable={false}/>;
}
