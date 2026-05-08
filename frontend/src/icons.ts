import {
  Utensils, Car, ShoppingBag, Zap, Ticket, HeartPulse, Briefcase, Laptop, Gift, Wallet, Landmark,
  CreditCard, Coffee, Plane, Home, Book, Smartphone, PiggyBank, Pizza, Bus, Fuel, Film,
  Music, Dumbbell, Stethoscope, Shirt, Baby, Cat, Dog, GraduationCap, Wrench, TrendingUp, Building2,
  Circle, type LucideIcon
} from 'lucide-react-native';

export const ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  'shopping-bag': ShoppingBag,
  zap: Zap,
  ticket: Ticket,
  'heart-pulse': HeartPulse,
  briefcase: Briefcase,
  laptop: Laptop,
  gift: Gift,
  wallet: Wallet,
  landmark: Landmark,
  'credit-card': CreditCard,
  coffee: Coffee,
  plane: Plane,
  home: Home,
  book: Book,
  smartphone: Smartphone,
  'piggy-bank': PiggyBank,
  pizza: Pizza,
  bus: Bus,
  fuel: Fuel,
  film: Film,
  music: Music,
  dumbbell: Dumbbell,
  stethoscope: Stethoscope,
  shirt: Shirt,
  baby: Baby,
  cat: Cat,
  dog: Dog,
  graduation: GraduationCap,
  wrench: Wrench,
  trending: TrendingUp,
  building: Building2,
  circle: Circle,
};

export const ICON_KEYS = Object.keys(ICONS);

export function getIcon(key?: string): LucideIcon {
  if (!key) return Circle;
  return ICONS[key] || Circle;
}
