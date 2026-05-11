import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  LayoutDashboard, Music2, Send, FileText, Receipt, DollarSign,
  Search, Filter, Plus, MoreHorizontal, ArrowUpRight, ArrowDownRight,
  Play, Clock, Tag, Building2, Calendar, ChevronRight, Bell,
  Download, Eye, CircleDot, TrendingUp, Users, Briefcase,
  CheckCircle2, AlertCircle, XCircle, Mail, Globe, Disc3,
  X, Edit2, Trash2, Save, ArrowLeft
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';

// ============================================================================
// DESIGN SYSTEM
// ============================================================================

const colors = {
  bg: '#F4ECDB',         // warm cream paper
  panel: '#FBF5E7',      // lighter cream for cards
  panelLight: '#EDE0C2', // hover/alt - slightly darker than bg
  border: '#DCC9A5',     // tan border
  borderLight: '#C5AE83',
  text: '#2A1D11',       // deep warm chocolate
  textMuted: '#6B5740',
  textDim: '#9A8770',
  accent: '#B6692B',     // warm copper/tobacco
  accentDim: '#864923',
  green: '#5C7A45',
  amber: '#B97F2C',
  red: '#A8472D',
};

const fontHead = `'Cormorant Garamond', 'EB Garamond', Georgia, serif`;
const fontBody = `'Inter', system-ui, sans-serif`;
const fontMono = `'JetBrains Mono', 'IBM Plex Mono', monospace`;

// ============================================================================
// HELPERS
// ============================================================================

const fmtMoney = (n) => `$${(n || 0).toLocaleString()}`;
const fmtMoneyK = (n) => `$${((n || 0) / 1000).toFixed(0)}K`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
const daysBetween = (d1, d2) => Math.round((new Date(d1) - new Date(d2)) / (1000 * 60 * 60 * 24));
const today = () => new Date().toISOString().split('T')[0];
const quarterOf = (d) => {
  const m = new Date(d).getMonth();
  return `Q${Math.floor(m / 3) + 1}`;
};

const nextId = (prefix, existing) => {
  const nums = existing.map(x => {
    const parts = (x.id || '').split('-');
    return parseInt(parts[parts.length - 1], 10) || 0;
  });
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
};

const PITCH_STATUSES = ['Drafting', 'Submitted', 'In Review', 'Shortlisted', 'Won', 'Passed'];
const TRACK_STATUSES = ['Cleared', 'Pending', 'Restricted'];
const ROYALTY_SOURCES = ['BMI (Performance)', 'ASCAP (Performance)', 'SoundExchange (Digital)', 'Mechanical (HFA)', 'Sync Master (Direct)', 'Foreign Societies (CISAC)'];
const PROS = ['BMI', 'ASCAP', 'SESAC', 'PRS', 'GEMA', 'SACEM', 'Other'];

// Outreach pipeline stages (Alya's actual workflow)
const STAGES = [
  { key: 'Researched',     tone: 'default', short: 'New' },
  { key: 'Pitched',        tone: 'pending', short: 'Pitched' },
  { key: 'Bumped',         tone: 'pending', short: 'Bumped' },
  { key: 'Replied (Cold)', tone: 'default', short: 'Cold' },
  { key: 'Replied (Warm)', tone: 'accent',  short: 'Warm' },
  { key: 'On Roster',      tone: 'success', short: 'Roster' },
  { key: 'Brief Received', tone: 'accent',  short: 'Brief' },
  { key: 'Submitted',      tone: 'pending', short: 'Submitted' },
  { key: 'Won',            tone: 'success', short: 'Won' },
  { key: 'Passed',         tone: 'danger',  short: 'Passed' },
];
const STAGE_KEYS = STAGES.map(s => s.key);
const ACTIVE_STAGES = ['Researched', 'Pitched', 'Bumped', 'Replied (Cold)', 'Replied (Warm)', 'On Roster', 'Brief Received', 'Submitted'];

const ACTIVITY_TYPES = {
  researched:    { label: 'Added to CRM',         stage: 'Researched',     bounty: 0 },
  pitched:       { label: 'Initial pitch sent',   stage: 'Pitched',        bounty: 0 },
  bumped:        { label: 'Follow-up sent',       stage: 'Bumped',         bounty: 0 },
  replied_cold:  { label: 'Cold reply',           stage: 'Replied (Cold)', bounty: 0 },
  replied_warm:  { label: 'Warm reply (bounty)',  stage: 'Replied (Warm)', bounty: 50000 },
  reel_sent:     { label: 'Custom reel sent',     stage: null,             bounty: 0 },
  roster:        { label: 'Added to roster',      stage: 'On Roster',      bounty: 0 },
  brief:         { label: 'Brief received',       stage: 'Brief Received', bounty: 0 },
  submitted:     { label: 'Submitted to brief',   stage: 'Submitted',      bounty: 0 },
  won:           { label: 'Won placement',        stage: 'Won',            bounty: 0 },
  passed:        { label: 'Passed',               stage: 'Passed',         bounty: 0 },
  note:          { label: 'Note',                 stage: null,             bounty: 0 },
};

const WEEKLY_TARGET = 50;
const WEEKLY_PITCH = 50;

// ============================================================================
// SEED DATA
// ============================================================================

