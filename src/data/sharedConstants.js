/**
 * Shared constants used across the application
 * Single source of truth for contact info, addresses, etc.
 */

export const CONTACT_INFO = {
  email: 'info@sentivra-tech.com',
  phone: '+201035141388',
  phoneDisplay: '01035141388',
  whatsapp: '+201558952126',
  whatsappDisplay: '01558952126',
  address: 'Sadat City, Egypt', // Single source of truth
  addressAr: 'مدينة السادات، مصر',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Sadat+City+Egypt',
  timezone: 'Africa/Cairo',
  businessHours: {
    start: 9,  // 9 AM
    end: 18,   // 6 PM
    days: [0, 1, 2, 3, 4, 6] // Sunday-Thursday, Saturday (Egypt work week)
  }
};

export const SOCIAL_LINKS = {
  github: 'https://github.com/sentivra12',
  linkedin: 'https://www.linkedin.com/in/sentivra',
  facebook: 'https://www.facebook.com/share/16vwkvzbwi/',
  instagram: 'https://instagram.com/sentivra'
};
