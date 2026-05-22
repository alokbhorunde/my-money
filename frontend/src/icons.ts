import React from 'react';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export interface IconProps {
  size?: number;
  color?: string;
  style?: any;
  strokeWidth?: number;
}

// Helpers to wrap Ionicons and MaterialCommunityIcons without JSX syntax (since this is a .ts file)
function makeIonIcon(name: keyof typeof Ionicons.glyphMap) {
  const IconComponent = ({ size = 24, color = '#fff', style }: IconProps) =>
    React.createElement(Ionicons, { name, size, color, style });
  IconComponent.displayName = `IonIcon(${name})`;
  return IconComponent;
}

function makeMciIcon(name: keyof typeof MaterialCommunityIcons.glyphMap) {
  const IconComponent = ({ size = 24, color = '#fff', style }: IconProps) =>
    React.createElement(MaterialCommunityIcons, { name, size, color, style });
  IconComponent.displayName = `MciIcon(${name})`;
  return IconComponent;
}

export type LucideIcon = React.ComponentType<IconProps>;

export const ICONS: Record<string, LucideIcon> = {
  utensils: makeIonIcon('restaurant-outline'),
  car: makeIonIcon('car-sport-outline'),
  'shopping-bag': makeIonIcon('bag-handle-outline'),
  zap: makeIonIcon('flash-outline'),
  ticket: makeIonIcon('ticket-outline'),
  'heart-pulse': makeIonIcon('pulse-outline'),
  briefcase: makeIonIcon('briefcase-outline'),
  laptop: makeIonIcon('laptop-outline'),
  gift: makeIonIcon('gift-outline'),
  wallet: makeIonIcon('wallet-outline'),
  landmark: makeIonIcon('business-outline'),
  'credit-card': makeIonIcon('card-outline'),
  coffee: makeIonIcon('cafe-outline'),
  plane: makeIonIcon('airplane-outline'),
  home: makeIonIcon('home-outline'),
  book: makeIonIcon('book-outline'),
  smartphone: makeIonIcon('phone-portrait-outline'),
  'piggy-bank': makeMciIcon('piggy-bank-outline'),
  pizza: makeIonIcon('pizza-outline'),
  bus: makeIonIcon('bus-outline'),
  fuel: makeMciIcon('gas-station-outline'),
  film: makeIonIcon('film-outline'),
  music: makeIonIcon('musical-notes-outline'),
  dumbbell: makeIonIcon('barbell-outline'),
  stethoscope: makeIonIcon('medical-outline'),
  shirt: makeIonIcon('shirt-outline'),
  baby: makeMciIcon('baby-face-outline'),
  cat: makeMciIcon('cat'),
  dog: makeMciIcon('dog'),
  graduation: makeIonIcon('school-outline'),
  wrench: makeIonIcon('construct-outline'),
  trending: makeIonIcon('trending-up-outline'),
  building: makeIonIcon('business-outline'),
  circle: makeIonIcon('ellipse-outline'),
};

export const ICON_KEYS = Object.keys(ICONS);

export function getIcon(key?: string): LucideIcon {
  if (!key) return ICONS.circle;
  return ICONS[key] || ICONS.circle;
}
