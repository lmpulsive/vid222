
import { MediaClip, TimelineClip, MediaType } from '../types';
import * as THREE from 'three';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

/**
 * Creates a base TimelineClip instance from a MediaClip
 */
export const createTimelineClip = (
  media: MediaClip, 
  trackId: string, 
  startTime: number = 0
): TimelineClip => {
  return {
    ...media,
    instanceId: `inst-${media.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    trackId,
    startTime,
    endTime: startTime + media.duration,
    originalDuration: media.duration,
    // Ensure default transform properties if missing
    x: media.x ?? 50,
    y: media.y ?? 50,
    scale: media.scale ?? 1,
    opacity: media.opacity ?? 1,
    rotation: media.rotation ?? 0,
  };
};

/**
 * Processes raw files into MediaClip objects
 */
export const processFileToMediaClip = (file: File): Promise<MediaClip> => {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const id = `file-${Date.now()}-${file.name}`;

    if (file.type.startsWith('video/')) {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.src = objectUrl;
      video.onloadedmetadata = () => {
        const duration = video.duration;
        video.currentTime = Math.min(1, duration / 2);
        video.onseeked = () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas context error'));
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          resolve({ 
            id, 
            name: file.name, 
            duration, 
            thumbnailUrl: canvas.toDataURL('image/jpeg'), 
            videoUrl: objectUrl, 
            type: 'video' 
          });
        };
      };
      video.onerror = reject;
    } else if (file.type.startsWith('image/')) {
      resolve({ 
        id, 
        name: file.name, 
        duration: 5, 
        thumbnailUrl: objectUrl, 
        videoUrl: objectUrl, 
        type: 'image' 
      });
    } else if (file.type.startsWith('audio/')) {
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      audio.src = objectUrl;
      audio.onloadedmetadata = () => resolve({ 
        id, 
        name: file.name, 
        duration: audio.duration, 
        thumbnailUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=' + file.name, 
        videoUrl: objectUrl, 
        type: 'audio' 
      });
      audio.onerror = reject;
    } else if (file.name.toLowerCase().endsWith('.stl')) {
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(300, 300);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
      scene.add(new THREE.AmbientLight(0xffffff, 0.5));
      const light = new THREE.DirectionalLight(0xffffff, 1);
      light.position.set(1, 1, 1);
      scene.add(light);
      new STLLoader().load(objectUrl, (geo) => {
        geo.computeBoundingSphere();
        const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xcccccc }));
        scene.add(mesh);
        camera.position.z = geo.boundingSphere!.radius * 2.5;
        renderer.render(scene, camera);
        resolve({ 
          id, 
          name: file.name, 
          duration: 5, 
          thumbnailUrl: renderer.domElement.toDataURL(), 
          videoUrl: renderer.domElement.toDataURL(), 
          type: 'stl' 
        });
      }, undefined, reject);
    } else {
      reject(new Error('Unsupported type'));
    }
  });
};
