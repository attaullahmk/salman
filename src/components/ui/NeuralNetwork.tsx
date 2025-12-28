import { useEffect, useRef } from 'react';

interface NeuralNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  element: HTMLDivElement;
}

const NeuralNetwork = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<NeuralNode[]>([]);
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const initNeuralNetwork = () => {
      const container = containerRef.current;
      if (!container) return;

      // Clear existing nodes
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }

      // Create nodes
      const nodes: NeuralNode[] = [];
      const width = container.offsetWidth;
      const height = container.offsetHeight;
      const nodeCount = Math.min(20, Math.floor((width * height) / 20000));

      for (let i = 0; i < nodeCount; i++) {
        const node = document.createElement('div');
        node.className = 'neural-node';

        const size = Math.random() * 6 + 2;
        const x = Math.random() * width;
        const y = Math.random() * height;

        node.style.width = `${size}px`;
        node.style.height = `${size}px`;
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;

        container.appendChild(node);
        nodes.push({
          element: node,
          x,
          y,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          size,
        });
      }

      nodesRef.current = nodes;
    };

    // Initialize neural network
    initNeuralNetwork();

    // Animation loop
    const animate = () => {
      const container = containerRef.current;
      if (!container) return;

      nodesRef.current.forEach(node => {
        node.x += node.vx;
        node.y += node.vy;

        // Bounce off edges
        if (node.x < 0 || node.x > container.offsetWidth) node.vx *= -1;
        if (node.y < 0 || node.y > container.offsetHeight) node.vy *= -1;

        // Keep within bounds
        node.x = Math.max(0, Math.min(container.offsetWidth, node.x));
        node.y = Math.max(0, Math.min(container.offsetHeight, node.y));

        node.element.style.left = `${node.x}px`;
        node.element.style.top = `${node.y}px`;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    // Handle resize with debouncing
    let resizeTimeout: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
        initNeuralNetwork();
        animate();
      }, 250);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      id="neural-network"
      className="absolute inset-0 overflow-hidden"
      aria-hidden="true"
    />
  );
};

export default NeuralNetwork;