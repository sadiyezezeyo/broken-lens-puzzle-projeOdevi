export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5251/api';

export type CameraAbility = 1 | 2 | 3 | 4 | 5; // 1:BasicFocus, 2:Zoom, 3:Flash, 4:XRay, 5:Anamorphic

export interface CameraPartDto {
  id: number;
  mapId: number;
  name: string;
  description: string;
  targetX: number;
  targetY: number;
  targetZ: number;
}

export interface MapDto {
  id: number;
  orderIndex: number;
  name: string;
  description: string;
  requiredAbility: CameraAbility;
  unlockedAbility: CameraAbility;
  cameraParts: CameraPartDto[];
}

export interface AuthResponse {
  token: string;
  email: string;
  role: string;
  expiresAtUtc: string;
}

export interface PlayerProgressDto {
  mapId: number;
  mapName: string;
  orderIndex: number;
  isCompleted: boolean;
  score: number;
  completionSeconds: number;
  updatedAtUtc: string;
}

export interface CollectibleItemDto {
  id: number;
  mapId: number;
  mapName: string;
  name: string;
  description: string;
  category: string;
  iconKey: string;
  posX: number;
  posY: number;
  posZ: number;
  isFound: boolean;
}

export interface LeaderboardEntryDto {
  userEmail: string;
  completedMaps: number;
  totalScore: number;
  totalSeconds: number;
}

function getHeaders(): HeadersInit {
  const token = localStorage.getItem('cp_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error('Giriş başarısız');
  const data: AuthResponse = await res.json();
  localStorage.setItem('cp_token', data.token);
  localStorage.setItem('cp_role', data.role);
  localStorage.setItem('cp_email', data.email);
  return data;
}

export async function register(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error('Kayıt başarısız');
  const data: AuthResponse = await res.json();
  localStorage.setItem('cp_token', data.token);
  localStorage.setItem('cp_role', data.role);
  localStorage.setItem('cp_email', data.email);
  return data;
}

export async function fetchMaps(): Promise<MapDto[]> {
  const res = await fetch(`${API_BASE}/maps`, { headers: getHeaders() });
  if (!res.ok) throw new Error('Haritalar yüklenemedi');
  return res.json();
}

export async function fetchMyProgress(): Promise<PlayerProgressDto[]> {
  const res = await fetch(`${API_BASE}/progress`, { headers: getHeaders() });
  if (!res.ok) return [];
  return res.json();
}

export async function completeMap(mapId: number, completionSeconds: number, score: number) {
  const res = await fetch(`${API_BASE}/progress/complete`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ mapId, completionSeconds, score }),
  });
  if (!res.ok) throw new Error('İlerleme kaydedilemedi');
  return res.json();
}

export async function logPhoto(mapId: number, nodeName: string, activeAbility: CameraAbility, isPartDetected: boolean) {
  await fetch(`${API_BASE}/progress/photo-log`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ mapId, nodeName, activeAbility, isPartDetected }),
  }).catch(() => {});
}

export async function resetProgress(): Promise<void> {
  const res = await fetch(`${API_BASE}/progress/reset`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('İlerleme sıfırlanamadı');
}

export async function fetchCollectibles(): Promise<CollectibleItemDto[]> {
  const res = await fetch(`${API_BASE}/progress/collectibles`, { headers: getHeaders() });
  if (!res.ok) return [];
  return res.json();
}

export async function collectItem(collectibleId: number): Promise<CollectibleItemDto> {
  const res = await fetch(`${API_BASE}/progress/collectibles/${collectibleId}`, {
    method: 'POST',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error('Koleksiyon kaydedilemedi');
  return res.json();
}

export async function fetchLeaderboard(): Promise<LeaderboardEntryDto[]> {
  const res = await fetch(`${API_BASE}/progress/leaderboard`);
  if (!res.ok) return [];
  return res.json();
}