const SEED = {
  tracks: [
    { id: 'TRK-001', title: 'Apex', artist: 'Kayu House', album: 'Estrada Velha', duration: '4:18', bpm: 78, key: 'D min', genre: 'Brazilian Psych', mood: ['Tense', 'Building', 'Dark', 'Tech', 'Kinetic'], year: 2026, status: 'Cleared', instrumental: true, vocal: false, stems: true, discoUrl: 'https://kayuhouse.disco.ac/track/apex' },
    { id: 'TRK-002', title: 'Collider', artist: 'Kayu House', album: 'Estrada Velha', duration: '3:09', bpm: 124, key: 'F# min', genre: 'Brazilian Psych', mood: ['Energetic', 'Driving', 'Bright', 'Tech', 'Kinetic'], year: 2026, status: 'Cleared', instrumental: true, vocal: true, stems: true, discoUrl: 'https://kayuhouse.disco.ac/track/collider' },
    { id: 'TRK-003', title: 'Garoa', artist: 'Kayu House', album: 'Estrada Velha', duration: '3:42', bpm: 92, key: 'A min', genre: 'Brazilian Psych', mood: ['Pensive', 'Warm', 'Cinematic'], year: 2026, status: 'Pending', instrumental: true, vocal: true, stems: true, discoUrl: '' },
    { id: 'TRK-004', title: 'Folha Seca', artist: 'Kayu House', album: 'Estrada Velha', duration: '5:02', bpm: 68, key: 'G maj', genre: 'Brazilian Psych', mood: ['Melancholic', 'Slow', 'Organic'], year: 2026, status: 'Pending', instrumental: false, vocal: true, stems: true, discoUrl: '' },
    { id: 'TRK-005', title: 'Tropicália Drift', artist: 'Kayu House', album: 'Estrada Velha', duration: '3:55', bpm: 88, key: 'C maj', genre: 'Brazilian Psych', mood: ['Nostalgic', 'Warm', 'Dreamy'], year: 2026, status: 'Pending', instrumental: true, vocal: true, stems: false, discoUrl: '' },
    { id: 'TRK-006', title: 'Asfalto Quente', artist: 'Kayu House', album: 'Estrada Velha', duration: '4:33', bpm: 102, key: 'E min', genre: 'Brazilian Psych', mood: ['Urgent', 'Hot', 'Cinematic'], year: 2026, status: 'Pending', instrumental: true, vocal: false, stems: true, discoUrl: '' },
    { id: 'TRK-007', title: 'Maresia', artist: 'Kayu House', album: 'Costela', duration: '3:21', bpm: 84, key: 'B min', genre: 'Indie Electronic', mood: ['Pensive', 'Atmospheric'], year: 2024, status: 'Cleared', instrumental: false, vocal: true, stems: true, discoUrl: '' },
    { id: 'TRK-008', title: 'Velha Onda', artist: 'Kayu House', album: 'Costela', duration: '4:07', bpm: 96, key: 'F maj', genre: 'Indie Electronic', mood: ['Bright', 'Optimistic', 'Driving'], year: 2024, status: 'Cleared', instrumental: true, vocal: true, stems: true, discoUrl: '' },
  ],
  // CRM targets — Alya's actual outreach workflow
  targets: [
    {
      id: 'TGT-001', agency: 'TBWA Hakuhodo', contactName: 'Hiro Sato', contactTitle: 'Music Director', contactEmail: 'h.sato@tbwahakuhodo.jp', country: 'Japan',
      campaignReference: 'Adidas Japan AW26 launch', priority: 'A', source: 'LinkedIn — campaign credit',
      stage: 'Replied (Warm)', addedDate: '2026-04-16', lastActivity: '2026-04-30',
      owner: 'Alya Desma', value: 60000,
      notes: 'Recently directed Adidas Japan AW26 spot with kinetic editing. Strong fit for Apex.',
      activities: [
        { date: '2026-04-16', type: 'researched', summary: 'Found via Adidas Japan AW26 credits. ECD title confirmed via agency site.' },
        { date: '2026-04-18', type: 'pitched', summary: 'Initial cold email referencing Adidas spot. Apple keynote credential mentioned.' },
        { date: '2026-04-25', type: 'bumped', summary: 'Brief follow-up. Linked to Apex DISCO page.' },
        { date: '2026-04-30', type: 'replied_warm', summary: 'Hiro replied: "Send a private reel. Looking for kinetic + warm hybrid for upcoming Sony brief."' },
      ]
    },
    {
      id: 'TGT-002', agency: 'Wieden+Kennedy Tokyo', contactName: 'Yamamoto Ken', contactTitle: 'ECD', contactEmail: 'ken.yamamoto@wktokyo.com', country: 'Japan',
      campaignReference: 'Nike Asia "Form" 2025', priority: 'A', source: 'Industry publication',
      stage: 'On Roster', addedDate: '2026-03-22', lastActivity: '2026-04-28',
      owner: 'Alya Desma', value: 75000,
      notes: 'Confirmed roster placement after warm reply Apr 12. Watching for Nike or Uniqlo briefs.',
      activities: [
        { date: '2026-03-22', type: 'researched', summary: 'Saw Nike "Form" credits. Cold target.' },
        { date: '2026-03-24', type: 'pitched', summary: 'Cold pitch sent. Referenced Form spot specifically (the slow-mo studio sequence).' },
        { date: '2026-04-02', type: 'bumped', summary: 'Follow-up bump.' },
        { date: '2026-04-12', type: 'replied_warm', summary: 'Ken replied asking for reel.' },
        { date: '2026-04-15', type: 'reel_sent', summary: 'Custom reel built — Apex, Collider, Velha Onda, Maresia. See REL-001.' },
        { date: '2026-04-28', type: 'roster', summary: 'Added to W+K Tokyo composer roster. Will reach out for matching briefs.' },
      ]
    },
    {
      id: 'TGT-003', agency: 'Saatchi & Saatchi Singapore', contactName: 'Mei Lin', contactTitle: 'Music Director', contactEmail: 'mei.lin@saatchi.sg', country: 'Singapore',
      campaignReference: 'Volvo EX90 APAC launch', priority: 'A', source: 'Campaign Brief Asia',
      stage: 'Bumped', addedDate: '2026-04-10', lastActivity: '2026-04-29',
      owner: 'Alya Desma', value: 65000,
      notes: 'Volvo APAC team based out of SG. Music director hire is recent, premium brief volume expected.',
      activities: [
        { date: '2026-04-10', type: 'researched', summary: 'Identified via Volvo EX90 APAC launch coverage.' },
        { date: '2026-04-14', type: 'pitched', summary: 'Cold pitch. Referenced EX90 launch and our cinematic-tech aesthetic.' },
        { date: '2026-04-29', type: 'bumped', summary: 'Bump sent. Mentioned new track Folha Seca.' },
      ]
    },
    {
      id: 'TGT-004', agency: 'Cheil Worldwide', contactName: 'Park Min-jung', contactTitle: 'Music Producer', contactEmail: 'park.mj@cheil.com', country: 'South Korea',
      campaignReference: 'Samsung Galaxy S26 global', priority: 'A', source: 'Referral via Ethan',
      stage: 'Pitched', addedDate: '2026-04-22', lastActivity: '2026-04-23',
      owner: 'Alya Desma', value: 90000,
      notes: 'Warm intro path through Ethan (former mgmt). Samsung global music team is centralized in Seoul.',
      activities: [
        { date: '2026-04-22', type: 'researched', summary: 'Ethan flagged Park as a key relationship. Seoul-based, owns Samsung global music.' },
        { date: '2026-04-23', type: 'pitched', summary: 'Pitch sent with Ethan referral mention. Apple keynote credential included.' },
      ]
    },
    {
      id: 'TGT-005', agency: 'Anomaly Shanghai', contactName: 'Jin Wei', contactTitle: 'Creative Director', contactEmail: 'jin.wei@anomaly.cn', country: 'China',
      campaignReference: 'Tencent gaming launch 2025', priority: 'B', source: 'Agency website',
      stage: 'Replied (Cold)', addedDate: '2026-04-05', lastActivity: '2026-04-20',
      owner: 'Alya Desma', value: 50000,
      notes: 'Polite "noted, will reach out if relevant" reply. Cold for now. Re-engage Q3 with new tracks.',
      activities: [
        { date: '2026-04-05', type: 'researched', summary: 'Tencent campaign credits review. Strong tech work.' },
        { date: '2026-04-08', type: 'pitched', summary: 'Cold pitch.' },
        { date: '2026-04-15', type: 'bumped', summary: 'Bump.' },
        { date: '2026-04-20', type: 'replied_cold', summary: 'Polite acknowledgment. No active need. File for Q3 re-engagement.' },
      ]
    },
    {
      id: 'TGT-006', agency: 'BBDO Bangkok', contactName: 'Somchai Rattanakorn', contactTitle: 'ECD', contactEmail: 's.rattanakorn@bbdo.co.th', country: 'Thailand',
      campaignReference: 'Toyota Hilux SEA campaign', priority: 'B', source: 'LinkedIn',
      stage: 'Bumped', addedDate: '2026-04-18', lastActivity: '2026-04-30',
      owner: 'Alya Desma', value: 40000,
      notes: '',
      activities: [
        { date: '2026-04-18', type: 'researched', summary: 'Toyota Hilux SEA campaign. ECD profile via LinkedIn.' },
        { date: '2026-04-21', type: 'pitched', summary: 'Cold pitch.' },
        { date: '2026-04-30', type: 'bumped', summary: 'Follow-up bump.' },
      ]
    },
    {
      id: 'TGT-007', agency: 'McCann Hong Kong', contactName: 'Daniel Chen', contactTitle: 'ECD', contactEmail: 'd.chen@mccann.com.hk', country: 'Hong Kong',
      campaignReference: 'Cathay Pacific brand refresh', priority: 'B', source: 'Industry award show',
      stage: 'Pitched', addedDate: '2026-04-25', lastActivity: '2026-04-26',
      owner: 'Alya Desma', value: 55000,
      notes: '',
      activities: [
        { date: '2026-04-25', type: 'researched', summary: 'Spikes Asia jury. Cathay Pacific work directionally aligned.' },
        { date: '2026-04-26', type: 'pitched', summary: 'Cold pitch.' },
      ]
    },
    {
      id: 'TGT-008', agency: 'Forsman & Bodenfors Singapore', contactName: 'Astrid Lindqvist', contactTitle: 'ECD', contactEmail: 'astrid.l@forsman.com', country: 'Singapore',
      campaignReference: 'Volvo brand films', priority: 'A', source: 'Recommendation from Mei Lin (TGT-003)',
      stage: 'Brief Received', addedDate: '2026-04-08', lastActivity: '2026-05-02',
      owner: 'Zach Lipkins', value: 85000,
      notes: 'Astrid sent a brief Friday. Cinematic, slow-build, organic. Folha Seca + Sereno strong fits when ready. Decision week of May 19.',
      activities: [
        { date: '2026-04-08', type: 'researched', summary: 'Mei Lin (Saatchi SG) recommended reaching out to Astrid.' },
        { date: '2026-04-11', type: 'pitched', summary: 'Pitch sent referencing Mei Lin.' },
        { date: '2026-04-19', type: 'replied_warm', summary: 'Astrid replied warmly. Asked for reel.' },
        { date: '2026-04-21', type: 'reel_sent', summary: 'Reel built. Cinematic-leaning selection. See REL-002.' },
        { date: '2026-04-25', type: 'roster', summary: 'Added to F&B SG composer pool.' },
        { date: '2026-05-02', type: 'brief', summary: 'Volvo brand film brief received. 60s + 30s + 15s. Decision week of May 19.' },
      ]
    },
    {
      id: 'TGT-009', agency: 'Iris Worldwide Singapore', contactName: 'Tom Walker', contactTitle: 'ECD', contactEmail: 't.walker@iris.sg', country: 'Singapore',
      campaignReference: 'Samsung APAC brand films', priority: 'B', source: 'Agency website',
      stage: 'Researched', addedDate: '2026-05-02', lastActivity: '2026-05-02',
      owner: 'Alya Desma', value: 45000,
      notes: 'Pitch this week.',
      activities: [
        { date: '2026-05-02', type: 'researched', summary: 'Added. Samsung APAC work directionally fits.' },
      ]
    },
    {
      id: 'TGT-010', agency: 'DDB Vietnam', contactName: 'Nguyen Van Thanh', contactTitle: 'Creative Director', contactEmail: 'nv.thanh@ddb.vn', country: 'Vietnam',
      campaignReference: 'Vinfast EV global launch', priority: 'B', source: 'Vinfast launch coverage',
      stage: 'Researched', addedDate: '2026-05-02', lastActivity: '2026-05-02',
      owner: 'Alya Desma', value: 35000,
      notes: '',
      activities: [
        { date: '2026-05-02', type: 'researched', summary: 'Vinfast EV global launch. SEA-region momentum.' },
      ]
    },
    {
      id: 'TGT-011', agency: 'Ogilvy Mumbai', contactName: 'Priya Kapoor', contactTitle: 'Creative Director', contactEmail: 'priya.kapoor@ogilvy.com', country: 'India',
      campaignReference: 'Tata Motors EV', priority: 'C', source: 'Cannes Lions India',
      stage: 'Pitched', addedDate: '2026-04-20', lastActivity: '2026-04-22',
      owner: 'Alya Desma', value: 30000,
      notes: '',
      activities: [
        { date: '2026-04-20', type: 'researched', summary: 'Tata Motors EV campaign. India market expanding.' },
        { date: '2026-04-22', type: 'pitched', summary: 'Cold pitch.' },
      ]
    },
    {
      id: 'TGT-012', agency: 'BBH Singapore', contactName: 'Wei Min Lim', contactTitle: 'Creative Director', contactEmail: 'wm.lim@bbh.com.sg', country: 'Singapore',
      campaignReference: 'Mercedes APAC EQ Series', priority: 'A', source: 'Campaign Brief Asia',
      stage: 'Pitched', addedDate: '2026-04-28', lastActivity: '2026-04-29',
      owner: 'Alya Desma', value: 70000,
      notes: 'Mercedes APAC pipeline. High volume.',
      activities: [
        { date: '2026-04-28', type: 'researched', summary: 'Mercedes EQ Series APAC. Significant pipeline.' },
        { date: '2026-04-29', type: 'pitched', summary: 'Cold pitch. Referenced existing Mercedes deal (DEL-1199) as social proof.' },
      ]
    },
    {
      id: 'TGT-013', agency: 'ENGINE LA', contactName: 'Marcus Wright', contactTitle: 'Music Director', contactEmail: 'mwright@engine.us', country: 'USA (Asia clients)', priority: 'B', source: 'LinkedIn',
      campaignReference: 'Apple Vision Pro Asia rollout',
      stage: 'Replied (Warm)', addedDate: '2026-04-12', lastActivity: '2026-05-01',
      owner: 'Zach Lipkins', value: 80000,
      notes: 'US agency working on Asia rollout. Marcus knew Refs catalog, asked for full reel including new album material.',
      activities: [
        { date: '2026-04-12', type: 'researched', summary: 'Apple Vision Pro Asia campaign credits. Marcus listed as music director.' },
        { date: '2026-04-14', type: 'pitched', summary: 'Cold pitch. Apple keynote referenced.' },
        { date: '2026-04-22', type: 'replied_warm', summary: 'Marcus replied: knew Refs catalog from sup network. Asked for new material.' },
        { date: '2026-05-01', type: 'reel_sent', summary: 'Reel built — Apex, Collider plus new Sao Paulo album reference. See REL-003.' },
      ]
    },
    {
      id: 'TGT-014', agency: 'Mother London', contactName: 'Sophie Carter', contactTitle: 'Music Director', contactEmail: 's.carter@motherlondon.com', country: 'UK', priority: 'A', source: 'Mother London website',
      campaignReference: 'Jaguar Reimagined campaign',
      stage: 'On Roster', addedDate: '2026-02-08', lastActivity: '2026-04-18',
      owner: 'Zach Lipkins', value: 100000,
      notes: 'Long-game relationship. Jaguar global pipeline through Mother. Sophie is a high-judgment music director.',
      activities: [
        { date: '2026-02-08', type: 'researched', summary: 'Jaguar Reimagined credits.' },
        { date: '2026-02-12', type: 'pitched', summary: 'Cold pitch.' },
        { date: '2026-02-28', type: 'replied_warm', summary: 'Asked for reel.' },
        { date: '2026-03-04', type: 'reel_sent', summary: 'Reel sent. See REL-004.' },
        { date: '2026-04-18', type: 'roster', summary: 'Added to Mother composer roster. Will reach out for matching briefs.' },
      ]
    },
    {
      id: 'TGT-015', agency: 'Dentsu Tokyo', contactName: 'Asuka Kobayashi', contactTitle: 'Music Producer', contactEmail: 'a.kobayashi@dentsu.co.jp', country: 'Japan', priority: 'C', source: 'Dentsu site',
      campaignReference: 'Toyota global brand work',
      stage: 'Passed', addedDate: '2026-03-15', lastActivity: '2026-04-08',
      owner: 'Alya Desma', value: 50000,
      notes: 'Polite pass. Roster fully booked through Q4. Re-engage Jan 2027.',
      activities: [
        { date: '2026-03-15', type: 'researched', summary: 'Toyota global pipeline. Long shot but worth pitching.' },
        { date: '2026-03-18', type: 'pitched', summary: 'Cold pitch.' },
        { date: '2026-03-29', type: 'bumped', summary: 'Bump.' },
        { date: '2026-04-08', type: 'passed', summary: 'Polite decline. Roster booked through Q4. Re-engage Jan 2027.' },
      ]
    },
  ],
  // Custom DISCO reels sent to targets
  reels: [
    { id: 'REL-001', targetId: 'TGT-002', discoUrl: 'https://kayuhouse.disco.ac/playlist/wk-tokyo-001', tracks: ['TRK-001', 'TRK-002', 'TRK-008', 'TRK-007'], sentDate: '2026-04-15', notes: 'Built for Wieden Tokyo. Kinetic + warm hybrid as requested. 4 tracks, ~15 min.' },
    { id: 'REL-002', targetId: 'TGT-008', discoUrl: 'https://kayuhouse.disco.ac/playlist/fb-sg-001', tracks: ['TRK-001', 'TRK-007', 'TRK-008'], sentDate: '2026-04-21', notes: 'Forsman SG. Cinematic-leaning selection. Note: Folha Seca and Sereno not yet on DISCO.' },
    { id: 'REL-003', targetId: 'TGT-013', discoUrl: 'https://kayuhouse.disco.ac/playlist/engine-la-001', tracks: ['TRK-001', 'TRK-002', 'TRK-007', 'TRK-008'], sentDate: '2026-05-01', notes: 'ENGINE LA. Full reel including Refs back-catalog plus Apex/Collider.' },
    { id: 'REL-004', targetId: 'TGT-014', discoUrl: 'https://kayuhouse.disco.ac/playlist/mother-001', tracks: ['TRK-001', 'TRK-002', 'TRK-008'], sentDate: '2026-03-04', notes: 'Mother London. 3-track tight reel for Jaguar context.' },
  ],
  deals: [
    { id: 'DEL-1188', trackId: 'TRK-001', client: 'Apple', usage: 'iPhone 16 Pro Keynote', territory: 'Worldwide', term: 'Perpetual', media: 'TV/Online/Cinema', fee: 180000, signedDate: '2024-09-08', cueSubmitted: true, paid: true, royaltyType: 'Master + Sync', notes: 'Tier-A placement. Direct via Apple legal. Net 30.' },
    { id: 'DEL-1189', trackId: 'TRK-008', client: 'HBO', usage: 'Untitled prestige drama (S2E04)', territory: 'Worldwide', term: '5 years', media: 'TV/Streaming', fee: 32000, signedDate: '2024-11-15', cueSubmitted: true, paid: true, royaltyType: 'Master + Sync', notes: 'Sup: Alexandra Patsavas. Cue filed BMI Q4 2024.' },
    { id: 'DEL-1190', trackId: 'TRK-008', client: "Maker's Mark", usage: 'Holiday Campaign 60s', territory: 'US, Canada, UK', term: '2 years', media: 'TV/Online', fee: 45000, signedDate: '2025-03-22', cueSubmitted: true, paid: true, royaltyType: 'Master + Sync', notes: 'Renewal option pending Q3 2026.' },
    { id: 'DEL-1191', trackId: 'TRK-007', client: 'Lululemon', usage: '"Stillness" Yoga campaign', territory: 'Worldwide', term: '1 year', media: 'Online/Social', fee: 52000, signedDate: '2025-06-14', cueSubmitted: true, paid: true, royaltyType: 'Master + Sync', notes: 'Repeat client interest signaled for 2026.' },
    { id: 'DEL-1192', trackId: 'TRK-001', client: 'Apple', usage: 'Books Campaign Q4', territory: 'Worldwide', term: '1 year', media: 'Online/Social', fee: 65000, signedDate: '2025-10-04', cueSubmitted: true, paid: true, royaltyType: 'Master + Sync', notes: 'Repeat Apple. Direct via in-house creative.' },
    { id: 'DEL-1193', trackId: 'TRK-002', client: 'The CW', usage: 'Riverdale (S7E11)', territory: 'US/Canada', term: '5 years', media: 'TV/Streaming', fee: 18000, signedDate: '2025-12-19', cueSubmitted: true, paid: true, royaltyType: 'Master + Sync', notes: 'Filed via Patsavas team. See cue sheet CUE-2026-014.' },
    { id: 'DEL-1194', trackId: 'TRK-002', client: 'A24', usage: '"Late Sun" theatrical trailer', territory: 'Worldwide', term: 'Perpetual', media: 'Theatrical/Online', fee: 35000, signedDate: '2026-01-22', cueSubmitted: true, paid: true, royaltyType: 'Master + Sync', notes: 'Trailer + 30s/15s social cutdowns. Net 60.' },
    { id: 'DEL-1195', trackId: 'TRK-001', client: 'Mercedes-Benz', usage: 'EQ Series APAC launch', territory: 'Asia-Pacific', term: '2 years', media: 'TV/Online', fee: 58000, signedDate: '2026-04-12', cueSubmitted: false, paid: false, royaltyType: 'Master + Sync', notes: 'Recent close via BBH Singapore (TGT-012). Net 30.' },
  ],
  cueSheets: [
    {
      id: 'CUE-2024-031',
      title: 'Untitled HBO prestige drama: S2E04',
      production: 'HBO Max Originals',
      musicSupervisor: 'Alexandra Patsavas',
      runTime: '54:12',
      pro: 'BMI',
      airDate: '2024-12-08',
      status: 'Filed',
      submittedDate: '2024-12-22',
      entries: [
        { cue: 'M-14', title: 'Velha Onda', composer: 'Z. Lipkins / Kayu House Pub.', use: 'Background Vocal', timeIn: '34:08', timeOut: '36:42', duration: '2:34', share: '100%' },
      ]
    },
    {
      id: 'CUE-2026-014',
      title: 'Riverdale: Season 7, Episode 11',
      production: 'CBS Studios',
      musicSupervisor: 'Alexandra Patsavas',
      runTime: '42:18',
      pro: 'BMI',
      airDate: '2025-12-19',
      status: 'Filed',
      submittedDate: '2026-01-08',
      entries: [
        { cue: 'M-08', title: 'Collider', composer: 'Z. Lipkins / Kayu House Pub.', use: 'Background Vocal', timeIn: '23:14', timeOut: '24:48', duration: '1:34', share: '100%' },
      ]
    },
    {
      id: 'CUE-2026-021',
      title: '"Late Sun" Theatrical Trailer',
      production: 'A24 / Mercer Street',
      musicSupervisor: 'Mark Williamson',
      runTime: '2:30',
      pro: 'BMI',
      airDate: '2026-02-08',
      status: 'Filed',
      submittedDate: '2026-02-14',
      entries: [
        { cue: 'M-01', title: 'Collider', composer: 'Z. Lipkins / Kayu House Pub.', use: 'Featured', timeIn: '0:18', timeOut: '2:24', duration: '2:06', share: '100%' },
      ]
    },
  ],
  royalties: [
    { id: 'ROY-001', source: 'BMI (Performance)', period: 'Q3 2024', amount: 2840, receivedDate: '2024-10-15', notes: '' },
    { id: 'ROY-002', source: 'BMI (Performance)', period: 'Q4 2024', amount: 3420, receivedDate: '2025-01-15', notes: 'iPhone keynote begins reflecting in PRO data.' },
    { id: 'ROY-003', source: 'SoundExchange (Digital)', period: 'Q4 2024', amount: 1180, receivedDate: '2025-01-30', notes: '' },
    { id: 'ROY-004', source: 'BMI (Performance)', period: 'Q1 2025', amount: 4180, receivedDate: '2025-04-15', notes: '' },
    { id: 'ROY-005', source: 'SoundExchange (Digital)', period: 'Q1 2025', amount: 1420, receivedDate: '2025-04-30', notes: '' },
    { id: 'ROY-006', source: 'Foreign Societies (CISAC)', period: 'Q1 2025', amount: 1580, receivedDate: '2025-05-08', notes: '' },
    { id: 'ROY-007', source: 'BMI (Performance)', period: 'Q2 2025', amount: 5120, receivedDate: '2025-07-15', notes: '' },
    { id: 'ROY-008', source: 'SoundExchange (Digital)', period: 'Q2 2025', amount: 1680, receivedDate: '2025-07-30', notes: '' },
    { id: 'ROY-009', source: 'BMI (Performance)', period: 'Q3 2025', amount: 6890, receivedDate: '2025-10-15', notes: '' },
    { id: 'ROY-010', source: 'SoundExchange (Digital)', period: 'Q3 2025', amount: 2100, receivedDate: '2025-10-30', notes: '' },
    { id: 'ROY-011', source: 'Foreign Societies (CISAC)', period: 'Q3 2025', amount: 2120, receivedDate: '2025-11-08', notes: '' },
    { id: 'ROY-012', source: 'Sync Master (Direct)', period: 'Q3 2025', amount: 6800, receivedDate: '2025-10-22', notes: 'Lululemon back-end for extended use.' },
    { id: 'ROY-013', source: 'BMI (Performance)', period: 'Q4 2025', amount: 8240, receivedDate: '2026-01-15', notes: '' },
    { id: 'ROY-014', source: 'SoundExchange (Digital)', period: 'Q4 2025', amount: 2840, receivedDate: '2026-01-30', notes: '' },
    { id: 'ROY-015', source: 'Foreign Societies (CISAC)', period: 'Q4 2025', amount: 2890, receivedDate: '2026-02-08', notes: '' },
    { id: 'ROY-016', source: 'BMI (Performance)', period: 'Q1 2026', amount: 7180, receivedDate: '2026-04-15', notes: '' },
    { id: 'ROY-017', source: 'SoundExchange (Digital)', period: 'Q1 2026', amount: 2640, receivedDate: '2026-04-30', notes: '' },
  ]
};

// ============================================================================
// PRIMITIVES
// ============================================================================

const Pill = ({ children, tone = 'default', onClick, style = {} }) => {
  const tones = {
    default: { bg: '#EDE0C5', fg: colors.textMuted, br: colors.border },
    success: { bg: '#DDE7CB', fg: '#3F5A30', br: '#C2D2AC' },
    pending: { bg: '#F0DDB6', fg: '#7A5318', br: '#DDC58E' },
    danger:  { bg: '#EFD3C5', fg: '#7A2F1A', br: '#DDB7A1' },
    accent:  { bg: '#EAD4B5', fg: '#824718', br: '#D4B68C' },
  };
  const t = tones[tone] || tones.default;
  return (
    <span onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '3px 9px', borderRadius: 3,
      background: t.bg, color: t.fg, border: `1px solid ${t.br}`,
      fontSize: 11, fontFamily: fontMono, letterSpacing: '0.04em', textTransform: 'uppercase',
      cursor: onClick ? 'pointer' : 'default',
      ...style,
    }}>
      {children}
    </span>
  );
};

