import React from 'react';
import { Ionicons } from '@expo/vector-icons';

export interface IconProps {
  size?: number;
  color?: string;
  style?: any;
  strokeWidth?: number;
}

// Helper to wrap Ionicons
function makeIonIcon(name: keyof typeof Ionicons.glyphMap) {
  const IconComponent = ({ size = 24, color = '#fff', style }: IconProps) => (
    <Ionicons name={name} size={size} color={color} style={style} />
  );
  IconComponent.displayName = `SmoothIcon(${name})`;
  return IconComponent;
}

// Smooth icons map
export const Menu = makeIonIcon('menu-outline');

// Smooth icons map
export const Trash2 = makeIonIcon('trash-outline');
export const Download = makeIonIcon('download-outline');
export const Heart = makeIonIcon('heart-outline');
export const Star = makeIonIcon('star');
export const MessageSquare = makeIonIcon('chatbubble-ellipses-outline');
export const X = makeIonIcon('close-outline');
export const Bell = makeIonIcon('notifications-outline');
export const Moon = makeIonIcon('moon-outline');
export const ChevronRight = makeIonIcon('chevron-forward-outline');
export const ChevronLeft = makeIonIcon('chevron-back-outline');
export const ChevronDown = makeIonIcon('chevron-down-outline');
export const ChevronUp = makeIonIcon('chevron-up-outline');
export const Target = makeIonIcon('disc-outline');
export const Tags = makeIonIcon('pricetags-outline');
export const Tag = makeIonIcon('pricetag-outline');
export const CreditCard = makeIonIcon('card-outline');
export const Wallet = makeIonIcon('wallet-outline');
export const Wallet2 = makeIonIcon('wallet-outline');
export const Cash = makeIonIcon('cash-outline');
export const CloudUpload = makeIonIcon('cloud-upload-outline');
export const CloudDownload = makeIonIcon('cloud-download-outline');
export const ShieldCheck = makeIonIcon('shield-checkmark-outline');
export const DollarSign = makeIonIcon('logo-usd');
export const Receipt = makeIonIcon('receipt-outline');
export const PieChart = makeIonIcon('pie-chart-outline');
export const Plus = makeIonIcon('add-outline');
export const Search = makeIonIcon('search-outline');
export const ArrowDownRight = makeIonIcon('trending-down-outline');
export const ArrowUpRight = makeIonIcon('trending-up-outline');
export const ArrowLeftRight = makeIonIcon('swap-horizontal-outline');
export const Sparkles = makeIonIcon('sparkles-outline');
export const Layers = makeIonIcon('layers-outline');
export const TrendingDown = makeIonIcon('trending-down-outline');
export const TrendingUp = makeIonIcon('trending-up-outline');
export const SlidersHorizontal = makeIonIcon('options-outline');
export const MoreHorizontal = makeIonIcon('ellipsis-horizontal-outline');
export const Check = makeIonIcon('checkmark-outline');
export const Calendar = makeIonIcon('calendar-outline');
export const ArrowRight = makeIonIcon('arrow-forward-outline');
export const ArrowLeft = makeIonIcon('arrow-back-outline');
export const BellRing = makeIonIcon('notifications-circle-outline');
export const Pencil = makeIonIcon('create-outline');
export const Circle = makeIonIcon('ellipse-outline');
export const Settings = makeIonIcon('settings-outline');
export const FolderOpen = makeIonIcon('folder-open-outline');
export const Save = makeIonIcon('save-outline');
export const Time = makeIonIcon('time-outline');
export const InformationCircle = makeIonIcon('information-circle-outline');
