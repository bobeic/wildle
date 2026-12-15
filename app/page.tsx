"use client";
import dynamic from 'next/dynamic';

const WildleGame = dynamic(() => import('../src/WildleGame'), { ssr: false });

export default function Home() {
  return <WildleGame />;
}