const Btn = ({ children, primary, ghost, danger, icon: Icon, onClick, type = 'button', disabled }) => {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '8px 14px', borderRadius: 3,
    fontSize: 13, fontFamily: fontBody, fontWeight: 500,
    cursor: disabled ? 'not-allowed' : 'pointer', transition: 'all 0.15s',
    border: '1px solid', letterSpacing: '0.01em',
    opacity: disabled ? 0.5 : 1,
  };
  let styles;
  if (primary) styles = { ...base, background: colors.accent, color: colors.bg, borderColor: colors.accent };
  else if (ghost) styles = { ...base, background: 'transparent', color: colors.textMuted, borderColor: 'transparent' };
  else if (danger) styles = { ...base, background: 'transparent', color: colors.red, borderColor: '#3D2820' };
  else styles = { ...base, background: colors.panel, color: colors.text, borderColor: colors.border };

  return (
    <button type={type} disabled={disabled} style={styles} onClick={onClick}
      onMouseEnter={e => { if (!primary && !ghost && !danger && !disabled) e.currentTarget.style.borderColor = colors.borderLight; }}
      onMouseLeave={e => { if (!primary && !ghost && !danger && !disabled) e.currentTarget.style.borderColor = colors.border; }}>
      {Icon && <Icon size={14} strokeWidth={1.5} />}
      {children}
    </button>
  );
};

const SectionHead = ({ kicker, title, action }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, paddingBottom: 18, borderBottom: `1px solid ${colors.border}` }}>
    <div>
      {kicker && (
        <div style={{ fontFamily: fontMono, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: colors.accentDim, marginBottom: 6 }}>
          {kicker}
        </div>
      )}
      <h1 style={{ fontFamily: fontHead, fontSize: 34, fontWeight: 400, color: colors.text, margin: 0, letterSpacing: '-0.01em' }}>
        {title}
      </h1>
    </div>
    {action}
  </div>
);

const Card = ({ children, padded = true, style = {} }) => (
  <div style={{
    background: colors.panel,
    border: `1px solid ${colors.border}`,
    borderRadius: 4,
    padding: padded ? 24 : 0,
    ...style
  }}>
    {children}
  </div>
);

const Field = ({ label, hint, children, full }) => (
  <div style={{ gridColumn: full ? '1 / -1' : 'auto' }}>
    <div style={{
      fontFamily: fontMono, fontSize: 9.5, color: colors.textDim,
      letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 6,
    }}>{label}</div>
    {children}
    {hint && <div style={{ fontFamily: fontBody, fontSize: 11, color: colors.textDim, marginTop: 4 }}>{hint}</div>}
  </div>
);

const inputStyle = {
  width: '100%', boxSizing: 'border-box',
  padding: '9px 12px', borderRadius: 3,
  background: colors.bg, border: `1px solid ${colors.border}`,
  color: colors.text, fontFamily: fontBody, fontSize: 13,
  outline: 'none',
  transition: 'border 0.15s',
};

const Input = ({ value, onChange, placeholder, type = 'text', mono }) => (
  <input
    type={type}
    value={value || ''}
    placeholder={placeholder}
    onChange={e => onChange(e.target.value)}
    style={{ ...inputStyle, fontFamily: mono ? fontMono : fontBody }}
    onFocus={e => e.target.style.borderColor = colors.accentDim}
    onBlur={e => e.target.style.borderColor = colors.border}
  />
);

const NumberInput = ({ value, onChange, placeholder }) => (
  <input
    type="number"
    value={value ?? ''}
    placeholder={placeholder}
    onChange={e => onChange(e.target.value === '' ? null : Number(e.target.value))}
    style={{ ...inputStyle, fontFamily: fontMono }}
    onFocus={e => e.target.style.borderColor = colors.accentDim}
    onBlur={e => e.target.style.borderColor = colors.border}
  />
);

const Select = ({ value, onChange, options }) => (
  <select
    value={value || ''}
    onChange={e => onChange(e.target.value)}
    style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}
    onFocus={e => e.target.style.borderColor = colors.accentDim}
    onBlur={e => e.target.style.borderColor = colors.border}
  >
    {options.map(o => {
      const val = typeof o === 'string' ? o : o.value;
      const lab = typeof o === 'string' ? o : o.label;
      return <option key={val} value={val} style={{ background: colors.bg, color: colors.text }}>{lab}</option>;
    })}
  </select>
);

const Textarea = ({ value, onChange, placeholder, rows = 3 }) => (
  <textarea
    value={value || ''}
    placeholder={placeholder}
    rows={rows}
    onChange={e => onChange(e.target.value)}
    style={{ ...inputStyle, resize: 'vertical', fontFamily: fontBody }}
    onFocus={e => e.target.style.borderColor = colors.accentDim}
    onBlur={e => e.target.style.borderColor = colors.border}
  />
);

const Checkbox = ({ checked, onChange, label }) => (
  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none' }}>
    <span style={{
      width: 16, height: 16, borderRadius: 2,
      background: checked ? colors.accent : colors.bg,
      border: `1px solid ${checked ? colors.accent : colors.border}`,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all 0.15s',
    }}>
      {checked && <CheckCircle2 size={11} color={colors.bg} strokeWidth={2.5} />}
    </span>
    <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ display: 'none' }} />
    <span style={{ fontFamily: fontBody, fontSize: 13, color: colors.text }}>{label}</span>
  </label>
);

// ============================================================================
// MODAL
// ============================================================================

const Modal = ({ open, onClose, title, kicker, children, footer, wide }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '60px 20px 40px', overflowY: 'auto',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: wide ? 760 : 560,
          background: colors.panel,
          border: `1px solid ${colors.borderLight}`,
          borderRadius: 4,
          boxShadow: '0 24px 60px rgba(42, 29, 17, 0.22)',
        }}
      >
        <header style={{
          padding: '20px 24px',
          borderBottom: `1px solid ${colors.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            {kicker && (
              <div style={{ fontFamily: fontMono, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: colors.accentDim, marginBottom: 4 }}>
                {kicker}
              </div>
            )}
            <div style={{ fontFamily: fontHead, fontSize: 22, color: colors.text, fontWeight: 400 }}>{title}</div>
          </div>
          <button onClick={onClose} style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: colors.textMuted, padding: 6, display: 'flex',
          }}>
            <X size={18} strokeWidth={1.5} />
          </button>
        </header>
        <div style={{ padding: 24 }}>{children}</div>
        {footer && (
          <footer style={{
            padding: '16px 24px',
            borderTop: `1px solid ${colors.border}`,
            display: 'flex', justifyContent: 'flex-end', gap: 8,
          }}>{footer}</footer>
        )}
      </div>
    </div>
  );
};

const ConfirmDialog = ({ open, title, message, onConfirm, onCancel }) => (
  <Modal
    open={open}
    onClose={onCancel}
    title={title || 'Are you sure?'}
    kicker="Confirm"
    footer={
      <>
        <Btn ghost onClick={onCancel}>Cancel</Btn>
        <Btn danger icon={Trash2} onClick={onConfirm}>Delete</Btn>
      </>
    }
  >
    <div style={{ fontFamily: fontBody, fontSize: 14, color: colors.textMuted, lineHeight: 1.6 }}>
      {message || 'This action cannot be undone.'}
    </div>
  </Modal>
);

// ============================================================================
// SIDEBAR
// ============================================================================

const Sidebar = ({ active, setActive, onHome, session, onLogout }) => {
  const nav = [
    { key: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { key: 'outreach', label: 'Outreach', icon: Send },
    { key: 'reels', label: 'Reels', icon: Disc3 },
    { key: 'catalog', label: 'Catalog', icon: Music2 },
    { key: 'deals', label: 'Deals', icon: Briefcase },
    { key: 'cues', label: 'Cue Sheets', icon: FileText },
    { key: 'royalties', label: 'Royalties', icon: Receipt },
  ];

  const initial = (session?.name || 'U').trim().charAt(0).toUpperCase();
  const roleLabel = session?.role === 'admin' ? 'Founder'
                  : session?.role === 'sync' ? 'Head of Sync'
                  : '';

  return (
    <aside style={{
      width: 220,
      flexShrink: 0,
      background: colors.bg,
      borderRight: `1px solid ${colors.border}`,
      padding: '28px 18px',
      display: 'flex', flexDirection: 'column',
      position: 'sticky', top: 0, height: '100vh',
      zIndex: 10,
    }}>
      <button
        onClick={onHome}
        title="Back to home"
        style={{
          marginBottom: 36, paddingLeft: 8,
          background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer',
        }}
      >
        <div style={{ fontFamily: fontHead, fontSize: 26, fontWeight: 400, color: colors.text, letterSpacing: '0.02em', lineHeight: 1 }}>
          Cue
        </div>
        <div style={{ fontFamily: fontMono, fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', color: colors.textDim, marginTop: 5 }}>
          Kayu House Music
        </div>
      </button>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {nav.map(item => {
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setActive(item.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 11,
                padding: '9px 11px', borderRadius: 3,
                background: isActive ? colors.panelLight : 'transparent',
                border: 'none',
                color: isActive ? colors.text : colors.textMuted,
                fontFamily: fontBody, fontSize: 13, fontWeight: 400,
                cursor: 'pointer', textAlign: 'left', width: '100%',
                transition: 'all 0.15s',
                letterSpacing: '0.005em',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = colors.text; }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = colors.textMuted; }}
            >
              <item.icon size={15} strokeWidth={1.5} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: 18, marginTop: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', marginBottom: 6 }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: `linear-gradient(135deg, ${colors.accent}, ${colors.accentDim})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: colors.bg, fontFamily: fontHead, fontSize: 14, fontWeight: 500,
          }}>
            {initial}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: fontBody, fontSize: 12, color: colors.text, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{session?.name || 'User'}</div>
            <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.05em' }}>{roleLabel}</div>
          </div>
        </div>
        {onLogout && (
          <button
            onClick={onLogout}
            style={{
              width: '100%', textAlign: 'left',
              padding: '7px 11px', borderRadius: 3,
              background: 'transparent', border: 'none',
              color: colors.textMuted, fontFamily: fontBody, fontSize: 11.5,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
            }}
            onMouseEnter={e => e.currentTarget.style.color = colors.text}
            onMouseLeave={e => e.currentTarget.style.color = colors.textMuted}
          >
            <ArrowLeft size={12} strokeWidth={1.5} />
            Sign out
          </button>
        )}
      </div>
    </aside>
  );
};

// ============================================================================
// FORMS
// ============================================================================

const TrackForm = ({ initial, onSave, onCancel }) => {
  const [d, setD] = useState(initial || {
    title: '', artist: 'Dessauer', album: '', duration: '', bpm: null, key: '',
    genre: '', mood: [], year: new Date().getFullYear(), status: 'Cleared',
    instrumental: true, vocal: false, stems: false, discoUrl: '',
  });
  const u = (k, v) => setD(prev => ({ ...prev, [k]: v }));
  const moodStr = (d.mood || []).join(', ');

  const submit = () => {
    if (!d.title.trim()) return;
    const final = { ...d, mood: moodStr.split(',').map(s => s.trim()).filter(Boolean) };
    onSave(final);
  };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        <Field label="Title"><Input value={d.title} onChange={v => u('title', v)} placeholder="Track title" /></Field>
        <Field label="Status"><Select value={d.status} onChange={v => u('status', v)} options={TRACK_STATUSES} /></Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <Field label="Artist"><Input value={d.artist} onChange={v => u('artist', v)} /></Field>
        <Field label="Album"><Input value={d.album} onChange={v => u('album', v)} /></Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
        <Field label="Duration"><Input value={d.duration} onChange={v => u('duration', v)} placeholder="3:42" mono /></Field>
        <Field label="BPM"><NumberInput value={d.bpm} onChange={v => u('bpm', v)} /></Field>
        <Field label="Key"><Input value={d.key} onChange={v => u('key', v)} placeholder="A min" mono /></Field>
        <Field label="Year"><NumberInput value={d.year} onChange={v => u('year', v)} /></Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <Field label="Genre"><Input value={d.genre} onChange={v => u('genre', v)} /></Field>
        <Field label="Mood (comma separated)"><Input value={moodStr} onChange={v => u('mood', v.split(',').map(s => s.trim()))} placeholder="Pensive, Warm, Cinematic" /></Field>
      </div>
      <Field label="DISCO URL (optional)" full>
        <Input value={d.discoUrl} onChange={v => u('discoUrl', v)} placeholder="https://kayuhouse.disco.ac/track/..." mono />
      </Field>
      <div style={{ display: 'flex', gap: 20, marginTop: 18, paddingTop: 18, borderTop: `1px solid ${colors.border}` }}>
        <Checkbox checked={d.instrumental} onChange={v => u('instrumental', v)} label="Instrumental version" />
        <Checkbox checked={d.vocal} onChange={v => u('vocal', v)} label="Vocal version" />
        <Checkbox checked={d.stems} onChange={v => u('stems', v)} label="Stems available" />
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
        <Btn ghost onClick={onCancel}>Cancel</Btn>
        <Btn primary icon={Save} onClick={submit}>{initial?.id ? 'Save Changes' : 'Add Track'}</Btn>
      </div>
    </>
  );
};

const TargetForm = ({ initial, onSave, onCancel }) => {
  const [d, setD] = useState(initial || {
    agency: '', contactName: '', contactTitle: '', contactEmail: '', country: '',
    campaignReference: '', priority: 'B', source: '',
    stage: 'Researched', value: null, owner: 'Alya Desma', notes: '',
    addedDate: today(), lastActivity: today(), activities: [],
  });
  const u = (k, v) => setD(prev => ({ ...prev, [k]: v }));

  const submit = () => {
    if (!d.agency.trim()) return;
    // Auto-create the "researched" activity if this is a brand new target
    if (!initial?.id && (!d.activities || d.activities.length === 0)) {
      d.activities = [{ date: today(), type: 'researched', summary: 'Added to CRM.' }];
      d.lastActivity = today();
    }
    onSave(d);
  };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <Field label="Agency"><Input value={d.agency} onChange={v => u('agency', v)} placeholder='e.g. TBWA Hakuhodo' /></Field>
        <Field label="Country"><Input value={d.country} onChange={v => u('country', v)} placeholder="Japan, Singapore, USA..." /></Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <Field label="Contact Name"><Input value={d.contactName} onChange={v => u('contactName', v)} /></Field>
        <Field label="Title"><Input value={d.contactTitle} onChange={v => u('contactTitle', v)} placeholder="ECD, Music Director, Creative Director" /></Field>
      </div>
      <Field label="Email" full>
        <div style={{ marginTop: 16 }}>
          <Input value={d.contactEmail} onChange={v => u('contactEmail', v)} placeholder="name@agency.com" mono />
        </div>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginTop: 16 }}>
        <Field label="Campaign Reference" hint="What recent work made you find them?">
          <Input value={d.campaignReference} onChange={v => u('campaignReference', v)} placeholder='e.g. Sony XR launch 2025' />
        </Field>
        <Field label="Priority"><Select value={d.priority} onChange={v => u('priority', v)} options={['A', 'B', 'C']} /></Field>
      </div>
      <Field label="Source / How found" full>
        <div style={{ marginTop: 16 }}>
          <Input value={d.source} onChange={v => u('source', v)} placeholder="LinkedIn, referral, agency website, Campaign Brief Asia..." />
        </div>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 16 }}>
        <Field label="Stage"><Select value={d.stage} onChange={v => u('stage', v)} options={STAGE_KEYS} /></Field>
        <Field label="Owner"><Input value={d.owner} onChange={v => u('owner', v)} /></Field>
        <Field label="Est. Value (USD)"><NumberInput value={d.value} onChange={v => u('value', v)} placeholder="50000" /></Field>
      </div>
      <div style={{ marginTop: 16 }}>
        <Field label="Notes" full><Textarea value={d.notes} onChange={v => u('notes', v)} placeholder="Why this target? What's the angle?" /></Field>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
        <Btn ghost onClick={onCancel}>Cancel</Btn>
        <Btn primary icon={Save} onClick={submit}>{initial?.id ? 'Save Changes' : 'Add Target'}</Btn>
      </div>
    </>
  );
};

