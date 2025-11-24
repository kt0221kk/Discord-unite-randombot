'use client';

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  return (
    <main className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', textAlign: 'center' }}>
      <h1 className="title">Pokemon Unite Random Bot</h1>
      <p className="subtitle" style={{ maxWidth: '600px', marginBottom: '2rem' }}>
        Discordのボイスチャンネルのメンバーを取得して、<br />
        ランダムにチーム分けとポケモン割り振りを行います。
      </p>
      
      <button className="btn btn-primary" onClick={() => signIn('discord')}>
        Discordでログイン
      </button>
    </main>
  );
}
