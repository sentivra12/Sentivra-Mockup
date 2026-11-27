/**
 * Lucide React icon map - explicit imports to avoid barrel import bloat
 * 
 * This file imports only the icons actually used in the database,
 * reducing bundle size by ~24KB gzip compared to importing all icons.
 */

import {
  Award,
  BarChart3,
  Bot,
  Box,
  CheckCircle,
  Code,
  Code2,
  Cpu,
  Database,
  Folder,
  Globe,
  Headphones,
  Heart,
  Layers,
  Layout,
  LayoutGrid,
  MessageCircle,
  MessageSquare,
  PackageSearch,
  RefreshCw,
  Rocket,
  Search,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TabletSmartphone,
  Target,
  ThumbsUp,
  Users,
  Workflow,
  Zap,
} from 'lucide-react';

/**
 * Icon map for dynamic lookup
 */
export const iconMap = {
  Award,
  BarChart3,
  Bot,
  Box,
  CheckCircle,
  Code,
  Code2,
  Cpu,
  Database,
  Folder,
  Globe,
  Headphones,
  Headset: Headphones, // Alias
  Heart,
  Layers,
  Layout,
  LayoutGrid,
  MessageCircle,
  MessageSquare,
  PackageSearch,
  RefreshCw,
  Rocket,
  Search,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TabletSmartphone,
  Target,
  ThumbsUp,
  Users,
  Workflow,
  Zap,
};

/**
 * Service-specific icon mapping (matches database icon_name values)
 */
export const serviceIconMap = {
  'web-development': Code2,
  'mobile-apps': Smartphone,
  'erp-systems': Layers,
  'crm-solutions': Workflow,
  'data-bi': BarChart3,
  'ai-chatbot': Bot,
  // Fallback patterns
  'web': Code2,
  'mobile': Smartphone,
  'erp': Layers,
  'crm': Workflow,
  'data': BarChart3,
  'ai': Bot,
};

/**
 * Get icon component by name with fallback
 * @param {string} iconName - Lucide icon name or service slug
 * @param {Component} fallback - Fallback icon (default: Box)
 * @returns {Component} Icon component
 */
export const getIcon = (iconName, fallback = Box) => {
  if (!iconName) {
    if (import.meta.env.DEV) {
      console.warn('[iconMap] No icon name provided, using fallback');
    }
    return fallback;
  }
  
  // Try service-specific mapping first
  const serviceIcon = serviceIconMap[iconName.toLowerCase()];
  if (serviceIcon) return serviceIcon;
  
  // Try direct lookup
  const directIcon = iconMap[iconName];
  if (directIcon) return directIcon;
  
  // Log warning in dev
  if (import.meta.env.DEV) {
    console.warn(`[iconMap] Icon "${iconName}" not found, using fallback Box`);
  }
  
  return fallback;
};