const ActivityForm = ({ target, onSave, onCancel }) => {
  const [d, setD] = useState({
    date: today(),
    type: 'pitched',
    summary: '',
  });
  const u = (k, v) => setD(prev => ({ ...prev, [k]: v }));

  const submit = () => {
    if (!d.summary.trim()) return;
    onSave(d);
  };

  const typeOptions = Object.entries(ACTIVITY_TYPES).map(([k, v]) => ({
    value: k,
    label: v.bounty > 0 ? `${v.label} (+${v.bounty.toLocaleString()} IDR)` : v.label,
  }));

  return (
    <>
      <div style={{
        marginBottom: 16, padding: '12px 14px',
        background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3,
      }}>
        <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Target</div>
        <div style={{ fontFamily: fontHead, fontSize: 17, color: colors.text }}>{target?.agency}</div>
        <div style={{ fontFamily: fontBody, fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
          {target?.contactName} · {target?.contactTitle} · {target?.country}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <Field label="Activity Type"><Select value={d.type} onChange={v => u('type', v)} options={typeOptions} /></Field>
        <Field label="Date"><Input type="date" value={d.date} onChange={v => u('date', v)} mono /></Field>
      </div>
      <div style={{ marginTop: 16 }}>
        <Field label="Summary / Notes" full hint="Be specific. This is the audit trail.">
          <Textarea value={d.summary} onChange={v => u('summary', v)} placeholder='e.g. Cold pitch sent referencing Sony XR campaign. Mentioned Apple keynote credential.' rows={4} />
        </Field>
      </div>
      {ACTIVITY_TYPES[d.type]?.bounty > 0 && (
        <div style={{
          marginTop: 14, padding: '10px 14px',
          background: '#DDE7CB', border: '1px solid #C2D2AC', borderRadius: 3,
          fontFamily: fontBody, fontSize: 12.5, color: '#3F5A30',
        }}>
          Action bounty earned: <strong>{ACTIVITY_TYPES[d.type].bounty.toLocaleString()} IDR</strong>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
        <Btn ghost onClick={onCancel}>Cancel</Btn>
        <Btn primary icon={Save} onClick={submit}>Log Activity</Btn>
      </div>
    </>
  );
};

const ReelForm = ({ initial, target, allTargets, allTracks, onSave, onCancel }) => {
  const [d, setD] = useState(initial || {
    targetId: target?.id || (allTargets[0]?.id || ''),
    discoUrl: '',
    tracks: [],
    sentDate: today(),
    notes: '',
  });
  const u = (k, v) => setD(prev => ({ ...prev, [k]: v }));
  const toggleTrack = (id) => {
    setD(prev => ({
      ...prev,
      tracks: prev.tracks.includes(id) ? prev.tracks.filter(x => x !== id) : [...prev.tracks, id]
    }));
  };

  const submit = () => {
    if (!d.targetId || d.tracks.length === 0) return;
    onSave(d);
  };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <Field label="Target Agency">
          <Select value={d.targetId} onChange={v => u('targetId', v)}
            options={allTargets.map(t => ({ value: t.id, label: `${t.agency}${t.contactName ? ` (${t.contactName})` : ''}` }))} />
        </Field>
        <Field label="Sent Date"><Input type="date" value={d.sentDate} onChange={v => u('sentDate', v)} mono /></Field>
      </div>
      <div style={{ marginTop: 16 }}>
        <Field label="DISCO Playlist URL" full hint="The custom share link you built in DISCO">
          <Input value={d.discoUrl} onChange={v => u('discoUrl', v)} placeholder="https://kayuhouse.disco.ac/playlist/..." mono />
        </Field>
      </div>
      <div style={{ marginTop: 18 }}>
        <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10 }}>
          Tracks Included ({d.tracks.length})
        </div>
        <div style={{
          maxHeight: 200, overflowY: 'auto',
          background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3,
          padding: 8,
        }}>
          {allTracks.map(t => (
            <div key={t.id} style={{
              display: 'flex', alignItems: 'center',
              padding: '6px 8px', borderRadius: 2,
              background: d.tracks.includes(t.id) ? colors.panelLight : 'transparent',
              cursor: 'pointer',
            }} onClick={() => toggleTrack(t.id)}>
              <Checkbox checked={d.tracks.includes(t.id)} onChange={() => toggleTrack(t.id)} label={
                <span><span style={{ fontFamily: fontHead, fontSize: 14 }}>{t.title}</span> <span style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, marginLeft: 6 }}>{t.id} · {t.status}</span></span>
              } />
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <Field label="Notes" full><Textarea value={d.notes} onChange={v => u('notes', v)} placeholder="Why this selection? What was their brief?" rows={2} /></Field>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
        <Btn ghost onClick={onCancel}>Cancel</Btn>
        <Btn primary icon={Save} onClick={submit}>{initial?.id ? 'Save Reel' : 'Log Reel'}</Btn>
      </div>
    </>
  );
};

const DealForm = ({ initial, allTracks, onSave, onCancel }) => {
  const [d, setD] = useState(initial || {
    trackId: allTracks[0]?.id || '', client: '', usage: '', territory: 'Worldwide',
    term: '1 year', media: '', fee: null, signedDate: today(),
    cueSubmitted: false, paid: false, royaltyType: 'Master + Sync', notes: '',
  });
  const u = (k, v) => setD(prev => ({ ...prev, [k]: v }));

  const submit = () => {
    if (!d.client.trim() || !d.trackId) return;
    onSave(d);
  };

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Field label="Track">
          <Select value={d.trackId} onChange={v => u('trackId', v)}
            options={allTracks.map(t => ({ value: t.id, label: `${t.title} (${t.id})` }))} />
        </Field>
        <Field label="Client"><Input value={d.client} onChange={v => u('client', v)} placeholder="Apple, HBO, Netflix..." /></Field>
      </div>
      <Field label="Usage Description" full>
        <div style={{ marginTop: 16 }}>
          <Input value={d.usage} onChange={v => u('usage', v)} placeholder="iPhone Keynote 2024, Riverdale (S7E11)..." />
        </div>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 16 }}>
        <Field label="Territory"><Input value={d.territory} onChange={v => u('territory', v)} /></Field>
        <Field label="Term"><Input value={d.term} onChange={v => u('term', v)} placeholder="1 year, 5 years, Perpetual" /></Field>
        <Field label="Media"><Input value={d.media} onChange={v => u('media', v)} placeholder="TV/Online/Cinema" /></Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 16 }}>
        <Field label="Fee (USD)"><NumberInput value={d.fee} onChange={v => u('fee', v)} placeholder="50000" /></Field>
        <Field label="Signed Date"><Input type="date" value={d.signedDate} onChange={v => u('signedDate', v)} mono /></Field>
        <Field label="Royalty Type"><Input value={d.royaltyType} onChange={v => u('royaltyType', v)} /></Field>
      </div>
      <div style={{ display: 'flex', gap: 24, marginTop: 18, paddingTop: 18, borderTop: `1px solid ${colors.border}` }}>
        <Checkbox checked={d.cueSubmitted} onChange={v => u('cueSubmitted', v)} label="Cue sheet submitted" />
        <Checkbox checked={d.paid} onChange={v => u('paid', v)} label="Paid" />
      </div>
      <div style={{ marginTop: 16 }}>
        <Field label="Notes" full><Textarea value={d.notes} onChange={v => u('notes', v)} /></Field>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
        <Btn ghost onClick={onCancel}>Cancel</Btn>
        <Btn primary icon={Save} onClick={submit}>{initial?.id ? 'Save Changes' : 'Add Deal'}</Btn>
      </div>
    </>
  );
};

const RoyaltyForm = ({ initial, onSave, onCancel }) => {
  const [d, setD] = useState(initial || {
    source: ROYALTY_SOURCES[0], period: '', amount: null,
    receivedDate: today(), notes: '',
  });
  const u = (k, v) => setD(prev => ({ ...prev, [k]: v }));

  const submit = () => {
    if (!d.source || d.amount == null) return;
    onSave(d);
  };

  return (
    <>
      <Field label="Source" full>
        <Select value={d.source} onChange={v => u('source', v)} options={ROYALTY_SOURCES} />
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 16 }}>
        <Field label="Period"><Input value={d.period} onChange={v => u('period', v)} placeholder="Q1 2026" mono /></Field>
        <Field label="Amount (USD)"><NumberInput value={d.amount} onChange={v => u('amount', v)} /></Field>
        <Field label="Received"><Input type="date" value={d.receivedDate} onChange={v => u('receivedDate', v)} mono /></Field>
      </div>
      <div style={{ marginTop: 16 }}>
        <Field label="Notes" full><Textarea value={d.notes} onChange={v => u('notes', v)} rows={2} /></Field>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
        <Btn ghost onClick={onCancel}>Cancel</Btn>
        <Btn primary icon={Save} onClick={submit}>{initial?.id ? 'Save Changes' : 'Add Receipt'}</Btn>
      </div>
    </>
  );
};

const CueSheetForm = ({ initial, onSave, onCancel }) => {
  const [d, setD] = useState(initial || {
    title: '', production: '', musicSupervisor: '', runTime: '',
    pro: 'BMI', airDate: today(), status: 'Draft', submittedDate: '',
    entries: [],
  });
  const u = (k, v) => setD(prev => ({ ...prev, [k]: v }));

  const addEntry = () => {
    setD(prev => ({
      ...prev,
      entries: [...prev.entries, { cue: `M-${String(prev.entries.length + 1).padStart(2, '0')}`, title: '', composer: '', use: 'Background Vocal', timeIn: '', timeOut: '', duration: '', share: '100%' }]
    }));
  };
  const updEntry = (i, k, v) => setD(prev => ({ ...prev, entries: prev.entries.map((e, idx) => idx === i ? { ...e, [k]: v } : e) }));
  const delEntry = (i) => setD(prev => ({ ...prev, entries: prev.entries.filter((_, idx) => idx !== i) }));

  const submit = () => {
    if (!d.title.trim()) return;
    onSave(d);
  };

  return (
    <>
      <Field label="Title" full><Input value={d.title} onChange={v => u('title', v)} placeholder="Show Name: Season X, Episode Y" /></Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <Field label="Production"><Input value={d.production} onChange={v => u('production', v)} /></Field>
        <Field label="Music Supervisor"><Input value={d.musicSupervisor} onChange={v => u('musicSupervisor', v)} /></Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginTop: 16 }}>
        <Field label="Run Time"><Input value={d.runTime} onChange={v => u('runTime', v)} placeholder="42:18" mono /></Field>
        <Field label="PRO"><Select value={d.pro} onChange={v => u('pro', v)} options={PROS} /></Field>
        <Field label="Air Date"><Input type="date" value={d.airDate} onChange={v => u('airDate', v)} mono /></Field>
        <Field label="Status"><Select value={d.status} onChange={v => u('status', v)} options={['Draft', 'Filed', 'Confirmed']} /></Field>
      </div>

      <div style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            Music Cues ({d.entries.length})
          </div>
          <Btn icon={Plus} onClick={addEntry}>Add Cue</Btn>
        </div>

        {d.entries.length === 0 ? (
          <div style={{ padding: 20, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13, background: colors.bg, border: `1px dashed ${colors.border}`, borderRadius: 3 }}>
            No cues yet. Add one to get started.
          </div>
        ) : (
          <div style={{ background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3, overflow: 'hidden' }}>
            {d.entries.map((e, i) => (
              <div key={i} style={{
                padding: 12,
                borderBottom: i < d.entries.length - 1 ? `1px solid ${colors.border}` : 'none',
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '70px 1.5fr 1.5fr 1fr 90px 90px 80px 80px 30px', gap: 6, alignItems: 'center' }}>
                  <Input value={e.cue} onChange={v => updEntry(i, 'cue', v)} mono />
                  <Input value={e.title} onChange={v => updEntry(i, 'title', v)} placeholder="Track title" />
                  <Input value={e.composer} onChange={v => updEntry(i, 'composer', v)} placeholder="Composer / pub" />
                  <Input value={e.use} onChange={v => updEntry(i, 'use', v)} placeholder="Use type" />
                  <Input value={e.timeIn} onChange={v => updEntry(i, 'timeIn', v)} placeholder="In" mono />
                  <Input value={e.timeOut} onChange={v => updEntry(i, 'timeOut', v)} placeholder="Out" mono />
                  <Input value={e.duration} onChange={v => updEntry(i, 'duration', v)} placeholder="Dur" mono />
                  <Input value={e.share} onChange={v => updEntry(i, 'share', v)} placeholder="100%" mono />
                  <button onClick={() => delEntry(i)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textDim, padding: 4, display: 'flex' }}>
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
        <Btn ghost onClick={onCancel}>Cancel</Btn>
        <Btn primary icon={Save} onClick={submit}>{initial?.id ? 'Save Changes' : 'Add Cue Sheet'}</Btn>
      </div>
    </>
  );
};

// ============================================================================
// DASHBOARD
// ============================================================================

const Dashboard = ({ data, setActive }) => {
  // Compute "this week" as last 7 calendar days
  const weekStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const weekActivities = useMemo(() => {
    const all = [];
    (data.targets || []).forEach(t => {
      (t.activities || []).forEach(a => {
        if (new Date(a.date) >= weekStart) all.push({ ...a, target: t });
      });
    });
    return all;
  }, [data.targets, weekStart]);

  const quota = useMemo(() => {
    const targetsAdded = weekActivities.filter(a => a.type === 'researched').length;
    const pitchesSent = weekActivities.filter(a => a.type === 'pitched').length;
    const bumps = weekActivities.filter(a => a.type === 'bumped').length;
    const repliesWarm = weekActivities.filter(a => a.type === 'replied_warm').length;
    const repliesCold = weekActivities.filter(a => a.type === 'replied_cold').length;
    const reels = weekActivities.filter(a => a.type === 'reel_sent').length;
    const bountyIDR = repliesWarm * 50000;
    return { targetsAdded, pitchesSent, bumps, repliesWarm, repliesCold, reels, bountyIDR };
  }, [weekActivities]);

  const opsStats = useMemo(() => {
    const activeTargets = (data.targets || []).filter(t => ACTIVE_STAGES.includes(t.stage));
    const ytdRevenue = data.deals.reduce((s, d) => s + (d.fee || 0), 0);
    const cleared = data.tracks.filter(t => t.status === 'Cleared').length;
    const outstanding = data.deals.filter(d => !d.paid).reduce((s, d) => s + (d.fee || 0), 0);
    return [
      { label: 'Active Targets', value: String(activeTargets.length), sub: `across ${new Set(activeTargets.map(t => t.country)).size} countries` },
      { label: 'Deals Closed', value: fmtMoneyK(ytdRevenue), sub: `${data.deals.length} deals total` },
      { label: 'Catalog (DISCO)', value: String(cleared), sub: `${data.tracks.length - cleared} pending` },
      { label: 'Outstanding A/R', value: fmtMoneyK(outstanding), sub: `${data.deals.filter(d => !d.paid).length} deals open` },
    ];
  }, [data]);

  const revenueData = useMemo(() => {
    const by = {};
    data.deals.forEach(d => {
      if (!d.signedDate) return;
      const k = d.signedDate.slice(0, 7);
      by[k] = (by[k] || 0) + (d.fee || 0);
    });
    const keys = Object.keys(by).sort();
    return keys.slice(-9).map(k => ({
      month: new Date(k + '-01').toLocaleDateString('en-US', { month: 'short' }),
      revenue: by[k],
    }));
  }, [data.deals]);

  const pipeline = useMemo(() => {
    const list = (data.targets || []).filter(t => ACTIVE_STAGES.includes(t.stage));
    const byStage = {};
    list.forEach(t => {
      if (!byStage[t.stage]) byStage[t.stage] = { stage: t.stage, count: 0, value: 0 };
      byStage[t.stage].count += 1;
      byStage[t.stage].value += t.value || 0;
    });
    const total = list.reduce((s, t) => s + (t.value || 0), 0);
    return ACTIVE_STAGES
      .map(s => byStage[s])
      .filter(Boolean)
      .map(s => ({ ...s, pct: total ? Math.round((s.value / total) * 100) : 0 }));
  }, [data.targets]);

  const topTracks = useMemo(() => {
    const counts = {};
    data.deals.forEach(d => { counts[d.trackId] = (counts[d.trackId] || 0) + 1; });
    return data.tracks
      .map(t => ({ ...t, placements: counts[t.id] || 0 }))
      .filter(t => t.placements > 0)
      .sort((a, b) => b.placements - a.placements)
      .slice(0, 5);
  }, [data.tracks, data.deals]);

  const activity = useMemo(() => {
    const items = [];
    // Recent target activities
    (data.targets || []).forEach(t => {
      (t.activities || []).forEach(a => {
        const meta = ACTIVITY_TYPES[a.type] || { label: a.type };
        items.push({
          icon: a.type === 'replied_warm' ? TrendingUp
              : a.type === 'roster' || a.type === 'won' ? CheckCircle2
              : a.type === 'reel_sent' ? Disc3
              : a.type === 'pitched' ? Send
              : Mail,
          color: a.type === 'replied_warm' || a.type === 'roster' || a.type === 'won' ? colors.green
               : a.type === 'reel_sent' || a.type === 'brief' ? colors.accent
               : colors.textMuted,
          text: `${meta.label}: ${t.agency}`,
          sub: `${t.contactName || ''} · ${t.country || ''}`,
          time: a.date,
        });
      });
    });
    // Recent deals
    [...data.deals].sort((a, b) => (b.signedDate || '').localeCompare(a.signedDate || '')).slice(0, 2).forEach(d => {
      const track = data.tracks.find(t => t.id === d.trackId);
      items.push({
        icon: d.paid ? CheckCircle2 : DollarSign,
        color: d.paid ? colors.green : colors.amber,
        text: `${d.client} deal ${d.paid ? 'paid' : 'signed'}`,
        sub: `${track?.title || d.trackId} · ${fmtMoneyK(d.fee)}`,
        time: d.signedDate,
      });
    });
    return items.sort((a, b) => (b.time || '').localeCompare(a.time || '')).slice(0, 7);
  }, [data.deals, data.targets, data.tracks]);

  const pipelineTotal = pipeline.reduce((s, p) => s + p.value, 0);

  return (
    <>
      <SectionHead
        kicker="Overview"
        title="Today"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn icon={Bell}>Alerts</Btn>
            <Btn primary icon={Plus} onClick={() => setActive('outreach')}>New Target</Btn>
          </div>
        }
      />

      {/* THIS WEEK QUOTA — Alya's primary surface */}
      <Card style={{ marginBottom: 24, padding: 0 }}>
        <div style={{
          padding: '20px 24px 16px',
          borderBottom: `1px solid ${colors.border}`,
          display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
        }}>
          <div>
            <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.accentDim, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 4 }}>
              Alya · This week
            </div>
            <div style={{ fontFamily: fontHead, fontSize: 22, color: colors.text }}>
              Outreach quota
            </div>
          </div>
          <div style={{ display: 'flex', gap: 28, alignItems: 'baseline' }}>
            <div>
              <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 2 }}>Bounty Earned</div>
              <div style={{ fontFamily: fontHead, fontSize: 22, color: colors.green, lineHeight: 1 }}>
                {quota.bountyIDR.toLocaleString()} <span style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted, fontWeight: 400 }}>IDR</span>
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 0 }}>
          {[
            { label: 'Targets Added', value: quota.targetsAdded, max: WEEKLY_TARGET, color: colors.accent },
            { label: 'Pitches Sent', value: quota.pitchesSent, max: WEEKLY_PITCH, color: colors.accent },
            { label: 'Follow-ups', value: quota.bumps, color: colors.amber, hint: 'this week' },
            { label: 'Replies (Warm)', value: quota.repliesWarm, color: colors.green, hint: `${quota.repliesCold} cold` },
            { label: 'Reels Sent', value: quota.reels, color: colors.accent, hint: 'custom DISCO links' },
          ].map((s, i, arr) => {
            const pct = s.max ? Math.min(100, Math.round((s.value / s.max) * 100)) : null;
            return (
              <div key={s.label} style={{
                padding: '18px 22px',
                borderRight: i < arr.length - 1 ? `1px solid ${colors.border}` : 'none',
              }}>
                <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
                  {s.label}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: pct !== null ? 8 : 4 }}>
                  <span style={{ fontFamily: fontHead, fontSize: 28, color: colors.text, lineHeight: 1 }}>{s.value}</span>
                  {s.max && <span style={{ fontFamily: fontMono, fontSize: 12, color: colors.textDim }}>/ {s.max}</span>}
                </div>
                {pct !== null && (
                  <div style={{ height: 3, background: colors.border, borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: s.color, transition: 'width 0.3s' }} />
                  </div>
                )}
                {s.hint && (
                  <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, marginTop: pct !== null ? 6 : 0 }}>
                    {s.hint}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* OPS STATS — secondary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        {opsStats.map((s, i) => (
          <Card key={i}>
            <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 14 }}>
              {s.label}
            </div>
            <div style={{ fontFamily: fontHead, fontSize: 36, fontWeight: 400, color: colors.text, lineHeight: 1, marginBottom: 8 }}>
              {s.value}
            </div>
            <div style={{ fontFamily: fontBody, fontSize: 11.5, color: colors.textMuted }}>{s.sub}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, marginBottom: 32 }}>
        <Card>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>
            Revenue Trend
          </div>
          {revenueData.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13 }}>
              No deal data yet. Add a deal to see revenue.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.accent} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={colors.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke={colors.border} vertical={false} />
                <XAxis dataKey="month" stroke={colors.textDim} fontSize={11} fontFamily={fontMono} tickLine={false} axisLine={false} />
                <YAxis stroke={colors.textDim} fontSize={11} fontFamily={fontMono} tickLine={false} axisLine={false} tickFormatter={v => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ background: colors.panelLight, border: `1px solid ${colors.borderLight}`, borderRadius: 3, fontFamily: fontMono, fontSize: 11, color: colors.text }}
                  formatter={v => fmtMoney(v)}
                />
                <Area type="monotone" dataKey="revenue" stroke={colors.accent} strokeWidth={1.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>
            Recent Activity
          </div>
          {activity.length === 0 ? (
            <div style={{ color: colors.textDim, fontFamily: fontBody, fontSize: 13, padding: 12 }}>No recent activity.</div>
          ) : activity.map((a, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: i < activity.length - 1 ? `1px solid ${colors.border}` : 'none' }}>
              <div style={{ marginTop: 1 }}>
                <a.icon size={14} color={a.color} strokeWidth={1.5} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: fontBody, fontSize: 12.5, color: colors.text, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.text}</div>
                <div style={{ fontFamily: fontBody, fontSize: 11, color: colors.textMuted }}>{a.sub}</div>
              </div>
              <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, whiteSpace: 'nowrap' }}>{a.time ? new Date(a.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</div>
            </div>
          ))}
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        <Card>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>
            Outreach Pipeline
          </div>
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontFamily: fontHead, fontSize: 38, color: colors.text, lineHeight: 1 }}>{fmtMoney(pipelineTotal)}</div>
            <div style={{ fontFamily: fontBody, fontSize: 12, color: colors.textMuted, marginTop: 4 }}>across {pipeline.reduce((s, p) => s + p.count, 0)} active targets</div>
          </div>
          {pipeline.length === 0 ? (
            <div style={{ color: colors.textDim, fontFamily: fontBody, fontSize: 13 }}>No active outreach.</div>
          ) : pipeline.map((s, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontFamily: fontBody, fontSize: 12, color: colors.text }}>{s.stage}</span>
                <span style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted }}>{fmtMoneyK(s.value)} · {s.count}</span>
              </div>
              <div style={{ height: 3, background: colors.border, borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${s.pct}%`, background: colors.accent }} />
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>
            Top Catalog Performers
          </div>
          {topTracks.length === 0 ? (
            <div style={{ color: colors.textDim, fontFamily: fontBody, fontSize: 13, padding: 12 }}>No placements yet.</div>
          ) : topTracks.map((t, i) => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 0', borderBottom: i < topTracks.length - 1 ? `1px solid ${colors.border}` : 'none' }}>
              <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textDim, width: 18 }}>{String(i + 1).padStart(2, '0')}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: fontHead, fontSize: 17, color: colors.text, fontWeight: 400 }}>{t.title}</div>
                <div style={{ fontFamily: fontBody, fontSize: 11, color: colors.textMuted }}>{t.artist} · {t.album}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: fontMono, fontSize: 12, color: colors.text }}>{t.placements}</div>
                <div style={{ fontFamily: fontMono, fontSize: 9, color: colors.textDim, letterSpacing: '0.1em', textTransform: 'uppercase' }}>placements</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
};

// ============================================================================
// CATALOG
// ============================================================================

const Catalog = ({ data, setData }) => {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const placementsByTrack = useMemo(() => {
    const c = {};
    data.deals.forEach(d => { c[d.trackId] = (c[d.trackId] || 0) + 1; });
    return c;
  }, [data.deals]);

  const filtered = data.tracks.filter(t =>
    !search ||
    t.title?.toLowerCase().includes(search.toLowerCase()) ||
    t.album?.toLowerCase().includes(search.toLowerCase()) ||
    t.id?.toLowerCase().includes(search.toLowerCase())
  );

  const onSave = (track) => {
    if (track.id) {
      setData({ ...data, tracks: data.tracks.map(t => t.id === track.id ? track : t) });
    } else {
      const newTrack = { ...track, id: nextId('TRK', data.tracks) };
      setData({ ...data, tracks: [...data.tracks, newTrack] });
    }
    setShowForm(false);
    setEditing(null);
  };

  const onDelete = (id) => {
    setData({ ...data, tracks: data.tracks.filter(t => t.id !== id) });
    setConfirm(null);
  };

  return (
    <>
      <SectionHead
        kicker="Catalog"
        title="Tracks"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn icon={Download}>Export</Btn>
            <Btn primary icon={Plus} onClick={() => { setEditing(null); setShowForm(true); }}>Add Track</Btn>
          </div>
        }
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px', background: colors.panel, border: `1px solid ${colors.border}`, borderRadius: 3,
        }}>
          <Search size={14} color={colors.textDim} strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search by title, album, or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: colors.text, fontFamily: fontBody, fontSize: 13,
            }}
          />
          <span style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, padding: '2px 6px', border: `1px solid ${colors.border}`, borderRadius: 2 }}>
            {filtered.length} of {data.tracks.length}
          </span>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
      <Card padded={false} style={{ minWidth: 920 }}>
        <div style={{
          display: 'grid', gridTemplateColumns: '40px 2fr 1.2fr 70px 70px 1fr 100px 90px 80px',
          padding: '14px 24px', borderBottom: `1px solid ${colors.border}`,
          fontFamily: fontMono, fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: colors.textDim,
        }}>
          <div></div>
          <div>Title</div>
          <div>Album</div>
          <div>BPM</div>
          <div>Key</div>
          <div>Mood</div>
          <div>Status</div>
          <div style={{ textAlign: 'right' }}>Plcmnts</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13 }}>
            {data.tracks.length === 0 ? 'No tracks yet. Add one to get started.' : 'No tracks match your search.'}
          </div>
        ) : filtered.map((t, i) => (
          <div
            key={t.id}
            style={{
              display: 'grid', gridTemplateColumns: '40px 2fr 1.2fr 70px 70px 1fr 100px 90px 80px',
              padding: '16px 24px', borderBottom: i < filtered.length - 1 ? `1px solid ${colors.border}` : 'none',
              alignItems: 'center', transition: 'background 0.1s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = colors.panelLight}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{
              width: 30, height: 30, borderRadius: 2,
              background: colors.panelLight, border: `1px solid ${colors.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Play size={11} color={colors.accent} strokeWidth={1.5} fill={colors.accent} />
            </div>
            <div>
              <div style={{ fontFamily: fontHead, fontSize: 17, color: colors.text }}>{t.title}</div>
              <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, marginTop: 2 }}>{t.id} · {t.duration || '—'}</div>
            </div>
            <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.textMuted }}>{t.album || '—'}</div>
            <div style={{ fontFamily: fontMono, fontSize: 12, color: colors.text }}>{t.bpm || '—'}</div>
            <div style={{ fontFamily: fontMono, fontSize: 12, color: colors.text }}>{t.key || '—'}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(t.mood || []).slice(0, 2).map(m => (
                <span key={m} style={{ fontSize: 10, fontFamily: fontMono, color: colors.textMuted, padding: '2px 6px', background: colors.bg, borderRadius: 2 }}>{m}</span>
              ))}
            </div>
            <div>
              <Pill tone={t.status === 'Cleared' ? 'success' : t.status === 'Pending' ? 'pending' : 'danger'}>{t.status}</Pill>
            </div>
            <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 13, color: colors.text }}>{placementsByTrack[t.id] || 0}</div>
            <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
              <button onClick={() => { setEditing(t); setShowForm(true); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                <Edit2 size={13} />
              </button>
              <button onClick={() => setConfirm(t)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </Card>
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditing(null); }} kicker={editing ? 'Edit Track' : 'New Track'} title={editing ? editing.title : 'Add a track'} wide>
        <TrackForm initial={editing} onSave={onSave} onCancel={() => { setShowForm(false); setEditing(null); }} />
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        title={`Delete "${confirm?.title}"?`}
        message="This track will be removed from the catalog. Pitches and deals referencing it will keep the ID but won't be able to resolve it."
        onConfirm={() => onDelete(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
};

// ============================================================================
// PITCHES
// ============================================================================

const Outreach = ({ data, setData }) => {
  const [editing, setEditing] = useState(null);
  const [showTargetForm, setShowTargetForm] = useState(false);
  const [showReelForm, setShowReelForm] = useState(false);
  const [activityFor, setActivityFor] = useState(null);
  const [detailFor, setDetailFor] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [filter, setFilter] = useState('active');
  const [search, setSearch] = useState('');

  // Filter and sort
  const filtered = useMemo(() => {
    let list = data.targets || [];
    if (filter === 'active') list = list.filter(t => ACTIVE_STAGES.includes(t.stage));
    else if (filter !== 'all') list = list.filter(t => t.stage === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.agency.toLowerCase().includes(q) ||
        (t.contactName || '').toLowerCase().includes(q) ||
        (t.country || '').toLowerCase().includes(q) ||
        (t.campaignReference || '').toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => (b.lastActivity || '').localeCompare(a.lastActivity || ''));
  }, [data.targets, filter, search]);

  // Quota for header strip
  const weekStart = useMemo(() => {
    const d = new Date(); d.setDate(d.getDate() - 7); d.setHours(0, 0, 0, 0); return d;
  }, []);
  const weekActs = useMemo(() => {
    const all = [];
    (data.targets || []).forEach(t => (t.activities || []).forEach(a => {
      if (new Date(a.date) >= weekStart) all.push(a);
    }));
    return all;
  }, [data.targets, weekStart]);
  const wQ = {
    targetsAdded: weekActs.filter(a => a.type === 'researched').length,
    pitchesSent: weekActs.filter(a => a.type === 'pitched').length,
    bumps: weekActs.filter(a => a.type === 'bumped').length,
    repliesWarm: weekActs.filter(a => a.type === 'replied_warm').length,
    bountyIDR: weekActs.filter(a => a.type === 'replied_warm').length * 50000,
  };

  const onSaveTarget = (t) => {
    if (t.id) {
      setData({ ...data, targets: data.targets.map(x => x.id === t.id ? t : x) });
    } else {
      const newT = { ...t, id: nextId('TGT', data.targets) };
      setData({ ...data, targets: [...data.targets, newT] });
    }
    setShowTargetForm(false);
    setEditing(null);
  };

  const onLogActivity = (activity) => {
    if (!activityFor) return;
    const updated = {
      ...activityFor,
      lastActivity: activity.date,
      activities: [...(activityFor.activities || []), activity],
    };
    // Auto-advance stage if activity type maps to one
    const maybeStage = ACTIVITY_TYPES[activity.type]?.stage;
    if (maybeStage) updated.stage = maybeStage;

    setData({ ...data, targets: data.targets.map(x => x.id === activityFor.id ? updated : x) });
    setActivityFor(null);
    setDetailFor(updated);
  };

  const onSaveReel = (r) => {
    const newR = { ...r, id: nextId('REL', data.reels || []) };
    const newReels = [...(data.reels || []), newR];

    // Also log activity on the target
    const tgt = data.targets.find(x => x.id === r.targetId);
    let newTargets = data.targets;
    if (tgt) {
      const act = {
        date: r.sentDate,
        type: 'reel_sent',
        summary: `Custom reel sent. ${r.tracks.length} track${r.tracks.length === 1 ? '' : 's'}. ${r.notes || ''}`.trim(),
      };
      const updated = {
        ...tgt,
        lastActivity: r.sentDate,
        activities: [...(tgt.activities || []), act],
      };
      newTargets = data.targets.map(x => x.id === tgt.id ? updated : x);
    }
    setData({ ...data, targets: newTargets, reels: newReels });
    setShowReelForm(false);
  };

  const onDelete = (id) => {
    setData({ ...data, targets: data.targets.filter(t => t.id !== id) });
    setConfirm(null);
    setDetailFor(null);
  };

  const stageInfo = (key) => STAGES.find(s => s.key === key) || { tone: 'default', short: key };

  return (
    <>
      <SectionHead
        kicker="CRM"
        title="Outreach"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn icon={Disc3} onClick={() => setShowReelForm(true)}>Log Reel</Btn>
            <Btn primary icon={Plus} onClick={() => { setEditing(null); setShowTargetForm(true); }}>New Target</Btn>
          </div>
        }
      />

      {/* Quota strip */}
      <Card style={{ marginBottom: 20, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.accentDim, letterSpacing: '0.2em', textTransform: 'uppercase' }}>This Week</div>
        {[
          { label: 'Targets', val: `${wQ.targetsAdded}/${WEEKLY_TARGET}` },
          { label: 'Pitches', val: `${wQ.pitchesSent}/${WEEKLY_PITCH}` },
          { label: 'Bumps', val: wQ.bumps },
          { label: 'Warm Replies', val: wQ.repliesWarm, accent: true },
          { label: 'Bounty', val: `${wQ.bountyIDR.toLocaleString()} IDR`, success: true },
        ].map(x => (
          <div key={x.label} style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{x.label}</span>
            <span style={{
              fontFamily: fontHead, fontSize: 18,
              color: x.success ? colors.green : x.accent ? colors.accent : colors.text,
            }}>{x.val}</span>
          </div>
        ))}
      </Card>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 320 }}>
          <Search size={13} color={colors.textDim} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search agency, contact, country..."
            style={{
              width: '100%', padding: '9px 12px 9px 32px',
              background: colors.panel, border: `1px solid ${colors.border}`, borderRadius: 3,
              fontFamily: fontBody, fontSize: 12.5, color: colors.text, outline: 'none',
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Pill tone={filter === 'active' ? 'accent' : 'default'} onClick={() => setFilter('active')}>
          Active ({(data.targets || []).filter(t => ACTIVE_STAGES.includes(t.stage)).length})
        </Pill>
        <Pill tone={filter === 'all' ? 'accent' : 'default'} onClick={() => setFilter('all')}>
          All ({(data.targets || []).length})
        </Pill>
        {STAGES.map(s => {
          const count = (data.targets || []).filter(t => t.stage === s.key).length;
          if (count === 0) return null;
          return <Pill key={s.key} tone={filter === s.key ? 'accent' : 'default'} onClick={() => setFilter(s.key)}>{s.short} ({count})</Pill>;
        })}
      </div>

      {/* Target list — table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 920, borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: colors.bg, borderBottom: `1px solid ${colors.border}` }}>
                {['Agency', 'Contact', 'Country', 'Campaign Ref', 'Stage', 'Value', 'Last Activity', 'Pri'].map(h => (
                  <th key={h} style={{
                    textAlign: 'left', padding: '12px 14px',
                    fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 400,
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13 }}>
                  No targets match.
                </td></tr>
              ) : filtered.map(t => {
                const si = stageInfo(t.stage);
                return (
                  <tr key={t.id}
                    onClick={() => setDetailFor(t)}
                    style={{ borderBottom: `1px solid ${colors.border}`, cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = colors.bg}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '13px 14px', fontFamily: fontHead, fontSize: 15, color: colors.text }}>
                      {t.agency}
                      <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, marginTop: 2 }}>{t.id}</div>
                    </td>
                    <td style={{ padding: '13px 14px', fontFamily: fontBody, fontSize: 12.5, color: colors.text }}>
                      {t.contactName || '—'}
                      {t.contactTitle && <div style={{ fontFamily: fontBody, fontSize: 10.5, color: colors.textMuted, marginTop: 2 }}>{t.contactTitle}</div>}
                    </td>
                    <td style={{ padding: '13px 14px', fontFamily: fontBody, fontSize: 12, color: colors.textMuted }}>{t.country || '—'}</td>
                    <td style={{ padding: '13px 14px', fontFamily: fontBody, fontSize: 11.5, color: colors.textMuted, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.campaignReference || '—'}
                    </td>
                    <td style={{ padding: '13px 14px' }}>
                      <Pill tone={si.tone}>{si.short}</Pill>
                    </td>
                    <td style={{ padding: '13px 14px', fontFamily: fontMono, fontSize: 12, color: colors.text }}>
                      {t.value ? fmtMoneyK(t.value) : '—'}
                    </td>
                    <td style={{ padding: '13px 14px', fontFamily: fontMono, fontSize: 11, color: colors.textMuted, whiteSpace: 'nowrap' }}>
                      {t.lastActivity ? new Date(t.lastActivity).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
                    </td>
                    <td style={{ padding: '13px 14px', fontFamily: fontMono, fontSize: 11, color: t.priority === 'A' ? colors.accent : t.priority === 'C' ? colors.textDim : colors.textMuted }}>
                      {t.priority || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Target detail modal */}
      <Modal open={!!detailFor} onClose={() => setDetailFor(null)}
        kicker={detailFor?.id || ''}
        title={detailFor?.agency || ''}
        wide
      >
        {detailFor && (() => {
          const si = stageInfo(detailFor.stage);
          const reelsForTarget = (data.reels || []).filter(r => r.targetId === detailFor.id);
          return (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 22 }}>
                <div>
                  <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 6 }}>Contact</div>
                  <div style={{ fontFamily: fontHead, fontSize: 17, color: colors.text }}>{detailFor.contactName || '—'}</div>
                  <div style={{ fontFamily: fontBody, fontSize: 12, color: colors.textMuted, marginTop: 2 }}>{detailFor.contactTitle}</div>
                  {detailFor.contactEmail && (
                    <div style={{ fontFamily: fontMono, fontSize: 11.5, color: colors.accent, marginTop: 6 }}>{detailFor.contactEmail}</div>
                  )}
                </div>
                <div>
                  <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 6 }}>Stage</div>
                  <Pill tone={si.tone}>{detailFor.stage}</Pill>
                  <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                    <div>
                      <div style={{ fontFamily: fontMono, fontSize: 9, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Value</div>
                      <div style={{ fontFamily: fontHead, fontSize: 18, color: colors.text }}>{detailFor.value ? fmtMoneyK(detailFor.value) : '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontFamily: fontMono, fontSize: 9, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Country</div>
                      <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.text }}>{detailFor.country || '—'}</div>
                    </div>
                    <div>
                      <div style={{ fontFamily: fontMono, fontSize: 9, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Priority</div>
                      <div style={{ fontFamily: fontMono, fontSize: 14, color: detailFor.priority === 'A' ? colors.accent : colors.text }}>{detailFor.priority || '—'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {detailFor.campaignReference && (
                <div style={{ marginBottom: 18, padding: '11px 14px', background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3 }}>
                  <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>Campaign Reference</div>
                  <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.text }}>{detailFor.campaignReference}</div>
                  {detailFor.source && <div style={{ fontFamily: fontBody, fontSize: 11.5, color: colors.textMuted, marginTop: 4 }}>Source: {detailFor.source}</div>}
                </div>
              )}

              {detailFor.notes && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 6 }}>Notes</div>
                  <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.text, lineHeight: 1.55 }}>{detailFor.notes}</div>
                </div>
              )}

              {/* Activity timeline */}
              <div style={{ marginBottom: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Activity Timeline</div>
                  <Btn icon={Plus} onClick={() => setActivityFor(detailFor)}>Log Activity</Btn>
                </div>
                <div style={{ background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3, padding: 4 }}>
                  {(detailFor.activities || []).length === 0 ? (
                    <div style={{ padding: 14, fontFamily: fontBody, fontSize: 12.5, color: colors.textDim, textAlign: 'center' }}>
                      No activity logged yet.
                    </div>
                  ) : [...detailFor.activities].sort((a, b) => (b.date || '').localeCompare(a.date || '')).map((a, i, arr) => {
                    const meta = ACTIVITY_TYPES[a.type] || { label: a.type };
                    return (
                      <div key={i} style={{
                        display: 'flex', gap: 14, padding: '11px 12px',
                        borderBottom: i < arr.length - 1 ? `1px solid ${colors.border}` : 'none',
                      }}>
                        <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, width: 60, paddingTop: 2 }}>
                          {a.date ? new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                            <span style={{
                              fontFamily: fontMono, fontSize: 10, color: meta.bounty > 0 ? colors.green : colors.accent,
                              letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600,
                            }}>{meta.label}</span>
                            {meta.bounty > 0 && (
                              <span style={{ fontFamily: fontMono, fontSize: 10, color: colors.green }}>+{meta.bounty.toLocaleString()} IDR</span>
                            )}
                          </div>
                          <div style={{ fontFamily: fontBody, fontSize: 12.5, color: colors.text, lineHeight: 1.5 }}>{a.summary}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Reels for this target */}
              {reelsForTarget.length > 0 && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10 }}>Reels Sent ({reelsForTarget.length})</div>
                  {reelsForTarget.map(r => {
                    const trackList = (r.tracks || []).map(id => data.tracks.find(t => t.id === id)).filter(Boolean);
                    return (
                      <div key={r.id} style={{ background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3, padding: 12, marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontFamily: fontMono, fontSize: 11, color: colors.accent }}>{r.id}</span>
                          <span style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim }}>{r.sentDate}</span>
                        </div>
                        {r.discoUrl && (
                          <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.accent, marginBottom: 6, wordBreak: 'break-all' }}>{r.discoUrl}</div>
                        )}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: r.notes ? 6 : 0 }}>
                          {trackList.map(t => (
                            <span key={t.id} style={{ fontFamily: fontBody, fontSize: 11, padding: '3px 7px', background: colors.panelLight, border: `1px solid ${colors.border}`, borderRadius: 2 }}>{t.title}</span>
                          ))}
                        </div>
                        {r.notes && <div style={{ fontFamily: fontBody, fontSize: 11.5, color: colors.textMuted, lineHeight: 1.5 }}>{r.notes}</div>}
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, paddingTop: 16, borderTop: `1px solid ${colors.border}` }}>
                <Btn ghost icon={Trash2} onClick={() => setConfirm(detailFor)} danger>Delete</Btn>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Btn icon={Edit2} onClick={() => { setEditing(detailFor); setDetailFor(null); setShowTargetForm(true); }}>Edit Target</Btn>
                  <Btn primary icon={Plus} onClick={() => setActivityFor(detailFor)}>Log Activity</Btn>
                </div>
              </div>
            </>
          );
        })()}
      </Modal>

      {/* Target form modal */}
      <Modal open={showTargetForm} onClose={() => { setShowTargetForm(false); setEditing(null); }}
        kicker={editing ? 'Edit Target' : 'New Target'}
        title={editing ? editing.agency : 'Add agency to CRM'} wide>
        <TargetForm initial={editing} onSave={onSaveTarget} onCancel={() => { setShowTargetForm(false); setEditing(null); }} />
      </Modal>

      {/* Activity form modal */}
      <Modal open={!!activityFor} onClose={() => setActivityFor(null)}
        kicker="Log Activity"
        title={activityFor ? activityFor.agency : ''}>
        <ActivityForm target={activityFor} onSave={onLogActivity} onCancel={() => setActivityFor(null)} />
      </Modal>

      {/* Reel form modal */}
      <Modal open={showReelForm} onClose={() => setShowReelForm(false)}
        kicker="New Reel"
        title="Log a custom DISCO link" wide>
        <ReelForm allTargets={data.targets || []} allTracks={data.tracks} onSave={onSaveReel} onCancel={() => setShowReelForm(false)} />
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        title="Delete this target?"
        message={confirm ? `${confirm.agency} and all activity history will be removed permanently.` : ''}
        onConfirm={() => onDelete(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
};

// ============================================================================
// REELS — custom DISCO link tracker
// ============================================================================

const Reels = ({ data, setData }) => {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const reels = useMemo(() => {
    return [...(data.reels || [])].sort((a, b) => (b.sentDate || '').localeCompare(a.sentDate || ''));
  }, [data.reels]);

  const onSave = (r) => {
    if (r.id) {
      setData({ ...data, reels: data.reels.map(x => x.id === r.id ? r : x) });
    } else {
      const newR = { ...r, id: nextId('REL', data.reels || []) };
      setData({ ...data, reels: [...(data.reels || []), newR] });
    }
    setShowForm(false);
    setEditing(null);
  };

  const onDelete = (id) => {
    setData({ ...data, reels: (data.reels || []).filter(r => r.id !== id) });
    setConfirm(null);
  };

  return (
    <>
      <SectionHead
        kicker="Custom Links"
        title="Reels"
        action={<Btn primary icon={Plus} onClick={() => { setEditing(null); setShowForm(true); }}>Log Reel</Btn>}
      />

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: 760, borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: colors.bg, borderBottom: `1px solid ${colors.border}` }}>
                {['Reel', 'Sent To', 'Tracks', 'DISCO Link', 'Date', ''].map(h => (
                  <th key={h} style={{
                    textAlign: 'left', padding: '12px 14px',
                    fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: 400,
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reels.length === 0 ? (
                <tr><td colSpan={6} style={{ padding: 32, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13 }}>
                  No reels logged yet. Build one when a target replies asking for music.
                </td></tr>
              ) : reels.map(r => {
                const target = (data.targets || []).find(t => t.id === r.targetId);
                const trackList = (r.tracks || []).map(id => data.tracks.find(t => t.id === id)).filter(Boolean);
                return (
                  <tr key={r.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
                    <td style={{ padding: '13px 14px', fontFamily: fontMono, fontSize: 12, color: colors.accent, verticalAlign: 'top' }}>{r.id}</td>
                    <td style={{ padding: '13px 14px', verticalAlign: 'top' }}>
                      <div style={{ fontFamily: fontHead, fontSize: 14, color: colors.text }}>{target?.agency || '—'}</div>
                      {target?.contactName && <div style={{ fontFamily: fontBody, fontSize: 11, color: colors.textMuted, marginTop: 2 }}>{target.contactName}</div>}
                    </td>
                    <td style={{ padding: '13px 14px', verticalAlign: 'top' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 240 }}>
                        {trackList.map(t => (
                          <span key={t.id} style={{ fontFamily: fontBody, fontSize: 10.5, padding: '2px 6px', background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 2 }}>{t.title}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '13px 14px', fontFamily: fontMono, fontSize: 10.5, color: colors.accent, verticalAlign: 'top', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.discoUrl || '—'}
                    </td>
                    <td style={{ padding: '13px 14px', fontFamily: fontMono, fontSize: 11, color: colors.textMuted, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      {r.sentDate}
                    </td>
                    <td style={{ padding: '13px 14px', verticalAlign: 'top' }}>
                      <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                        <button onClick={() => { setEditing(r); setShowForm(true); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                          <Edit2 size={13} />
                        </button>
                        <button onClick={() => setConfirm(r)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditing(null); }}
        kicker={editing ? 'Edit Reel' : 'New Reel'}
        title="Custom DISCO link" wide>
        <ReelForm initial={editing} allTargets={data.targets || []} allTracks={data.tracks} onSave={onSave} onCancel={() => { setShowForm(false); setEditing(null); }} />
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        title="Delete this reel?"
        message={confirm ? `${confirm.id} will be removed permanently.` : ''}
        onConfirm={() => onDelete(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
};

// ============================================================================
// DEALS
// ============================================================================

const Deals = ({ data, setData }) => {
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const totalRevenue = data.deals.reduce((s, d) => s + (d.fee || 0), 0);
  const paidRevenue = data.deals.filter(d => d.paid).reduce((s, d) => s + (d.fee || 0), 0);
  const avg = data.deals.length ? totalRevenue / data.deals.length : 0;

  const onSave = (d) => {
    if (d.id) {
      setData({ ...data, deals: data.deals.map(x => x.id === d.id ? d : x) });
    } else {
      const newD = { ...d, id: nextId('DEL', data.deals.length ? data.deals : [{ id: 'DEL-1187' }]) };
      setData({ ...data, deals: [...data.deals, newD] });
    }
    setShowForm(false);
    setEditing(null);
  };

  const onDelete = (id) => {
    setData({ ...data, deals: data.deals.filter(d => d.id !== id) });
    setConfirm(null);
  };

  const togglePaid = (d) => {
    setData({ ...data, deals: data.deals.map(x => x.id === d.id ? { ...x, paid: !x.paid } : x) });
  };

  const sorted = [...data.deals].sort((a, b) => (b.signedDate || '').localeCompare(a.signedDate || ''));

  return (
    <>
      <SectionHead
        kicker="Closed"
        title="Deals"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn icon={Download}>Export</Btn>
            <Btn primary icon={Plus} onClick={() => { setEditing(null); setShowForm(true); }}>New Deal</Btn>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Closed', value: fmtMoneyK(totalRevenue), sub: `${data.deals.length} deals` },
          { label: 'Collected', value: fmtMoneyK(paidRevenue), sub: `${data.deals.filter(d => d.paid).length} of ${data.deals.length}` },
          { label: 'Average Deal Size', value: fmtMoneyK(avg), sub: 'across all clients' },
        ].map((s, i) => (
          <Card key={i}>
            <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 12 }}>
              {s.label}
            </div>
            <div style={{ fontFamily: fontHead, fontSize: 32, color: colors.text, lineHeight: 1, marginBottom: 6 }}>{s.value}</div>
            <div style={{ fontFamily: fontBody, fontSize: 12, color: colors.textMuted }}>{s.sub}</div>
          </Card>
        ))}
      </div>

      <div style={{ overflowX: 'auto' }}>
      <Card padded={false} style={{ minWidth: 980 }}>
        <div style={{
          display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1.5fr 1fr 1fr 100px 80px 70px',
          padding: '14px 24px', borderBottom: `1px solid ${colors.border}`,
          fontFamily: fontMono, fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: colors.textDim,
        }}>
          <div>Track</div>
          <div>Client</div>
          <div>Usage</div>
          <div>Territory</div>
          <div>Term</div>
          <div style={{ textAlign: 'right' }}>Fee</div>
          <div style={{ textAlign: 'right' }}>Status</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>

        {sorted.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13 }}>
            No deals yet. Add one to get started.
          </div>
        ) : sorted.map((d, i) => {
          const track = data.tracks.find(t => t.id === d.trackId);
          return (
            <div key={d.id} style={{
              display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1.5fr 1fr 1fr 100px 80px 70px',
              padding: '16px 24px', borderBottom: i < sorted.length - 1 ? `1px solid ${colors.border}` : 'none',
              alignItems: 'center',
            }}>
              <div>
                <div style={{ fontFamily: fontHead, fontSize: 16, color: colors.text }}>{track?.title || '—'}</div>
                <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, marginTop: 2 }}>{d.id}</div>
              </div>
              <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.text }}>{d.client}</div>
              <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.textMuted }}>{d.usage}</div>
              <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted }}>{d.territory}</div>
              <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted }}>{d.term}</div>
              <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 13, color: colors.text }}>{fmtMoney(d.fee)}</div>
              <div style={{ textAlign: 'right' }}>
                <Pill tone={d.paid ? 'success' : 'pending'} onClick={() => togglePaid(d)}>
                  {d.paid ? <CheckCircle2 size={9} /> : <Clock size={9} />}
                  {d.paid ? 'Paid' : 'Open'}
                </Pill>
              </div>
              <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                <button onClick={() => { setEditing(d); setShowForm(true); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                  <Edit2 size={13} />
                </button>
                <button onClick={() => setConfirm(d)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </Card>
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditing(null); }} kicker={editing ? 'Edit Deal' : 'New Deal'} title={editing ? `${editing.client} · ${editing.usage}` : 'Add a deal'} wide>
        <DealForm initial={editing} allTracks={data.tracks} onSave={onSave} onCancel={() => { setShowForm(false); setEditing(null); }} />
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        title="Delete this deal?"
        message={confirm ? `${confirm.client} ${confirm.usage} (${fmtMoney(confirm.fee)}) will be removed.` : ''}
        onConfirm={() => onDelete(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
};

// ============================================================================
// CUE SHEETS
// ============================================================================

const CueSheets = ({ data, setData }) => {
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const onSave = (cs) => {
    if (cs.id) {
      setData({ ...data, cueSheets: data.cueSheets.map(x => x.id === cs.id ? cs : x) });
    } else {
      const year = new Date().getFullYear();
      const yearSheets = data.cueSheets.filter(s => s.id?.startsWith(`CUE-${year}`));
      const num = String(yearSheets.length + 1).padStart(3, '0');
      const newCs = { ...cs, id: `CUE-${year}-${num}` };
      setData({ ...data, cueSheets: [...data.cueSheets, newCs] });
    }
    setShowForm(false);
    setEditing(null);
  };

  const onDelete = (id) => {
    setData({ ...data, cueSheets: data.cueSheets.filter(s => s.id !== id) });
    setConfirm(null);
    setViewing(null);
  };

  if (viewing) {
    const cs = data.cueSheets.find(s => s.id === viewing);
    if (!cs) { setViewing(null); return null; }
    return (
      <>
        <SectionHead
          kicker="Reporting"
          title="Cue Sheet"
          action={
            <div style={{ display: 'flex', gap: 8 }}>
              <Btn icon={ArrowLeft} onClick={() => setViewing(null)}>Back</Btn>
              <Btn icon={Edit2} onClick={() => { setEditing(cs); setShowForm(true); }}>Edit</Btn>
              <Btn icon={Download}>Export PDF</Btn>
            </div>
          }
        />
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, paddingBottom: 20, borderBottom: `1px solid ${colors.border}` }}>
            <div>
              <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 6 }}>{cs.id}</div>
              <div style={{ fontFamily: fontHead, fontSize: 26, color: colors.text, marginBottom: 4 }}>{cs.title}</div>
              <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.textMuted }}>
                {cs.production} · Aired {fmtDate(cs.airDate)} · {cs.pro}
              </div>
            </div>
            <Pill tone={cs.status === 'Filed' ? 'success' : cs.status === 'Confirmed' ? 'success' : 'pending'}>
              {cs.status === 'Filed' && <CheckCircle2 size={10} />}
              {cs.status}
            </Pill>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginBottom: 28 }}>
            {[
              { label: 'Production', value: cs.production || '—' },
              { label: 'Music Supervisor', value: cs.musicSupervisor || '—' },
              { label: 'Run Time', value: cs.runTime || '—' },
              { label: 'PRO', value: cs.pro || '—' },
            ].map(item => (
              <div key={item.label}>
                <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 5 }}>
                  {item.label}
                </div>
                <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.text }}>{item.value}</div>
              </div>
            ))}
          </div>

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 12 }}>
              Music Cues ({cs.entries?.length || 0})
            </div>
          </div>

          {(!cs.entries || cs.entries.length === 0) ? (
            <div style={{ padding: 30, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13, background: colors.bg, border: `1px dashed ${colors.border}`, borderRadius: 3 }}>
              No cues. Click Edit to add them.
            </div>
          ) : (
            <div style={{ background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3, overflow: 'hidden' }}>
              <div style={{
                display: 'grid', gridTemplateColumns: '60px 2fr 1.5fr 1.2fr 80px 80px 80px 80px',
                padding: '11px 16px', borderBottom: `1px solid ${colors.border}`,
                fontFamily: fontMono, fontSize: 9.5, letterSpacing: '0.15em', textTransform: 'uppercase', color: colors.textDim,
              }}>
                <div>Cue</div>
                <div>Title / Composer</div>
                <div>Use</div>
                <div></div>
                <div>In</div>
                <div>Out</div>
                <div style={{ textAlign: 'right' }}>Dur</div>
                <div style={{ textAlign: 'right' }}>Share</div>
              </div>
              {cs.entries.map((c, i) => (
                <div key={i} style={{
                  display: 'grid', gridTemplateColumns: '60px 2fr 1.5fr 1.2fr 80px 80px 80px 80px',
                  padding: '14px 16px',
                  borderBottom: i < cs.entries.length - 1 ? `1px solid ${colors.border}` : 'none',
                  alignItems: 'center',
                }}>
                  <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.accent }}>{c.cue}</div>
                  <div>
                    <div style={{ fontFamily: fontHead, fontSize: 16, color: colors.text }}>{c.title}</div>
                    <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, marginTop: 2 }}>{c.composer}</div>
                  </div>
                  <div style={{ fontFamily: fontBody, fontSize: 12, color: colors.textMuted }}>{c.use}</div>
                  <div></div>
                  <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.text }}>{c.timeIn}</div>
                  <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.text }}>{c.timeOut}</div>
                  <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 11, color: colors.text }}>{c.duration}</div>
                  <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 11, color: colors.text }}>{c.share}</div>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Modal open={showForm} onClose={() => { setShowForm(false); setEditing(null); }} kicker="Edit Cue Sheet" title={cs.title} wide>
          <CueSheetForm initial={editing} onSave={onSave} onCancel={() => { setShowForm(false); setEditing(null); }} />
        </Modal>
      </>
    );
  }

  return (
    <>
      <SectionHead
        kicker="Reporting"
        title="Cue Sheets"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn primary icon={Plus} onClick={() => { setEditing(null); setShowForm(true); }}>New Cue Sheet</Btn>
          </div>
        }
      />
      <div style={{ overflowX: 'auto' }}>
      <Card padded={false} style={{ minWidth: 880 }}>
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 80px 100px 80px',
          padding: '14px 24px', borderBottom: `1px solid ${colors.border}`,
          fontFamily: fontMono, fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: colors.textDim,
        }}>
          <div>ID</div>
          <div>Title</div>
          <div>Production</div>
          <div>PRO</div>
          <div style={{ textAlign: 'right' }}>Cues</div>
          <div style={{ textAlign: 'right' }}>Status</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>
        {data.cueSheets.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13 }}>
            No cue sheets yet.
          </div>
        ) : data.cueSheets.map((cs, i) => (
          <div key={cs.id} onClick={() => setViewing(cs.id)} style={{
            display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 80px 100px 80px',
            padding: '16px 24px', borderBottom: i < data.cueSheets.length - 1 ? `1px solid ${colors.border}` : 'none',
            alignItems: 'center', cursor: 'pointer', transition: 'background 0.1s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = colors.panelLight}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted }}>{cs.id}</div>
            <div style={{ fontFamily: fontHead, fontSize: 16, color: colors.text }}>{cs.title}</div>
            <div style={{ fontFamily: fontBody, fontSize: 12, color: colors.textMuted }}>{cs.production}</div>
            <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted }}>{cs.pro}</div>
            <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 12, color: colors.text }}>{cs.entries?.length || 0}</div>
            <div style={{ textAlign: 'right' }}><Pill tone={cs.status === 'Filed' ? 'success' : cs.status === 'Confirmed' ? 'success' : 'pending'}>{cs.status}</Pill></div>
            <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }} onClick={e => e.stopPropagation()}>
              <button onClick={() => { setEditing(cs); setShowForm(true); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                <Edit2 size={13} />
              </button>
              <button onClick={() => setConfirm(cs)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </Card>
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditing(null); }} kicker={editing ? 'Edit Cue Sheet' : 'New Cue Sheet'} title={editing?.title || 'Create cue sheet'} wide>
        <CueSheetForm initial={editing} onSave={onSave} onCancel={() => { setShowForm(false); setEditing(null); }} />
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        title="Delete this cue sheet?"
        message={confirm ? `${confirm.title} will be removed.` : ''}
        onConfirm={() => onDelete(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
};

// ============================================================================
// ROYALTIES
// ============================================================================

const Royalties = ({ data, setData }) => {
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const totalYTD = data.royalties.reduce((s, r) => s + (r.amount || 0), 0);

  const bySource = useMemo(() => {
    const map = {};
    ROYALTY_SOURCES.forEach(s => map[s] = { source: s, q1: 0, q2: 0, q3: 0, q4: 0, ytd: 0 });
    data.royalties.forEach(r => {
      if (!map[r.source]) map[r.source] = { source: r.source, q1: 0, q2: 0, q3: 0, q4: 0, ytd: 0 };
      const q = (r.period || '').match(/Q(\d)/);
      if (q) map[r.source][`q${q[1]}`] += r.amount || 0;
      map[r.source].ytd += r.amount || 0;
    });
    return Object.values(map);
  }, [data.royalties]);

  const buckets = useMemo(() => {
    const sync = bySource.find(b => b.source.includes('Sync'))?.ytd || 0;
    const perf = (bySource.find(b => b.source.includes('BMI'))?.ytd || 0) + (bySource.find(b => b.source.includes('ASCAP'))?.ytd || 0);
    const digital = bySource.find(b => b.source.includes('SoundExchange'))?.ytd || 0;
    const mech = bySource.find(b => b.source.includes('Mechanical'))?.ytd || 0;
    const foreign = bySource.find(b => b.source.includes('Foreign'))?.ytd || 0;
    return { sync, perf, digital, mech, foreign };
  }, [bySource]);

  const quarterlyChart = useMemo(() => {
    const out = [{ q: 'Q1', perf: 0, sync: 0, other: 0 }, { q: 'Q2', perf: 0, sync: 0, other: 0 }, { q: 'Q3', perf: 0, sync: 0, other: 0 }, { q: 'Q4', perf: 0, sync: 0, other: 0 }];
    data.royalties.forEach(r => {
      const q = (r.period || '').match(/Q(\d)/);
      if (!q) return;
      const idx = Number(q[1]) - 1;
      if (r.source.includes('BMI') || r.source.includes('ASCAP')) out[idx].perf += r.amount || 0;
      else if (r.source.includes('Sync')) out[idx].sync += r.amount || 0;
      else out[idx].other += r.amount || 0;
    });
    return out;
  }, [data.royalties]);

  const onSave = (r) => {
    if (r.id) {
      setData({ ...data, royalties: data.royalties.map(x => x.id === r.id ? r : x) });
    } else {
      const newR = { ...r, id: nextId('ROY', data.royalties) };
      setData({ ...data, royalties: [...data.royalties, newR] });
    }
    setShowForm(false);
    setEditing(null);
  };

  const onDelete = (id) => {
    setData({ ...data, royalties: data.royalties.filter(r => r.id !== id) });
    setConfirm(null);
  };

  return (
    <>
      <SectionHead
        kicker="Earnings"
        title="Royalties"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn icon={Download}>Export</Btn>
            <Btn primary icon={Plus} onClick={() => { setEditing(null); setShowForm(true); }}>Add Receipt</Btn>
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 24 }}>
        <Card>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 14 }}>
            Total Royalties Logged
          </div>
          <div style={{ fontFamily: fontHead, fontSize: 44, color: colors.text, lineHeight: 1, marginBottom: 12 }}>
            {fmtMoneyK(totalYTD)}
          </div>
          <div style={{ display: 'flex', gap: 6, fontFamily: fontMono, fontSize: 11 }}>
            <span style={{ color: colors.textMuted }}>{data.royalties.length} receipts logged</span>
          </div>
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: `1px solid ${colors.border}` }}>
            {[
              { lbl: 'Sync (Direct)', v: buckets.sync },
              { lbl: 'Performance', v: buckets.perf },
              { lbl: 'Digital', v: buckets.digital },
              { lbl: 'Mechanical + Foreign', v: buckets.mech + buckets.foreign },
            ].map((b, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: i < 3 ? 8 : 0 }}>
                <span style={{ fontFamily: fontBody, fontSize: 12, color: colors.textMuted }}>{b.lbl}</span>
                <span style={{ fontFamily: fontMono, fontSize: 12, color: colors.text }}>{fmtMoney(b.v)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>
            Quarterly Trend
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={quarterlyChart} margin={{ top: 5, right: 5, left: -5, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke={colors.border} vertical={false} />
              <XAxis dataKey="q" stroke={colors.textDim} fontSize={11} fontFamily={fontMono} tickLine={false} axisLine={false} />
              <YAxis stroke={colors.textDim} fontSize={11} fontFamily={fontMono} tickLine={false} axisLine={false} tickFormatter={v => `$${v / 1000}k`} />
              <Tooltip
                contentStyle={{ background: colors.panelLight, border: `1px solid ${colors.borderLight}`, borderRadius: 3, fontFamily: fontMono, fontSize: 11, color: colors.text }}
                formatter={v => fmtMoney(v)}
              />
              <Bar dataKey="sync" stackId="a" fill={colors.accent} />
              <Bar dataKey="perf" stackId="a" fill={colors.green} />
              <Bar dataKey="other" stackId="a" fill={colors.textDim} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: 24 }}>
      <Card padded={false} style={{ minWidth: 720 }}>
        <div style={{ padding: 24, borderBottom: `1px solid ${colors.border}` }}>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>
            Royalty Sources
          </div>
          <div style={{ fontFamily: fontHead, fontSize: 22, color: colors.text }}>
            Quarterly Breakdown
          </div>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr',
          padding: '14px 24px', borderBottom: `1px solid ${colors.border}`,
          fontFamily: fontMono, fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: colors.textDim,
        }}>
          <div>Source</div>
          <div style={{ textAlign: 'right' }}>Q1</div>
          <div style={{ textAlign: 'right' }}>Q2</div>
          <div style={{ textAlign: 'right' }}>Q3</div>
          <div style={{ textAlign: 'right' }}>Q4</div>
          <div style={{ textAlign: 'right' }}>YTD</div>
        </div>

        {bySource.map((r, i) => (
          <div key={i} style={{
            display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr',
            padding: '14px 24px', borderBottom: i < bySource.length - 1 ? `1px solid ${colors.border}` : 'none',
            alignItems: 'center',
          }}>
            <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.text }}>{r.source}</div>
            <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 12, color: r.q1 > 0 ? colors.text : colors.textDim }}>${r.q1.toLocaleString()}</div>
            <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 12, color: r.q2 > 0 ? colors.text : colors.textDim }}>${r.q2.toLocaleString()}</div>
            <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 12, color: r.q3 > 0 ? colors.text : colors.textDim }}>${r.q3.toLocaleString()}</div>
            <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 12, color: r.q4 > 0 ? colors.text : colors.textDim }}>${r.q4.toLocaleString()}</div>
            <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 13, color: colors.accent, fontWeight: 500 }}>${r.ytd.toLocaleString()}</div>
          </div>
        ))}
      </Card>
      </div>

      <div style={{ overflowX: 'auto' }}>
      <Card padded={false} style={{ minWidth: 820 }}>
        <div style={{ padding: 24, borderBottom: `1px solid ${colors.border}` }}>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4 }}>
            All Receipts
          </div>
          <div style={{ fontFamily: fontHead, fontSize: 22, color: colors.text }}>
            Individual Royalty Receipts ({data.royalties.length})
          </div>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 100px 80px',
          padding: '14px 24px', borderBottom: `1px solid ${colors.border}`,
          fontFamily: fontMono, fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: colors.textDim,
        }}>
          <div>ID</div>
          <div>Source</div>
          <div>Period</div>
          <div>Received</div>
          <div style={{ textAlign: 'right' }}>Amount</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </div>

        {data.royalties.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: colors.textDim, fontFamily: fontBody, fontSize: 13 }}>
            No royalty receipts yet.
          </div>
        ) : [...data.royalties].sort((a, b) => (b.receivedDate || '').localeCompare(a.receivedDate || '')).map((r, i, arr) => (
          <div key={r.id} style={{
            display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 100px 80px',
            padding: '14px 24px', borderBottom: i < arr.length - 1 ? `1px solid ${colors.border}` : 'none',
            alignItems: 'center',
          }}>
            <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted }}>{r.id}</div>
            <div style={{ fontFamily: fontBody, fontSize: 13, color: colors.text }}>{r.source}</div>
            <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted }}>{r.period}</div>
            <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textMuted }}>{fmtDate(r.receivedDate)}</div>
            <div style={{ textAlign: 'right', fontFamily: fontMono, fontSize: 13, color: colors.text }}>{fmtMoney(r.amount)}</div>
            <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
              <button onClick={() => { setEditing(r); setShowForm(true); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                <Edit2 size={13} />
              </button>
              <button onClick={() => setConfirm(r)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: colors.textMuted, padding: 6, display: 'flex' }}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </Card>
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditing(null); }} kicker={editing ? 'Edit Receipt' : 'New Receipt'} title={editing ? `${editing.source} · ${editing.period}` : 'Log a royalty receipt'}>
        <RoyaltyForm initial={editing} onSave={onSave} onCancel={() => { setShowForm(false); setEditing(null); }} />
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        title="Delete this receipt?"
        message={confirm ? `${confirm.source} ${confirm.period} (${fmtMoney(confirm.amount)}) will be removed.` : ''}
        onConfirm={() => onDelete(confirm.id)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
};

// ============================================================================
// LANDING
// ============================================================================

const Landing = ({ onSignIn }) => {
  const features = [
    {
      kicker: '01',
      title: 'Catalog',
      body: 'Every track with the metadata pitches need: BPM, key, mood, clearance, vocal and instrumental versions, stems. Search, filter, edit in place.',
      icon: Music2,
    },
    {
      kicker: '02',
      title: 'Pitches',
      body: 'Briefs, agencies, deadlines, multi-track submissions. Filter by stage. Track who owns what. See the value of your pipeline at a glance.',
      icon: Send,
    },
    {
      kicker: '03',
      title: 'Deals',
      body: 'Closed work with terms, territories, fees, and payment status. Toggle paid with a click. A/R surfaces automatically.',
      icon: Briefcase,
    },
    {
      kicker: '04',
      title: 'Cue Sheets & Royalties',
      body: 'Every cue logged for the PROs. Royalty receipts by source and quarter, broken down so you can actually read your income.',
      icon: Receipt,
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: colors.bg, color: colors.text, fontFamily: fontBody, WebkitFontSmoothing: 'antialiased' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: ${colors.bg}; }
        ::-webkit-scrollbar-thumb { background: ${colors.border}; border-radius: 3px; }
      `}</style>

      {/* Top nav */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(244, 236, 219, 0.88)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${colors.border}`,
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto',
          padding: '18px 32px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontFamily: fontHead, fontSize: 22, color: colors.text, lineHeight: 1 }}>Cue</div>
            <div style={{ fontFamily: fontMono, fontSize: 8.5, letterSpacing: '0.25em', textTransform: 'uppercase', color: colors.textDim, marginTop: 4 }}>
              Kayu House Music
            </div>
          </div>
          <button
            onClick={onSignIn}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 18px', borderRadius: 3,
              background: colors.accent, color: colors.bg,
              border: `1px solid ${colors.accent}`,
              fontFamily: fontBody, fontSize: 13, fontWeight: 500,
              cursor: 'pointer', letterSpacing: '0.01em',
            }}
          >
            Sign in <ArrowUpRight size={14} strokeWidth={1.8} />
          </button>
        </div>
      </header>

      {/* Hero */}
      <section style={{
        maxWidth: 1280, margin: '0 auto',
        padding: '120px 32px 100px',
      }}>
        <div style={{ maxWidth: 880 }}>
          <div style={{
            fontFamily: fontMono, fontSize: 11, color: colors.accentDim,
            letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 32,
          }}>
            Sync licensing operations · est. 2026
          </div>
          <h1 style={{
            fontFamily: fontHead, fontWeight: 400,
            fontSize: 'clamp(48px, 7vw, 88px)',
            lineHeight: 1.05, letterSpacing: '-0.02em',
            color: colors.text, margin: 0,
          }}>
            Run your catalog<br />
            <span style={{ color: colors.accent, fontStyle: 'italic' }}>like a discography.</span>
          </h1>
          <p style={{
            fontFamily: fontBody, fontSize: 19, lineHeight: 1.55,
            color: colors.textMuted, marginTop: 36, maxWidth: 620,
          }}>
            Cue is the operations layer for boutique sync licensing. Your catalog, pitches, deals, cue sheets, and royalties in one editorial workspace, built for the work.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 44, flexWrap: 'wrap' }}>
            <button
              onClick={onSignIn}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                padding: '14px 24px', borderRadius: 3,
                background: colors.accent, color: colors.bg,
                border: `1px solid ${colors.accent}`,
                fontFamily: fontBody, fontSize: 14, fontWeight: 500,
                cursor: 'pointer', letterSpacing: '0.01em',
              }}
            >
              Try the demo <ArrowUpRight size={15} strokeWidth={1.8} />
            </button>
            <button
              onClick={() => document.getElementById('what')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 10,
                padding: '14px 22px', borderRadius: 3,
                background: 'transparent', color: colors.text,
                border: `1px solid ${colors.border}`,
                fontFamily: fontBody, fontSize: 14, fontWeight: 500,
                cursor: 'pointer', letterSpacing: '0.01em',
              }}
            >
              See what's inside
            </button>
          </div>
        </div>
      </section>

      {/* What's inside */}
      <section id="what" style={{
        borderTop: `1px solid ${colors.border}`,
        background: colors.panel,
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '100px 32px' }}>
          <div style={{
            fontFamily: fontMono, fontSize: 11, color: colors.accentDim,
            letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 16,
          }}>
            What's inside
          </div>
          <h2 style={{
            fontFamily: fontHead, fontWeight: 400,
            fontSize: 'clamp(36px, 4.5vw, 56px)', lineHeight: 1.1, letterSpacing: '-0.01em',
            color: colors.text, margin: 0, marginBottom: 64, maxWidth: 760,
          }}>
            Six surfaces. One source of truth.
          </h2>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 1, background: colors.border,
            border: `1px solid ${colors.border}`, borderRadius: 4, overflow: 'hidden',
          }}>
            {features.map(f => (
              <div key={f.kicker} style={{ background: colors.panel, padding: '36px 32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 3,
                    background: colors.bg, border: `1px solid ${colors.border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <f.icon size={16} color={colors.accent} strokeWidth={1.5} />
                  </div>
                  <span style={{
                    fontFamily: fontMono, fontSize: 11, color: colors.textDim,
                    letterSpacing: '0.2em',
                  }}>{f.kicker}</span>
                </div>
                <h3 style={{
                  fontFamily: fontHead, fontWeight: 400, fontSize: 26,
                  color: colors.text, margin: 0, marginBottom: 12, letterSpacing: '-0.01em',
                }}>
                  {f.title}
                </h3>
                <p style={{
                  fontFamily: fontBody, fontSize: 14, lineHeight: 1.6,
                  color: colors.textMuted, margin: 0,
                }}>
                  {f.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preview teaser */}
      <section style={{ borderTop: `1px solid ${colors.border}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '100px 32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 32 }}>
            <div>
              <div style={{
                fontFamily: fontMono, fontSize: 11, color: colors.accentDim,
                letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 16,
              }}>
                For
              </div>
              <h2 style={{
                fontFamily: fontHead, fontWeight: 400,
                fontSize: 'clamp(32px, 3.5vw, 44px)', lineHeight: 1.15, letterSpacing: '-0.01em',
                color: colors.text, margin: 0,
              }}>
                Sync teams that take the work seriously.
              </h2>
            </div>
            <div style={{
              fontFamily: fontBody, fontSize: 16, lineHeight: 1.65,
              color: colors.textMuted, paddingTop: 8,
            }}>
              Boutique licensing operations. Independent labels with active sync revenue. Sync agents working across publishers. Music supervisors who need a real record of what cleared, what got pitched, what got paid. Built by people who actually do the work.
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section style={{ borderTop: `1px solid ${colors.border}`, background: colors.panel }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '100px 32px', textAlign: 'center' }}>
          <h2 style={{
            fontFamily: fontHead, fontWeight: 400,
            fontSize: 'clamp(40px, 5vw, 64px)', lineHeight: 1.1, letterSpacing: '-0.02em',
            color: colors.text, margin: 0, marginBottom: 24,
          }}>
            Open the workspace.
          </h2>
          <p style={{
            fontFamily: fontBody, fontSize: 17, lineHeight: 1.55,
            color: colors.textMuted, margin: '0 auto 36px', maxWidth: 540,
          }}>
            The demo is live with real catalog data. Add, edit, delete anything. Your changes save automatically.
          </p>
          <button
            onClick={onSignIn}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              padding: '16px 28px', borderRadius: 3,
              background: colors.accent, color: colors.bg,
              border: `1px solid ${colors.accent}`,
              fontFamily: fontBody, fontSize: 15, fontWeight: 500,
              cursor: 'pointer', letterSpacing: '0.01em',
            }}
          >
            Launch Cue <ArrowUpRight size={16} strokeWidth={1.8} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: `1px solid ${colors.border}` }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16,
        }}>
          <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textDim, letterSpacing: '0.1em' }}>
            © 2026 Kayu House Music
          </div>
          <div style={{ fontFamily: fontMono, fontSize: 11, color: colors.textDim, letterSpacing: '0.1em' }}>
            Bali · Lombok · Worldwide
          </div>
        </div>
      </footer>
    </div>
  );
};

// ============================================================================
// AUTH — simple client-side gate for the two-person team
// Note: this is a private tool for Zach + Alya. Auth is intentionally simple.
// To change a password, edit USERS below and commit. To add a user, add a row.
// ============================================================================

const USERS = {
  'zach@kayu.house': { password: 'kayu2026', name: 'Zach Lipkins', role: 'admin' },
  'alya@kayu.house': { password: 'sync2026', name: 'Alya Desma Safitri', role: 'sync' },
};

const AUTH_KEY = 'cue:auth:v1';

const Login = ({ onLogin, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    const e = email.trim().toLowerCase();
    const user = USERS[e];
    if (!user || user.password !== password) {
      setError('Invalid email or password.');
      return;
    }
    const session = { email: e, name: user.name, role: user.role, signedInAt: Date.now() };
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(session)); } catch {}
    onLogin(session);
  };

  const onKey = (e) => { if (e.key === 'Enter') submit(); };

  return (
    <div style={{
      minHeight: '100vh', background: colors.bg, color: colors.text,
      fontFamily: fontBody, display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        input::placeholder { color: ${colors.textDim}; }
      `}</style>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontFamily: fontHead, fontSize: 56, color: colors.text, lineHeight: 1, letterSpacing: '-0.02em' }}>Cue</div>
          <div style={{ fontFamily: fontMono, fontSize: 10, color: colors.textDim, letterSpacing: '0.3em', textTransform: 'uppercase', marginTop: 10 }}>
            Kayu House · Sync Operations
          </div>
        </div>
        <div style={{
          background: colors.panel, border: `1px solid ${colors.border}`, borderRadius: 4,
          padding: 28,
        }}>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 6 }}>Email</div>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              onKeyDown={onKey}
              autoFocus
              autoComplete="email"
              placeholder="you@kayu.house"
              style={{
                width: '100%', padding: '10px 12px',
                background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3,
                fontFamily: fontMono, fontSize: 13, color: colors.text, outline: 'none',
              }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: fontMono, fontSize: 9.5, color: colors.textDim, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 6 }}>Password</div>
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              onKeyDown={onKey}
              autoComplete="current-password"
              style={{
                width: '100%', padding: '10px 12px',
                background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 3,
                fontFamily: fontMono, fontSize: 13, color: colors.text, outline: 'none',
              }}
            />
          </div>
          {error && (
            <div style={{
              fontFamily: fontBody, fontSize: 12, color: colors.red,
              marginBottom: 14, padding: '8px 10px',
              background: 'rgba(168, 71, 45, 0.08)', border: `1px solid rgba(168, 71, 45, 0.2)`, borderRadius: 3,
            }}>
              {error}
            </div>
          )}
          <button
            onClick={submit}
            style={{
              width: '100%', padding: '11px 16px',
              background: colors.accent, color: '#FBF5E7', border: 'none', borderRadius: 3,
              fontFamily: fontBody, fontSize: 13, fontWeight: 500, letterSpacing: '0.02em',
              cursor: 'pointer',
            }}
          >
            Sign In
          </button>
          <div style={{
            marginTop: 20, paddingTop: 16, borderTop: `1px solid ${colors.border}`,
            fontFamily: fontBody, fontSize: 11, color: colors.textMuted, lineHeight: 1.6,
          }}>
            Private tool. Access by invitation only. Forgot your password? Ask Zach.
          </div>
        </div>
        {onBack && (
          <div style={{ textAlign: 'center', marginTop: 18 }}>
            <button onClick={onBack} style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontFamily: fontBody, fontSize: 12, color: colors.textMuted,
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              <ArrowLeft size={11} /> Back to cue.fm
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APP
// ============================================================================

const STORAGE_VERSION = 'v4';
const dataKey = (email) => `cue:data:${STORAGE_VERSION}:${email}`;

const CueApp = ({ session, onLogout }) => {
  const STORAGE_KEY = dataKey(session.email);

  const [active, setActive] = useState('dashboard');
  const [data, setDataState] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setDataState(JSON.parse(raw));
      } else {
        // Alya gets a clean slate, Zach gets the seed for demo continuity
        setDataState(session.role === 'sync'
          ? { tracks: SEED.tracks, targets: [], reels: [], deals: [], cueSheets: [], royalties: [] }
          : SEED);
      }
    } catch (e) {
      setDataState(SEED);
    }
    setLoaded(true);
  }, [STORAGE_KEY, session.role]);

  useEffect(() => {
    if (!loaded || !data) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [data, loaded, STORAGE_KEY]);

  const setData = useCallback((next) => {
    setDataState(typeof next === 'function' ? next : next);
  }, []);

  if (!loaded || !data) {
    return (
      <div style={{
        minHeight: '100vh', background: colors.bg, color: colors.textMuted,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: fontHead, fontSize: 24, letterSpacing: '0.05em',
      }}>
        Cue
      </div>
    );
  }

  const screens = {
    dashboard: <Dashboard data={data} setActive={setActive} />,
    outreach: <Outreach data={data} setData={setData} />,
    reels: <Reels data={data} setData={setData} />,
    catalog: <Catalog data={data} setData={setData} />,
    deals: <Deals data={data} setData={setData} />,
    cues: <CueSheets data={data} setData={setData} />,
    royalties: <Royalties data={data} setData={setData} />,
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: colors.bg,
      color: colors.text,
      fontFamily: fontBody,
      WebkitFontSmoothing: 'antialiased',
      display: 'flex',
      alignItems: 'flex-start',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: ${colors.bg}; }
        ::-webkit-scrollbar-thumb { background: ${colors.border}; border-radius: 3px; }
        input::placeholder, textarea::placeholder { color: ${colors.textDim}; }
        input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0.55; cursor: pointer; }
      `}</style>

      <Sidebar active={active} setActive={setActive} onHome={() => setActive('dashboard')} session={session} onLogout={onLogout} />

      <main style={{
        flex: 1, minWidth: 0,
        padding: '32px 40px 80px',
      }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>
          {screens[active]}
        </div>
      </main>
    </div>
  );
};

export default function CuePlatform() {
  const [session, setSession] = useState(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [authView, setAuthView] = useState('landing'); // 'landing' | 'login'

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) setSession(JSON.parse(raw));
    } catch {}
    setAuthLoaded(true);
  }, []);

  const logout = useCallback(() => {
    try { localStorage.removeItem(AUTH_KEY); } catch {}
    setSession(null);
    setAuthView('landing');
  }, []);

  if (!authLoaded) {
    return (
      <div style={{
        minHeight: '100vh', background: colors.bg, color: colors.textMuted,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: fontHead, fontSize: 24, letterSpacing: '0.05em',
      }}>
        Cue
      </div>
    );
  }

  if (!session) {
    if (authView === 'login') {
      return <Login onLogin={setSession} onBack={() => setAuthView('landing')} />;
    }
    return <Landing onSignIn={() => setAuthView('login')} />;
  }

  return <CueApp session={session} onLogout={logout} />;
}
