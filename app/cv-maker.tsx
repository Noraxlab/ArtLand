import React, { useState, useCallback, useRef } from 'react';
import {
  StyleSheet, Text, View, Pressable, Platform, TextInput,
  ScrollView, Dimensions, Modal, FlatList, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons, Feather, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { useTheme } from '@/lib/theme';
import { useLanguage } from '@/lib/i18n';
import { useInterstitialAd, InterstitialAdModal } from '@/lib/ad-components';

let WebView: any = null;
let Print: any = null;
if (Platform.OS !== 'web') {
  WebView = require('react-native-webview').WebView;
  Print = require('expo-print');
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CVTemplate {
  id: string;
  name: string;
  style: string;
  category: string;
  color1: string;
  color2: string;
  icon: string;
  previewImage?: any;
}

const CV_PREVIEW_IMAGES: Record<string, any> = {
  brand_strategist: require('@/assets/images/cv-previews/brand_strategist.png'),
  ui_ux_designer: require('@/assets/images/cv-previews/ui_ux_designer.png'),
  graphic_designer_bw: require('@/assets/images/cv-previews/graphic_designer_bw.png'),
  cover_letter: require('@/assets/images/cv-previews/cover_letter.png'),
  web_developer_dark: require('@/assets/images/cv-previews/web_developer_dark.png'),
  marketing_manager: require('@/assets/images/cv-previews/marketing_manager.png'),
  software_engineer: require('@/assets/images/cv-previews/software_engineer.png'),
  marketing_pro_yellow: require('@/assets/images/cv-previews/marketing_pro_yellow.png'),
  art_director: require('@/assets/images/cv-previews/art_director.png'),
  babysitter: require('@/assets/images/cv-previews/babysitter.png'),
};

interface WorkExp {
  company: string;
  position: string;
  duration: string;
  description: string;
}

interface Education {
  institution: string;
  degree: string;
  year: string;
}

const CV_TEMPLATES: CVTemplate[] = [
  { id: 'dark_sidebar', name: 'Dark Sidebar', style: 'Professional & Bold', category: 'Professional', color1: '#1a2332', color2: '#2d4a6f', icon: 'view-sidebar' },
  { id: 'orange_accent', name: 'Orange Accent', style: 'Creative & Modern', category: 'Creative', color1: '#E8723A', color2: '#F5A623', icon: 'palette' },
  { id: 'clean_minimal', name: 'Clean Minimal', style: 'Simple & Elegant', category: 'Minimal', color1: '#1f2937', color2: '#374151', icon: 'text-format' },
  { id: 'orange_educator', name: 'Orange Educator', style: 'Vibrant & Professional', category: 'Creative', color1: '#E65100', color2: '#FF8F00', icon: 'school' },
  { id: 'formal_classic', name: 'Formal Classic', style: 'Elegant & Timeless', category: 'Professional', color1: '#1B3A5C', color2: '#2C5F8A', icon: 'description' },
  { id: 'brand_strategist', name: 'Brand Strategist', style: 'White & Peach Minimalist', category: 'Creative', color1: '#F4A896', color2: '#FCD5CE', icon: 'brush' },
  { id: 'ui_ux_designer', name: 'UI/UX Designer', style: 'Dark Navy Sidebar', category: 'Professional', color1: '#2C3E50', color2: '#34495E', icon: 'design-services' },
  { id: 'graphic_designer_bw', name: 'Graphic Designer BW', style: 'Black & White Clean', category: 'Minimal', color1: '#1a1a1a', color2: '#333333', icon: 'contrast' },
  { id: 'cover_letter', name: 'Cover Letter', style: 'Formal Letter Layout', category: 'Professional', color1: '#1a1a1a', color2: '#444444', icon: 'mail-outline' },
  { id: 'web_developer_dark', name: 'Web Developer Dark', style: 'Dark Navy & Teal', category: 'Creative', color1: '#1a2332', color2: '#2dd4bf', icon: 'code' },
  { id: 'marketing_manager', name: 'Marketing Manager', style: 'Dark Olive Geometric', category: 'Professional', color1: '#2d3b2d', color2: '#4a6741', icon: 'trending-up' },
  { id: 'software_engineer', name: 'Software Engineer', style: 'Navy & Yellow Diagonal', category: 'Creative', color1: '#1a2332', color2: '#f59e0b', icon: 'developer-mode' },
  { id: 'marketing_pro_yellow', name: 'Marketing Pro Yellow', style: 'Dark Navy & Gold', category: 'Professional', color1: '#1a2332', color2: '#d4a017', icon: 'star' },
  { id: 'art_director', name: 'Art Director', style: 'Gray Charcoal Header', category: 'Professional', color1: '#4a4a4a', color2: '#6b6b6b', icon: 'color-lens' },
  { id: 'babysitter', name: 'Babysitter', style: 'Light Gray Clean', category: 'Minimal', color1: '#d4d0c8', color2: '#8a8580', icon: 'child-care' },
];

const t3 = (en: string, bn: string, hi: string, lang: string) =>
  lang === 'bn' ? bn : lang === 'hi' ? hi : en;

function generateCVHTML(template: CVTemplate, data: {
  fullName: string; jobTitle: string; email: string; phone: string;
  location: string; photoBase64: string; summary: string; skills: string[];
  experience: WorkExp[]; education: Education[]; languages: string[];
  certifications: string[]; hobbies: string[]; website: string;
}): string {
  const d = data;
  const photoSrc = d.photoBase64 || '';
  const hasPhoto = !!photoSrc;

  if (template.id === 'dark_sidebar') {
    const sidebarBg = '#1a2332';
    const sidebarText = '#c8d6e5';
    const mainBg = '#ffffff';
    const headingColor = '#1a2332';
    const accentColor = '#2d4a6f';
    const bodyText = '#374151';
    const subText = '#6b7280';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:120px;height:120px;border-radius:50%;object-fit:cover;border:4px solid ${accentColor};margin-bottom:16px;" />` : `<div style="width:120px;height:120px;border-radius:50%;background:${accentColor};display:flex;align-items:center;justify-content:center;font-size:48px;color:#fff;font-weight:700;margin-bottom:16px;">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Poppins',sans-serif;background:#f0f0f0;width:210mm;min-height:297mm;margin:0 auto;}
.cv-container{display:flex;width:100%;min-height:297mm;background:${mainBg};}
.sidebar{width:35%;background:${sidebarBg};color:${sidebarText};padding:36px 24px;display:flex;flex-direction:column;align-items:center;}
.main{width:65%;padding:36px 32px;}
.sidebar h3{color:#fff;font-size:15px;font-weight:600;text-transform:uppercase;letter-spacing:2px;margin:24px 0 12px;width:100%;border-bottom:2px solid ${accentColor};padding-bottom:6px;}
.sidebar p,.sidebar li{font-size:13px;line-height:1.7;color:${sidebarText};}
.sidebar ul{list-style:none;padding:0;}.sidebar li{padding:4px 0;display:flex;align-items:center;gap:8px;}
.sidebar li::before{content:'';width:6px;height:6px;border-radius:50%;background:${accentColor};flex-shrink:0;}
.contact-item{display:flex;align-items:center;gap:10px;font-size:12px;margin:6px 0;color:${sidebarText};}
.main h1{font-size:26px;color:${headingColor};font-weight:700;}
.main .job-title{font-size:14px;color:${accentColor};font-weight:500;margin-top:2px;text-transform:uppercase;letter-spacing:1px;}
.section-title{font-size:16px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:1.5px;margin:28px 0 14px;padding-bottom:8px;border-bottom:3px solid ${accentColor};}
.profile-text{font-size:13px;color:${bodyText};line-height:1.8;}
.exp-item{margin-bottom:18px;padding-left:16px;border-left:3px solid ${accentColor};}
.exp-title{font-size:14px;font-weight:600;color:${headingColor};}
.exp-company{font-size:13px;color:${accentColor};font-weight:500;}
.exp-duration{font-size:12px;color:${subText};margin-top:2px;}
.exp-desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:14px;}
.edu-degree{font-size:14px;font-weight:600;color:${headingColor};}
.edu-school{font-size:12px;color:${subText};}
@media print{body{background:#fff;}.cv-container{box-shadow:none;}}
@page{size:A4;margin:0;}
</style></head><body><div class="cv-container">
<div class="sidebar">
${photoHTML}
<div style="text-align:center;margin-bottom:8px;"><div style="font-size:18px;font-weight:700;color:#fff;">${d.fullName}</div><div style="font-size:12px;color:${accentColor};margin-top:4px;text-transform:uppercase;letter-spacing:1px;">${d.jobTitle}</div></div>
<h3>Contact</h3>
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
${d.skills.length ? `<h3>Skills</h3><ul>${d.skills.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}
${d.languages.length ? `<h3>Languages</h3><ul>${d.languages.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}
${d.hobbies.length ? `<h3>Hobbies</h3><ul>${d.hobbies.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
</div>
<div class="main">
<div class="section-title">PROFILE</div>
<p class="profile-text">${d.summary || 'Experienced professional seeking new opportunities.'}</p>
${d.experience.length ? `<div class="section-title">WORK EXPERIENCE</div>${d.experience.map(e => `<div class="exp-item"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-duration">${e.duration}</div><div class="exp-desc">${e.description}</div></div>`).join('')}` : ''}
${d.education.length ? `<div class="section-title">EDUCATION</div>${d.education.map(e => `<div class="edu-item"><div class="edu-degree">${e.degree}</div><div class="edu-school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.certifications.length ? `<div class="section-title">CERTIFICATIONS</div><ul style="padding-left:18px;">${d.certifications.map(c => `<li style="font-size:13px;color:${bodyText};margin-bottom:4px;">${c}</li>`).join('')}</ul>` : ''}
</div></div></body></html>`;
  }

  if (template.id === 'orange_accent') {
    const accent = '#E8723A';
    const headingColor = '#1f2937';
    const bodyText = '#374151';
    const subText = '#6b7280';
    const photoHTML = hasPhoto ? `<div style="position:relative;width:140px;height:140px;margin:0 auto 20px;"><div style="position:absolute;top:-8px;right:-8px;width:140px;height:140px;border-radius:50%;background:${accent};opacity:0.3;"></div><img src="${photoSrc}" style="width:130px;height:130px;border-radius:50%;object-fit:cover;position:relative;z-index:1;" /></div>` : '';
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Inter',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;padding:32px;}
.header{text-align:center;margin-bottom:24px;}
.name{font-size:28px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:2px;}
.contact-row{display:flex;justify-content:center;gap:16px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:${subText};}
.two-col{display:flex;gap:32px;margin-top:20px;}
.col-left{width:40%;}
.col-right{width:60%;}
h2{font-size:15px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:1px;margin:20px 0 10px;padding-bottom:6px;border-bottom:3px solid ${accent};}
.skill-tag{display:inline-block;background:${accent}15;color:${accent};padding:4px 12px;border-radius:4px;font-size:12px;margin:3px 4px;font-weight:500;}
.exp-block{margin-bottom:16px;}.exp-block .title{font-size:14px;font-weight:600;color:${headingColor};}
.exp-block .company{font-size:12px;color:${accent};font-weight:500;}
.exp-block .desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-block{margin-bottom:12px;}.edu-block .degree{font-size:14px;font-weight:600;color:${headingColor};}
.edu-block .school{font-size:12px;color:${subText};}
@media print{body{background:#fff;}}@page{size:A4;margin:15mm;}
</style></head><body><div class="page">
<div class="header">
${photoHTML}
<div class="name">${d.fullName}</div>
<div style="font-size:14px;color:${accent};font-weight:500;margin-top:4px;">${d.jobTitle}</div>
<div class="contact-row">
${d.phone ? `<span>${d.phone}</span>` : ''}${d.email ? `<span>${d.email}</span>` : ''}${d.location ? `<span>${d.location}</span>` : ''}${d.website ? `<span>${d.website}</span>` : ''}
</div></div>
<div class="two-col">
<div class="col-left">
${d.summary ? `<h2>Summary</h2><p style="font-size:12px;line-height:1.7;color:${bodyText};">${d.summary}</p>` : ''}
${d.skills.length ? `<h2>Skills</h2><div>${d.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>` : ''}
${d.languages.length ? `<h2>Languages</h2><ul style="padding-left:18px;">${d.languages.map(l => `<li style="font-size:12px;margin-bottom:4px;">${l}</li>`).join('')}</ul>` : ''}
${d.hobbies.length ? `<h2>Hobbies</h2><ul style="padding-left:18px;">${d.hobbies.map(h => `<li style="font-size:12px;margin-bottom:4px;">${h}</li>`).join('')}</ul>` : ''}
</div>
<div class="col-right">
${d.experience.length ? `<h2>Experience</h2>${d.experience.map(e => `<div class="exp-block"><div class="title">${e.position}</div><div class="company">${e.company} | ${e.duration}</div><div class="desc">${e.description}</div></div>`).join('')}` : ''}
${d.education.length ? `<h2>Education</h2>${d.education.map(e => `<div class="edu-block"><div class="degree">${e.degree}</div><div class="school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.certifications.length ? `<h2>Certifications</h2><ul style="padding-left:18px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;">${c}</li>`).join('')}</ul>` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'clean_minimal') {
    const headingColor = '#1f2937';
    const bodyText = '#374151';
    const subText = '#6b7280';
    const lineColor = '#e5e7eb';
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Inter',sans-serif;background:#fff;color:${bodyText};line-height:1.6;width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;padding:40px 48px;}
.header{margin-bottom:24px;padding-bottom:18px;border-bottom:2px solid ${headingColor};}
.name{font-size:32px;font-weight:800;color:${headingColor};text-transform:uppercase;letter-spacing:3px;}
.job-title{font-size:14px;color:${subText};font-weight:500;text-transform:uppercase;letter-spacing:2px;margin-top:4px;}
.contact-row{display:flex;gap:20px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:${subText};}
h2{font-size:15px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:2px;margin:28px 0 14px;padding-bottom:8px;border-bottom:1px solid ${lineColor};}
.exp-item{margin-bottom:18px;}.exp-item .title{font-size:14px;font-weight:700;color:${headingColor};}
.exp-item .meta{font-size:12px;color:${subText};margin-top:2px;}
.exp-item .desc{font-size:13px;color:${bodyText};margin-top:6px;line-height:1.7;}
.edu-item{margin-bottom:14px;}.edu-item .degree{font-size:14px;font-weight:600;color:${headingColor};}
.edu-item .meta{font-size:12px;color:${subText};}
.skill-list{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;}
.skill-tag{background:#f3f4f6;color:${headingColor};padding:5px 14px;border-radius:4px;font-size:12px;font-weight:500;}
@media print{body{background:#fff;}}@page{size:A4;margin:15mm;}
</style></head><body><div class="page">
<div class="header">
<div class="name">${d.fullName}</div>
<div class="job-title">${d.jobTitle}</div>
<div class="contact-row">
${d.phone ? `<span>${d.phone}</span>` : ''}${d.email ? `<span>${d.email}</span>` : ''}${d.location ? `<span>${d.location}</span>` : ''}${d.website ? `<span>${d.website}</span>` : ''}
</div></div>
${d.summary ? `<h2>About Me</h2><p style="font-size:13px;color:${bodyText};line-height:1.8;">${d.summary}</p>` : ''}
${d.education.length ? `<h2>Education</h2>${d.education.map(e => `<div class="edu-item"><div class="degree">${e.degree}</div><div class="meta">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.experience.length ? `<h2>Work Experience</h2>${d.experience.map(e => `<div class="exp-item"><div class="title">${e.position}</div><div class="meta">${e.company} | ${e.duration}</div><div class="desc">${e.description}</div></div>`).join('')}` : ''}
${d.skills.length ? `<h2>Skills</h2><div class="skill-list">${d.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>` : ''}
${d.languages.length ? `<h2>Languages</h2><div class="skill-list">${d.languages.map(l => `<span class="skill-tag">${l}</span>`).join('')}</div>` : ''}
${d.hobbies.length ? `<h2>Hobbies</h2><div class="skill-list">${d.hobbies.map(h => `<span class="skill-tag">${h}</span>`).join('')}</div>` : ''}
${d.certifications.length ? `<h2>Certifications</h2><ul style="padding-left:20px;">${d.certifications.map(c => `<li style="font-size:13px;margin-bottom:4px;">${c}</li>`).join('')}</ul>` : ''}
</div></body></html>`;
  }

  if (template.id === 'orange_educator') {
    const accent = '#E65100';
    const accent2 = '#FF8F00';
    const headingColor = '#1f2937';
    const bodyText = '#374151';
    const subText = '#6b7280';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:130px;height:130px;border-radius:12px;object-fit:cover;border:4px solid ${accent};margin-bottom:16px;" />` : `<div style="width:130px;height:130px;border-radius:12px;background:linear-gradient(135deg,${accent},${accent2});display:flex;align-items:center;justify-content:center;font-size:48px;color:#fff;font-weight:700;margin-bottom:16px;">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Poppins',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;}
.cv-container{display:flex;width:100%;min-height:297mm;}
.sidebar{width:38%;background:#f8f9fa;padding:36px 24px;}
.main{width:62%;padding:36px 28px;}
.sidebar h3{font-size:14px;font-weight:700;color:${accent};text-transform:uppercase;letter-spacing:1.5px;margin:22px 0 10px;}
.sidebar li{font-size:12px;line-height:1.8;color:${bodyText};padding:2px 0;}
.sidebar ul{list-style:none;padding:0;}.sidebar li::before{content:'- ';color:${accent};font-weight:700;}
.contact-item{font-size:12px;margin:5px 0;color:${bodyText};}
.main .name{font-size:28px;font-weight:800;color:${headingColor};text-transform:uppercase;letter-spacing:2px;}
.main .job-title{font-size:13px;color:${accent};font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-top:2px;}
.section-title{font-size:15px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:1.5px;margin:26px 0 12px;padding-bottom:6px;border-bottom:3px solid ${accent};}
.exp-item{margin-bottom:16px;}.exp-item .title{font-size:14px;font-weight:600;color:${headingColor};}
.exp-item .company{font-size:12px;color:${accent};font-weight:500;}
.exp-item .desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:14px;}.edu-item .degree{font-size:14px;font-weight:600;color:${headingColor};}
.edu-item .school{font-size:12px;color:${subText};}
@media print{body{background:#fff;}}@page{size:A4;margin:0;}
</style></head><body><div class="cv-container">
<div class="sidebar">
${photoHTML}
<h3>Contact</h3>
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.skills.length ? `<h3>Areas of Expertise</h3><ul>${d.skills.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}
${d.languages.length ? `<h3>Languages</h3><ul>${d.languages.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}
${d.hobbies.length ? `<h3>Hobbies</h3><ul>${d.hobbies.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
</div>
<div class="main">
<div class="name">${d.fullName}</div>
<div class="job-title">${d.jobTitle}</div>
${d.summary ? `<div class="section-title">Professional Profile</div><p style="font-size:12px;line-height:1.8;color:${bodyText};">${d.summary}</p>` : ''}
${d.experience.length ? `<div class="section-title">Work Experience</div>${d.experience.map(e => `<div class="exp-item"><div class="title">${e.position}</div><div class="company">${e.company} | ${e.duration}</div><div class="desc">${e.description}</div></div>`).join('')}` : ''}
${d.education.length ? `<div class="section-title">Academic History</div>${d.education.map(e => `<div class="edu-item"><div class="degree">${e.degree}</div><div class="school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.certifications.length ? `<div class="section-title">Certifications</div><ul style="padding-left:18px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;">${c}</li>`).join('')}</ul>` : ''}
</div></div></body></html>`;
  }

  if (template.id === 'brand_strategist') {
    const accent = '#F4A896';
    const accent2 = '#FCD5CE';
    const headingColor = '#2d2d2d';
    const bodyText = '#444444';
    const subText = '#777777';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:140px;height:140px;border-radius:50%;object-fit:cover;border:4px solid ${accent2};" />` : `<div style="width:140px;height:140px;border-radius:50%;background:${accent2};display:flex;align-items:center;justify-content:center;font-size:52px;color:${accent};font-weight:700;">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Inter',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;position:relative;overflow:hidden;}
.page{width:100%;padding:40px 44px;position:relative;}
.blob1{position:absolute;top:-40px;right:-40px;width:200px;height:200px;border-radius:50%;background:${accent2};opacity:0.5;}
.blob2{position:absolute;bottom:-60px;left:-60px;width:250px;height:250px;border-radius:50%;background:${accent2};opacity:0.4;}
.blob3{position:absolute;top:40%;right:-30px;width:120px;height:120px;border-radius:50%;background:${accent};opacity:0.15;}
.header{display:flex;gap:28px;align-items:center;margin-bottom:30px;position:relative;z-index:1;}
.name{font-family:'Playfair Display',serif;font-size:32px;font-weight:700;color:${headingColor};}
.job-title{font-size:14px;color:${accent};font-weight:500;text-transform:uppercase;letter-spacing:2px;margin-top:4px;}
.two-col{display:flex;gap:36px;position:relative;z-index:1;}
.col-left{width:38%;}.col-right{width:62%;}
h2{font-family:'Playfair Display',serif;font-size:15px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:1.5px;margin:24px 0 10px;padding-bottom:6px;border-bottom:2px solid ${accent};}
.contact-item{font-size:12px;margin:6px 0;color:${bodyText};display:flex;align-items:center;gap:8px;}
.exp-item{margin-bottom:16px;}.exp-title{font-size:14px;font-weight:600;color:${headingColor};}.exp-company{font-size:12px;color:${accent};font-weight:500;}.exp-duration{font-size:11px;color:${subText};}.exp-desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:12px;}.edu-degree{font-size:13px;font-weight:600;color:${headingColor};}.edu-school{font-size:12px;color:${subText};}
.skill-tag{display:inline-block;background:${accent2};color:${headingColor};padding:4px 12px;border-radius:20px;font-size:11px;margin:3px 4px;font-weight:500;}
@media print{body{background:#fff;}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="blob1"></div><div class="blob2"></div><div class="blob3"></div>
<div class="header">
${photoHTML}
<div><div class="name">${d.fullName}</div><div class="job-title">${d.jobTitle}</div></div>
</div>
<div class="two-col">
<div class="col-left">
<h2>Contact</h2>
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
${d.education.length ? `<h2>Education</h2>${d.education.map(e => `<div class="edu-item"><div class="edu-degree">${e.degree}</div><div class="edu-school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.skills.length ? `<h2>Expertise</h2><div>${d.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>` : ''}
${d.languages.length ? `<h2>Languages</h2><div>${d.languages.map(l => `<span class="skill-tag">${l}</span>`).join('')}</div>` : ''}
</div>
<div class="col-right">
${d.summary ? `<h2>Profile</h2><p style="font-size:12px;line-height:1.8;color:${bodyText};">${d.summary}</p>` : ''}
${d.experience.length ? `<h2>Work Experience</h2>${d.experience.map(e => `<div class="exp-item"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-duration">${e.duration}</div><div class="exp-desc">${e.description}</div></div>`).join('')}` : ''}
${d.certifications.length ? `<h2>Reference</h2><ul style="padding-left:18px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;">${c}</li>`).join('')}</ul>` : ''}
${d.hobbies.length ? `<h2>Hobbies</h2><div>${d.hobbies.map(h => `<span class="skill-tag">${h}</span>`).join('')}</div>` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'ui_ux_designer') {
    const sidebarBg = '#2C3E50';
    const sidebarBg2 = '#34495E';
    const sidebarText = '#bdc3c7';
    const headingColor = '#2C3E50';
    const bodyText = '#374151';
    const subText = '#6b7280';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:120px;height:120px;border-radius:50%;object-fit:cover;border:4px solid #fff;margin-bottom:16px;" />` : `<div style="width:120px;height:120px;border-radius:50%;background:${sidebarBg2};display:flex;align-items:center;justify-content:center;font-size:48px;color:#fff;font-weight:700;border:4px solid #fff;margin-bottom:16px;">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Poppins',sans-serif;background:#f0f0f0;width:210mm;min-height:297mm;margin:0 auto;}
.cv-container{display:flex;width:100%;min-height:297mm;background:#fff;}
.sidebar{width:36%;background:${sidebarBg};color:${sidebarText};padding:0;display:flex;flex-direction:column;}
.sidebar-header{background:${sidebarBg};padding:36px 24px 24px;text-align:center;border-bottom:2px solid ${sidebarBg2};}
.sidebar-body{padding:20px 24px;flex:1;}
.main{width:64%;padding:36px 32px;}
.sidebar h3{color:#ecf0f1;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:2px;margin:20px 0 10px;padding-bottom:6px;border-bottom:1px solid ${sidebarBg2};}
.sidebar p,.sidebar li{font-size:12px;line-height:1.7;color:${sidebarText};}
.sidebar ul{list-style:none;padding:0;}.sidebar li{padding:4px 0;}
.sidebar li::before{content:'▸ ';color:#ecf0f1;}
.contact-item{display:flex;align-items:center;gap:8px;font-size:11px;margin:6px 0;color:${sidebarText};}
.name-box{border:2px solid #fff;display:inline-block;padding:8px 20px;margin-bottom:8px;}
.name-box .name{font-size:20px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:3px;}
.job-title{font-size:12px;color:#ecf0f1;text-transform:uppercase;letter-spacing:1px;margin-top:4px;}
.main h1{font-size:22px;color:${headingColor};font-weight:700;}
.section-title{font-size:15px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:1.5px;margin:26px 0 12px;padding-bottom:6px;border-bottom:3px solid ${sidebarBg};}
.profile-text{font-size:12px;color:${bodyText};line-height:1.8;}
.exp-item{margin-bottom:16px;padding-left:14px;border-left:3px solid ${sidebarBg};}
.exp-title{font-size:14px;font-weight:600;color:${headingColor};}
.exp-company{font-size:12px;color:${sidebarBg2};font-weight:500;}
.exp-duration{font-size:11px;color:${subText};margin-top:2px;}
.exp-desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:12px;}.edu-degree{font-size:13px;font-weight:600;color:#ecf0f1;}.edu-school{font-size:11px;color:${sidebarText};}
@media print{body{background:#fff;}.cv-container{box-shadow:none;}}@page{size:A4;margin:0;}
</style></head><body><div class="cv-container">
<div class="sidebar">
<div class="sidebar-header">
${photoHTML}
<div class="name-box"><div class="name">${d.fullName}</div></div>
<div class="job-title">${d.jobTitle}</div>
</div>
<div class="sidebar-body">
<h3>Contact</h3>
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
${d.education.length ? `<h3>Education</h3>${d.education.map(e => `<div class="edu-item"><div class="edu-degree">${e.degree}</div><div class="edu-school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.skills.length ? `<h3>Skills</h3><ul>${d.skills.map(s => `<li>${s}</li>`).join('')}</ul>` : ''}
${d.languages.length ? `<h3>Languages</h3><ul>${d.languages.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}
</div></div>
<div class="main">
${d.summary ? `<div class="section-title">Profile</div><p class="profile-text">${d.summary}</p>` : ''}
${d.experience.length ? `<div class="section-title">Work Experience</div>${d.experience.map(e => `<div class="exp-item"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-duration">${e.duration}</div><div class="exp-desc">${e.description}</div></div>`).join('')}` : ''}
${d.certifications.length ? `<div class="section-title">Certifications</div><ul style="padding-left:18px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;color:${bodyText};">${c}</li>`).join('')}</ul>` : ''}
${d.hobbies.length ? `<div class="section-title">Hobbies</div><ul style="padding-left:18px;">${d.hobbies.map(h => `<li style="font-size:12px;margin-bottom:4px;color:${bodyText};">${h}</li>`).join('')}</ul>` : ''}
</div></div></body></html>`;
  }

  if (template.id === 'graphic_designer_bw') {
    const black = '#1a1a1a';
    const darkGray = '#333333';
    const bodyText = '#444444';
    const subText = '#777777';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:160px;height:200px;object-fit:cover;" />` : `<div style="width:160px;height:200px;background:${darkGray};display:flex;align-items:center;justify-content:center;font-size:64px;color:#fff;font-weight:700;">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Inter',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;min-height:297mm;position:relative;}
.top-section{display:flex;min-height:240px;}
.left-strip{width:40px;background:${black};}
.photo-area{width:160px;background:#eee;}
.header-info{flex:1;padding:32px 28px;display:flex;flex-direction:column;justify-content:center;}
.name{font-size:30px;font-weight:900;color:${black};text-transform:uppercase;letter-spacing:3px;line-height:1.1;}
.job-title{font-size:13px;color:${subText};font-weight:500;text-transform:uppercase;letter-spacing:2px;margin-top:8px;}
.contact-row{display:flex;flex-wrap:wrap;gap:14px;margin-top:14px;font-size:11px;color:${subText};}
.content{display:flex;padding:0;}
.content-left{width:40px;background:${black};display:flex;align-items:flex-start;justify-content:center;padding-top:30px;position:relative;}
.vertical-text{writing-mode:vertical-rl;text-orientation:mixed;transform:rotate(180deg);color:#fff;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:4px;}
.content-main{flex:1;padding:28px 32px;}
.exp-item{display:flex;gap:16px;margin-bottom:18px;}
.year-box{background:${black};color:#fff;padding:6px 12px;font-size:11px;font-weight:700;white-space:nowrap;height:fit-content;}
.exp-details{flex:1;}.exp-title{font-size:14px;font-weight:700;color:${black};}.exp-company{font-size:12px;color:${subText};font-weight:500;margin-top:2px;}.exp-desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.bottom-section{display:flex;gap:0;border-top:3px solid ${black};margin-top:20px;}
.bottom-col{flex:1;padding:20px 24px;}.bottom-col:not(:last-child){border-right:1px solid #ddd;}
.bottom-col h3{font-size:13px;font-weight:800;color:${black};text-transform:uppercase;letter-spacing:1.5px;margin-bottom:10px;}
.bottom-col p,.bottom-col li{font-size:12px;line-height:1.7;color:${bodyText};}
.bottom-col ul{list-style:none;padding:0;}.bottom-col li{padding:2px 0;}
@media print{body{background:#fff;}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="top-section">
<div class="left-strip"></div>
<div class="photo-area">${photoHTML}</div>
<div class="header-info">
<div class="name">${d.fullName}</div>
<div class="job-title">${d.jobTitle}</div>
<div class="contact-row">
${d.phone ? `<span>${d.phone}</span>` : ''}${d.email ? `<span>${d.email}</span>` : ''}${d.location ? `<span>${d.location}</span>` : ''}${d.website ? `<span>${d.website}</span>` : ''}
</div></div></div>
<div class="content">
<div class="content-left"><span class="vertical-text">Experience</span></div>
<div class="content-main">
${d.experience.length ? d.experience.map(e => `<div class="exp-item"><div class="year-box">${e.duration}</div><div class="exp-details"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-desc">${e.description}</div></div></div>`).join('') : ''}
</div></div>
<div class="bottom-section">
<div class="bottom-col">
<h3>Profile</h3>
<p>${d.summary || ''}</p>
</div>
<div class="bottom-col">
<h3>Education</h3>
${d.education.map(e => `<p><strong>${e.degree}</strong><br/>${e.institution} | ${e.year}</p>`).join('')}
</div>
<div class="bottom-col">
<h3>Expertise</h3>
<ul>${d.skills.map(s => `<li>${s}</li>`).join('')}</ul>
${d.languages.length ? `<h3 style="margin-top:12px;">Languages</h3><ul>${d.languages.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'cover_letter') {
    const black = '#1a1a1a';
    const bodyText = '#444444';
    const subText = '#777777';
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Inter',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;}
.page{display:flex;width:100%;min-height:297mm;}
.left-strip{width:50px;background:${black};}
.content{flex:1;padding:48px 40px;display:flex;flex-direction:column;}
.header{margin-bottom:36px;}
.name{font-size:30px;font-weight:900;color:${black};text-transform:uppercase;letter-spacing:3px;}
.job-title{font-size:13px;color:${subText};font-weight:500;text-transform:uppercase;letter-spacing:2px;margin-top:6px;}
.contact-row{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;font-size:11px;color:${subText};}
.divider{width:100%;height:3px;background:${black};margin:20px 0;}
.letter-body{flex:1;padding:20px 0;}
.letter-body p{font-size:13px;line-height:2;color:${bodyText};margin-bottom:16px;}
.greeting{font-size:14px;font-weight:600;color:${black};margin-bottom:16px;}
.closing{margin-top:28px;}.closing .sign-name{font-size:16px;font-weight:700;color:${black};margin-top:12px;}
.footer{margin-top:auto;padding-top:28px;border-top:2px solid #eee;display:flex;gap:24px;font-size:11px;color:${subText};}
@media print{body{background:#fff;}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="left-strip"></div>
<div class="content">
<div class="header">
<div class="name">${d.fullName}</div>
<div class="job-title">${d.jobTitle}</div>
<div class="contact-row">
${d.phone ? `<span>${d.phone}</span>` : ''}${d.email ? `<span>${d.email}</span>` : ''}${d.location ? `<span>${d.location}</span>` : ''}${d.website ? `<span>${d.website}</span>` : ''}
</div></div>
<div class="divider"></div>
<div class="letter-body">
<div class="greeting">Dear Hiring Manager,</div>
<p>${d.summary || 'I am writing to express my interest in this position. With my background and skills, I am confident I would be a valuable addition to your team.'}</p>
${d.experience.length ? `<p>In my role as ${d.experience[0].position} at ${d.experience[0].company}, ${d.experience[0].description}</p>` : ''}
${d.skills.length ? `<p>My key skills include ${d.skills.join(', ')}.</p>` : ''}
<p>I look forward to the opportunity to discuss how my experience and skills can contribute to your organization. Thank you for your time and consideration.</p>
<div class="closing">
<p>Sincerely,</p>
<div class="sign-name">${d.fullName}</div>
</div></div>
<div class="footer">
${d.phone ? `<span>${d.phone}</span>` : ''}${d.email ? `<span>${d.email}</span>` : ''}${d.location ? `<span>${d.location}</span>` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'web_developer_dark') {
    const bgColor = '#1a2332';
    const teal = '#2dd4bf';
    const darkPanel = '#1e293b';
    const lightText = '#e2e8f0';
    const subText = '#94a3b8';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:120px;height:120px;border-radius:12px;object-fit:cover;border:3px solid ${teal};" />` : `<div style="width:120px;height:120px;border-radius:12px;background:${darkPanel};display:flex;align-items:center;justify-content:center;font-size:48px;color:${teal};font-weight:700;border:3px solid ${teal};">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Poppins',sans-serif;background:${bgColor};color:${lightText};width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;min-height:297mm;background:${bgColor};padding:36px 32px;}
.header{display:flex;gap:24px;align-items:center;margin-bottom:28px;}
.header-info{flex:1;}.name{font-size:28px;font-weight:700;color:#fff;}.job-title{font-size:13px;color:${teal};font-weight:500;text-transform:uppercase;letter-spacing:1.5px;margin-top:4px;}
h2{font-size:14px;font-weight:700;color:${teal};text-transform:uppercase;letter-spacing:2px;margin:24px 0 12px;padding-bottom:6px;border-bottom:2px solid ${teal}30;}
.two-col{display:flex;gap:28px;}.col-left{width:42%;}.col-right{width:58%;}
.info-card{background:${darkPanel};border-radius:10px;padding:16px;margin-bottom:12px;}
.contact-item{font-size:12px;margin:6px 0;color:${subText};display:flex;align-items:center;gap:8px;}
.exp-item{background:${darkPanel};border-radius:8px;padding:14px;margin-bottom:10px;border-left:3px solid ${teal};}
.exp-title{font-size:14px;font-weight:600;color:#fff;}.exp-company{font-size:12px;color:${teal};font-weight:500;}.exp-duration{font-size:11px;color:${subText};}.exp-desc{font-size:12px;color:${lightText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:12px;}.edu-degree{font-size:13px;font-weight:600;color:#fff;}.edu-school{font-size:11px;color:${subText};}
.skill-tag{display:inline-block;background:${teal}20;color:${teal};padding:4px 12px;border-radius:4px;font-size:11px;margin:3px 4px;font-weight:500;border:1px solid ${teal}40;}
.qr-area{background:${darkPanel};border-radius:8px;padding:16px;text-align:center;margin-top:12px;}
.qr-placeholder{width:80px;height:80px;background:${teal}15;border-radius:8px;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:10px;color:${subText};}
@media print{body{background:${bgColor};}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="header">
${photoHTML}
<div class="header-info"><div class="name">${d.fullName}</div><div class="job-title">${d.jobTitle}</div></div>
</div>
${d.summary ? `<div class="info-card"><p style="font-size:12px;line-height:1.8;color:${lightText};">${d.summary}</p></div>` : ''}
<div class="two-col">
<div class="col-left">
<h2>Contact Info</h2>
<div class="info-card">
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
</div>
${d.education.length ? `<h2>Education</h2>${d.education.map(e => `<div class="info-card"><div class="edu-degree">${e.degree}</div><div class="edu-school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.skills.length ? `<h2>Skills</h2><div>${d.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>` : ''}
${d.languages.length ? `<h2>Languages</h2><div>${d.languages.map(l => `<span class="skill-tag">${l}</span>`).join('')}</div>` : ''}
<div class="qr-area"><div class="qr-placeholder">QR Code</div><div style="font-size:10px;color:${subText};margin-top:6px;">Scan for portfolio</div></div>
</div>
<div class="col-right">
<h2>Work Experience</h2>
${d.experience.length ? d.experience.map(e => `<div class="exp-item"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-duration">${e.duration}</div><div class="exp-desc">${e.description}</div></div>`).join('') : ''}
${d.certifications.length ? `<h2>Certifications</h2><div class="info-card"><ul style="padding-left:16px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;">${c}</li>`).join('')}</ul></div>` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'marketing_manager') {
    const olive = '#2d3b2d';
    const green = '#4a6741';
    const lightGreen = '#5a7d50';
    const bodyText = '#374151';
    const subText = '#6b7280';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:130px;height:130px;border-radius:50%;object-fit:cover;border:4px solid #fff;box-shadow:0 4px 20px rgba(0,0,0,0.2);" />` : `<div style="width:130px;height:130px;border-radius:50%;background:${green};display:flex;align-items:center;justify-content:center;font-size:52px;color:#fff;font-weight:700;border:4px solid #fff;box-shadow:0 4px 20px rgba(0,0,0,0.2);">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Poppins',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;min-height:297mm;position:relative;overflow:hidden;}
.geo-shapes{position:absolute;top:0;left:0;width:220px;height:220px;}
.geo1{position:absolute;top:0;left:0;width:180px;height:180px;background:${olive};clip-path:polygon(0 0,100% 0,0 100%);}
.geo2{position:absolute;top:20px;left:20px;width:120px;height:120px;background:${green};clip-path:polygon(0 0,100% 0,0 100%);opacity:0.7;}
.header{position:relative;z-index:1;display:flex;align-items:center;gap:24px;padding:36px 32px 24px 200px;}
.name{font-size:28px;font-weight:800;color:${olive};text-transform:uppercase;letter-spacing:2px;}
.job-title{font-size:13px;color:${green};font-weight:500;text-transform:uppercase;letter-spacing:1.5px;margin-top:4px;}
.photo-area{position:absolute;top:36px;left:56px;z-index:2;}
.cv-body{display:flex;gap:0;padding:0 32px 32px;}
.sidebar{width:35%;padding-right:24px;}
.main-content{width:65%;padding-left:24px;border-left:2px solid ${green}20;}
h3{font-size:13px;font-weight:700;color:${olive};text-transform:uppercase;letter-spacing:1.5px;margin:22px 0 10px;padding-bottom:6px;border-bottom:2px solid ${green};}
.contact-item{font-size:12px;margin:6px 0;color:${bodyText};}
.skill-bar{margin:6px 0;}.skill-name{font-size:12px;color:${bodyText};margin-bottom:3px;}.skill-track{height:6px;background:#e5e7eb;border-radius:3px;}.skill-fill{height:6px;background:${green};border-radius:3px;}
.exp-item{margin-bottom:18px;padding-left:14px;border-left:3px solid ${green};}
.exp-title{font-size:14px;font-weight:600;color:${olive};}.exp-company{font-size:12px;color:${green};font-weight:500;}.exp-duration{font-size:11px;color:${subText};}.exp-desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:12px;}.edu-degree{font-size:13px;font-weight:600;color:${olive};}.edu-school{font-size:11px;color:${subText};}
.section-title{font-size:15px;font-weight:700;color:${olive};text-transform:uppercase;letter-spacing:1.5px;margin:24px 0 12px;padding-bottom:6px;border-bottom:2px solid ${green};}
@media print{body{background:#fff;}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="geo-shapes"><div class="geo1"></div><div class="geo2"></div></div>
<div class="photo-area">${photoHTML}</div>
<div class="header">
<div><div class="name">${d.fullName}</div><div class="job-title">${d.jobTitle}</div></div>
</div>
<div class="cv-body">
<div class="sidebar">
<h3>Contact</h3>
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
${d.education.length ? `<h3>Education</h3>${d.education.map(e => `<div class="edu-item"><div class="edu-degree">${e.degree}</div><div class="edu-school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.skills.length ? `<h3>Skills</h3>${d.skills.map((s, i) => `<div class="skill-bar"><div class="skill-name">${s}</div><div class="skill-track"><div class="skill-fill" style="width:${85 - i * 8}%;"></div></div></div>`).join('')}` : ''}
${d.languages.length ? `<h3>Languages</h3><ul style="list-style:none;padding:0;">${d.languages.map(l => `<li style="font-size:12px;padding:3px 0;color:${bodyText};">${l}</li>`).join('')}</ul>` : ''}
</div>
<div class="main-content">
${d.summary ? `<div class="section-title">Profile</div><p style="font-size:12px;line-height:1.8;color:${bodyText};">${d.summary}</p>` : ''}
${d.experience.length ? `<div class="section-title">Work Experience</div>${d.experience.map(e => `<div class="exp-item"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-duration">${e.duration}</div><div class="exp-desc">${e.description}</div></div>`).join('')}` : ''}
${d.certifications.length ? `<div class="section-title">Reference</div><ul style="padding-left:18px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;">${c}</li>`).join('')}</ul>` : ''}
${d.hobbies.length ? `<div class="section-title">Hobbies</div><ul style="padding-left:18px;">${d.hobbies.map(h => `<li style="font-size:12px;margin-bottom:4px;">${h}</li>`).join('')}</ul>` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'software_engineer') {
    const navy = '#1a2332';
    const yellow = '#f59e0b';
    const yellowLight = '#fef3c7';
    const bodyText = '#374151';
    const subText = '#6b7280';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:120px;height:120px;border-radius:12px;object-fit:cover;border:3px solid ${yellow};" />` : `<div style="width:120px;height:120px;border-radius:12px;background:${navy};display:flex;align-items:center;justify-content:center;font-size:48px;color:${yellow};font-weight:700;border:3px solid ${yellow};">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Poppins',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;min-height:297mm;position:relative;overflow:hidden;}
.geo-top{position:absolute;top:0;left:0;width:100%;height:120px;background:${navy};clip-path:polygon(0 0,100% 0,100% 60%,0 100%);}
.geo-accent{position:absolute;top:0;right:0;width:300px;height:100px;background:${yellow};clip-path:polygon(30% 0,100% 0,100% 100%,0 100%);opacity:0.9;}
.header{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:flex-start;padding:28px 32px;}
.header-left{max-width:55%;}
.name{font-size:26px;font-weight:800;color:#fff;text-transform:uppercase;letter-spacing:2px;}
.job-title{font-size:12px;color:${yellow};font-weight:500;text-transform:uppercase;letter-spacing:1.5px;margin-top:4px;}
.photo-right{position:relative;z-index:2;}
.cv-body{display:flex;gap:0;padding:20px 0 0;min-height:calc(297mm - 140px);}
.col-left{width:60%;padding:0 28px 32px 32px;}
.col-right{width:40%;background:${yellowLight};padding:28px 24px 32px;border-left:3px solid ${yellow};}
h2{font-size:14px;font-weight:700;color:${navy};text-transform:uppercase;letter-spacing:1.5px;margin:22px 0 10px;padding-bottom:6px;border-bottom:2px solid ${yellow};}
h2.right-h2{color:${navy};border-bottom-color:${navy};}
.about-text{font-size:12px;line-height:1.8;color:${bodyText};margin-bottom:8px;}
.exp-item{margin-bottom:16px;padding-left:14px;border-left:3px solid ${yellow};}
.exp-title{font-size:14px;font-weight:600;color:${navy};}.exp-company{font-size:12px;color:${yellow};font-weight:600;}.exp-duration{font-size:11px;color:${subText};}.exp-desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:14px;}.edu-degree{font-size:13px;font-weight:600;color:${navy};}.edu-school{font-size:11px;color:${subText};}
.contact-item{font-size:12px;margin:6px 0;color:${bodyText};}
.skill-tag{display:inline-block;background:${yellow}25;color:${navy};padding:4px 10px;border-radius:4px;font-size:11px;margin:3px 3px;font-weight:500;border:1px solid ${yellow}50;}
@media print{body{background:#fff;}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="geo-top"></div>
<div class="geo-accent"></div>
<div class="header">
<div class="header-left"><div class="name">${d.fullName}</div><div class="job-title">${d.jobTitle}</div></div>
<div class="photo-right">${photoHTML}</div>
</div>
<div class="cv-body">
<div class="col-left">
${d.summary ? `<h2>About Me</h2><p class="about-text">${d.summary}</p>` : ''}
${d.education.length ? `<h2>Education</h2>${d.education.map(e => `<div class="edu-item"><div class="edu-degree">${e.degree}</div><div class="edu-school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.experience.length ? `<h2>Work Experience</h2>${d.experience.map(e => `<div class="exp-item"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-duration">${e.duration}</div><div class="exp-desc">${e.description}</div></div>`).join('')}` : ''}
${d.hobbies.length ? `<h2>Hobbies</h2><div>${d.hobbies.map(h => `<span class="skill-tag">${h}</span>`).join('')}</div>` : ''}
</div>
<div class="col-right">
<h2 class="right-h2">Contact</h2>
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
${d.skills.length ? `<h2 class="right-h2">Skills</h2><div>${d.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>` : ''}
${d.certifications.length ? `<h2 class="right-h2">Certifications</h2><ul style="padding-left:16px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;color:${bodyText};">${c}</li>`).join('')}</ul>` : ''}
${d.languages.length ? `<h2 class="right-h2">Languages</h2><ul style="list-style:none;padding:0;">${d.languages.map(l => `<li style="font-size:12px;padding:3px 0;color:${bodyText};">${l}</li>`).join('')}</ul>` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'marketing_pro_yellow') {
    const navy = '#1a2332';
    const gold = '#d4a017';
    const darkPanel = '#1e293b';
    const lightText = '#e2e8f0';
    const subText = '#94a3b8';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:130px;height:130px;border-radius:50%;object-fit:cover;border:4px solid ${gold};" />` : `<div style="width:130px;height:130px;border-radius:50%;background:${darkPanel};display:flex;align-items:center;justify-content:center;font-size:52px;color:${gold};font-weight:700;border:4px solid ${gold};">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Poppins',sans-serif;background:${navy};color:${lightText};width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;min-height:297mm;background:${navy};position:relative;overflow:hidden;}
.geo1{position:absolute;top:0;right:0;width:250px;height:250px;background:${gold};clip-path:polygon(50% 0,100% 0,100% 100%);opacity:0.15;}
.geo2{position:absolute;bottom:0;left:0;width:200px;height:200px;background:${gold};clip-path:polygon(0 50%,0 100%,100% 100%);opacity:0.1;}
.header{position:relative;z-index:1;text-align:center;padding:40px 32px 20px;}
.name{font-size:32px;font-weight:800;color:#fff;text-transform:uppercase;letter-spacing:4px;}
.job-title{font-size:14px;color:${gold};font-weight:500;text-transform:uppercase;letter-spacing:2px;margin-top:6px;}
.photo-center{margin:20px auto 0;}
.cv-body{display:flex;gap:0;padding:24px 32px 32px;position:relative;z-index:1;}
.main-col{width:62%;padding-right:28px;}
.side-col{width:38%;padding-left:24px;border-left:2px solid ${gold}30;}
h2{font-size:14px;font-weight:700;color:${gold};text-transform:uppercase;letter-spacing:2px;margin:22px 0 12px;padding-bottom:6px;border-bottom:1px solid ${gold}30;}
h2.side{color:${gold};}
.profile-text{font-size:12px;line-height:1.8;color:${lightText};padding-left:14px;border-left:3px solid ${gold};}
.exp-item{margin-bottom:16px;position:relative;padding-left:20px;}
.exp-item::before{content:'';position:absolute;left:0;top:6px;width:10px;height:10px;border-radius:50%;background:${gold};}
.exp-title{font-size:14px;font-weight:600;color:#fff;}.exp-company{font-size:12px;color:${gold};font-weight:500;}.exp-duration{font-size:11px;color:${subText};}.exp-desc{font-size:12px;color:${lightText};margin-top:4px;line-height:1.6;}
.contact-item{font-size:12px;margin:6px 0;color:${subText};}
.skill-item{font-size:12px;padding:4px 0;color:${lightText};}
.lang-item{font-size:12px;padding:4px 0;color:${lightText};}
@media print{body{background:${navy};}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="geo1"></div><div class="geo2"></div>
<div class="header">
<div class="photo-center">${photoHTML}</div>
<div class="name">${d.fullName}</div>
<div class="job-title">${d.jobTitle}</div>
</div>
<div class="cv-body">
<div class="main-col">
${d.summary ? `<h2>Profile</h2><p class="profile-text">${d.summary}</p>` : ''}
${d.experience.length ? `<h2>Work Experience</h2>${d.experience.map(e => `<div class="exp-item"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-duration">${e.duration}</div><div class="exp-desc">${e.description}</div></div>`).join('')}` : ''}
${d.education.length ? `<h2>Education</h2>${d.education.map(e => `<div style="margin-bottom:12px;"><div style="font-size:13px;font-weight:600;color:#fff;">${e.degree}</div><div style="font-size:11px;color:${subText};">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
</div>
<div class="side-col">
<h2 class="side">Contact</h2>
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
${d.skills.length ? `<h2 class="side">Skills</h2>${d.skills.map(s => `<div class="skill-item">${s}</div>`).join('')}` : ''}
${d.languages.length ? `<h2 class="side">Languages</h2>${d.languages.map(l => `<div class="lang-item">${l}</div>`).join('')}` : ''}
${d.certifications.length ? `<h2 class="side">Reference</h2><ul style="padding-left:16px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;color:${lightText};">${c}</li>`).join('')}</ul>` : ''}
${d.hobbies.length ? `<h2 class="side">Hobbies</h2>${d.hobbies.map(h => `<div class="lang-item">${h}</div>`).join('')}` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'art_director') {
    const charcoal = '#4a4a4a';
    const medGray = '#6b6b6b';
    const bodyText = '#444444';
    const subText = '#888888';
    const lightBg = '#f5f5f5';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:110px;height:110px;border-radius:50%;object-fit:cover;border:4px solid #fff;box-shadow:0 4px 16px rgba(0,0,0,0.2);" />` : `<div style="width:110px;height:110px;border-radius:50%;background:${medGray};display:flex;align-items:center;justify-content:center;font-size:44px;color:#fff;font-weight:700;border:4px solid #fff;box-shadow:0 4px 16px rgba(0,0,0,0.2);">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Poppins',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;min-height:297mm;}
.header{background:${charcoal};color:#fff;padding:36px 36px 28px;display:flex;align-items:center;gap:24px;}
.header-info{flex:1;}.name{font-size:30px;font-weight:800;color:#fff;text-transform:uppercase;letter-spacing:3px;}.job-title{font-size:13px;color:#ccc;font-weight:400;text-transform:uppercase;letter-spacing:2px;margin-top:4px;}
.contact-row{display:flex;flex-wrap:wrap;gap:16px;margin-top:12px;font-size:11px;color:#bbb;}
.cv-body{display:flex;gap:0;padding:0;}
.col-left{width:38%;background:${lightBg};padding:28px 24px;}
.col-right{width:62%;padding:28px 32px;}
h2{font-size:14px;font-weight:700;color:${charcoal};text-transform:uppercase;letter-spacing:1.5px;margin:22px 0 10px;padding-bottom:6px;border-bottom:2px solid ${charcoal};}
h2.left-h2{border-bottom-color:${medGray};}
.timeline-item{position:relative;padding-left:20px;margin-bottom:18px;}
.timeline-item::before{content:'';position:absolute;left:0;top:6px;width:10px;height:10px;border-radius:50%;background:${charcoal};}
.timeline-item::after{content:'';position:absolute;left:4px;top:18px;width:2px;height:calc(100% + 4px);background:#ddd;}
.timeline-item:last-child::after{display:none;}
.exp-title{font-size:14px;font-weight:600;color:${charcoal};}.exp-company{font-size:12px;color:${medGray};font-weight:500;}.exp-duration{font-size:11px;color:${subText};}.exp-desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:14px;}.edu-degree{font-size:13px;font-weight:600;color:${charcoal};}.edu-school{font-size:11px;color:${subText};}
.skill-tag{display:inline-block;background:${charcoal};color:#fff;padding:4px 12px;border-radius:3px;font-size:11px;margin:3px 3px;font-weight:500;}
.contact-item{font-size:12px;margin:6px 0;color:${bodyText};}
@media print{body{background:#fff;}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="header">
${photoHTML}
<div class="header-info">
<div class="name">${d.fullName}</div>
<div class="job-title">${d.jobTitle}</div>
<div class="contact-row">
${d.phone ? `<span>${d.phone}</span>` : ''}${d.email ? `<span>${d.email}</span>` : ''}${d.location ? `<span>${d.location}</span>` : ''}${d.website ? `<span>${d.website}</span>` : ''}
</div></div></div>
<div class="cv-body">
<div class="col-left">
${d.education.length ? `<h2 class="left-h2">Education</h2>${d.education.map(e => `<div class="edu-item"><div class="edu-degree">${e.degree}</div><div class="edu-school">${e.institution} | ${e.year}</div></div>`).join('')}` : ''}
${d.skills.length ? `<h2 class="left-h2">Skills</h2><div>${d.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}</div>` : ''}
${d.languages.length ? `<h2 class="left-h2">Languages</h2><ul style="list-style:none;padding:0;">${d.languages.map(l => `<li style="font-size:12px;padding:4px 0;color:${bodyText};">${l}</li>`).join('')}</ul>` : ''}
<h2 class="left-h2">Contact</h2>
${d.phone ? `<div class="contact-item">${d.phone}</div>` : ''}
${d.email ? `<div class="contact-item">${d.email}</div>` : ''}
${d.location ? `<div class="contact-item">${d.location}</div>` : ''}
${d.website ? `<div class="contact-item">${d.website}</div>` : ''}
</div>
<div class="col-right">
${d.summary ? `<h2>Profile</h2><p style="font-size:12px;line-height:1.8;color:${bodyText};">${d.summary}</p>` : ''}
${d.experience.length ? `<h2>Experience</h2>${d.experience.map(e => `<div class="timeline-item"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-duration">${e.duration}</div><div class="exp-desc">${e.description}</div></div>`).join('')}` : ''}
${d.certifications.length ? `<h2>Achievements</h2><ul style="padding-left:18px;">${d.certifications.map(c => `<li style="font-size:12px;margin-bottom:4px;color:${bodyText};">${c}</li>`).join('')}</ul>` : ''}
${d.hobbies.length ? `<h2>Hobbies</h2><div>${d.hobbies.map(h => `<span class="skill-tag">${h}</span>`).join('')}</div>` : ''}
</div></div></div></body></html>`;
  }

  if (template.id === 'babysitter') {
    const beige = '#d4d0c8';
    const brownGray = '#8a8580';
    const headingColor = '#3d3d3d';
    const bodyText = '#444444';
    const subText = '#777777';
    const headerBg = '#e8e5e0';
    const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:120px;height:120px;border-radius:50%;object-fit:cover;border:4px solid #fff;box-shadow:0 2px 12px rgba(0,0,0,0.1);" />` : `<div style="width:120px;height:120px;border-radius:50%;background:${beige};display:flex;align-items:center;justify-content:center;font-size:48px;color:${brownGray};font-weight:700;border:4px solid #fff;box-shadow:0 2px 12px rgba(0,0,0,0.1);">${d.fullName.charAt(0)}</div>`;
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Inter',sans-serif;background:#fff;color:${bodyText};width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;min-height:297mm;}
.header{background:${headerBg};padding:36px;display:flex;align-items:center;gap:24px;}
.header-info{flex:1;}.name{font-size:28px;font-weight:700;color:${headingColor};}.job-title{font-size:13px;color:${brownGray};font-weight:500;text-transform:uppercase;letter-spacing:1.5px;margin-top:4px;}
.contact-row{display:flex;flex-wrap:wrap;gap:16px;margin-top:10px;font-size:11px;color:${subText};}
.content{padding:28px 36px;}
h2{font-size:14px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:1.5px;margin:24px 0 12px;padding-bottom:6px;border-bottom:2px solid ${beige};}
.summary-text{font-size:12px;line-height:1.8;color:${bodyText};}
.exp-item{display:flex;gap:16px;margin-bottom:18px;align-items:flex-start;}
.exp-date{min-width:100px;font-size:11px;font-weight:600;color:${brownGray};padding-top:2px;}
.exp-details{flex:1;border-left:2px solid ${beige};padding-left:16px;}
.exp-title{font-size:14px;font-weight:600;color:${headingColor};}.exp-company{font-size:12px;color:${brownGray};font-weight:500;}.exp-desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.footer-cols{display:flex;gap:0;border-top:3px solid ${beige};margin-top:24px;}
.footer-col{flex:1;padding:20px 24px;}.footer-col:not(:last-child){border-right:1px solid ${beige};}
.footer-col h3{font-size:13px;font-weight:700;color:${headingColor};text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;}
.footer-col li{font-size:12px;line-height:1.7;color:${bodyText};list-style:none;padding:2px 0;}
.footer-col p{font-size:12px;color:${bodyText};line-height:1.6;}
@media print{body{background:#fff;}}@page{size:A4;margin:0;}
</style></head><body><div class="page">
<div class="header">
${photoHTML}
<div class="header-info">
<div class="name">${d.fullName}</div>
<div class="job-title">${d.jobTitle}</div>
<div class="contact-row">
${d.phone ? `<span>${d.phone}</span>` : ''}${d.email ? `<span>${d.email}</span>` : ''}${d.location ? `<span>${d.location}</span>` : ''}${d.website ? `<span>${d.website}</span>` : ''}
</div></div></div>
<div class="content">
${d.summary ? `<h2>Professional Summary</h2><p class="summary-text">${d.summary}</p>` : ''}
${d.experience.length ? `<h2>Professional Experience</h2>${d.experience.map(e => `<div class="exp-item"><div class="exp-date">${e.duration}</div><div class="exp-details"><div class="exp-title">${e.position}</div><div class="exp-company">${e.company}</div><div class="exp-desc">${e.description}</div></div></div>`).join('')}` : ''}
</div>
<div class="footer-cols">
<div class="footer-col">
<h3>Skills</h3>
<ul>${d.skills.map(s => `<li>${s}</li>`).join('')}</ul>
${d.languages.length ? `<h3 style="margin-top:12px;">Languages</h3><ul>${d.languages.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}
</div>
<div class="footer-col">
<h3>Education</h3>
${d.education.map(e => `<p><strong>${e.degree}</strong><br/>${e.institution} | ${e.year}</p>`).join('')}
${d.certifications.length ? `<h3 style="margin-top:12px;">Certifications</h3><ul>${d.certifications.map(c => `<li>${c}</li>`).join('')}</ul>` : ''}
</div>
<div class="footer-col">
<h3>Contact</h3>
${d.phone ? `<p>${d.phone}</p>` : ''}
${d.email ? `<p>${d.email}</p>` : ''}
${d.location ? `<p>${d.location}</p>` : ''}
${d.website ? `<p>${d.website}</p>` : ''}
${d.hobbies.length ? `<h3 style="margin-top:12px;">Hobbies</h3><ul>${d.hobbies.map(h => `<li>${h}</li>`).join('')}</ul>` : ''}
</div></div></div></body></html>`;
  }

  const c1 = template.color1;
  const c2 = template.color2;
  const headingColor = '#1f2937';
  const bodyText = '#374151';
  const subText = '#6b7280';
  const photoHTML = hasPhoto ? `<img src="${photoSrc}" style="width:110px;height:110px;border-radius:8px;object-fit:cover;border:3px solid ${c2};" />` : '';
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box;}body{font-family:'Inter',sans-serif;background:#fff;color:${bodyText};line-height:1.6;width:210mm;min-height:297mm;margin:0 auto;}
.page{width:100%;padding:40px;}
.header{display:flex;gap:28px;align-items:flex-start;margin-bottom:28px;padding-bottom:20px;border-bottom:3px solid ${c1};}
.header-info{flex:1;}
.name{font-family:'Playfair Display',serif;font-size:30px;font-weight:700;color:${c1};text-transform:uppercase;letter-spacing:2px;}
.job-title-line{font-size:13px;color:${c2};font-weight:500;margin-top:4px;padding:4px 14px;background:${c1}10;display:inline-block;border-radius:4px;}
.contact-col{margin-top:14px;font-size:12px;color:${subText};line-height:2;}
.two-col{display:flex;gap:32px;}.col-left{width:35%;}.col-right{width:65%;}
h2{font-family:'Playfair Display',serif;font-size:15px;font-weight:700;color:${c1};text-transform:uppercase;letter-spacing:1.5px;margin:24px 0 12px;padding-bottom:6px;border-bottom:2px solid ${c2};}
.exp-item{margin-bottom:16px;padding-left:14px;border-left:3px solid ${c2};}
.exp-item .title{font-size:14px;font-weight:600;color:${headingColor};}
.exp-item .company{font-size:12px;color:${c1};font-weight:500;}
.exp-item .desc{font-size:12px;color:${bodyText};margin-top:4px;line-height:1.6;}
.edu-item{margin-bottom:12px;padding-left:14px;border-left:3px solid ${c2};}
.edu-item .degree{font-size:14px;font-weight:600;color:${headingColor};}
.edu-item .school{font-size:12px;color:${subText};}
.skill-item{font-size:12px;padding:3px 0;color:${bodyText};}
@media print{body{background:#fff;}}@page{size:A4;margin:15mm;}
</style></head><body><div class="page">
<div class="header">
<div class="header-info">
<div class="name">${d.fullName}</div>
<div class="job-title-line">${d.jobTitle}</div>
</div>
${photoHTML}
</div>
<div class="two-col">
<div class="col-left">
<h2>Contacts</h2>
<div class="contact-col">
${d.phone ? `<div>${d.phone}</div>` : ''}${d.email ? `<div>${d.email}</div>` : ''}${d.location ? `<div>${d.location}</div>` : ''}${d.website ? `<div>${d.website}</div>` : ''}
</div>
${d.skills.length ? `<h2>Skills</h2>${d.skills.map(s => `<div class="skill-item">${s}</div>`).join('')}` : ''}
${d.certifications.length ? `<h2>Awards</h2>${d.certifications.map(c => `<div class="skill-item">${c}</div>`).join('')}` : ''}
${d.languages.length ? `<h2>Languages</h2>${d.languages.map(l => `<div class="skill-item">${l}</div>`).join('')}` : ''}
${d.hobbies.length ? `<h2>Hobbies</h2>${d.hobbies.map(h => `<div class="skill-item">${h}</div>`).join('')}` : ''}
</div>
<div class="col-right">
${d.summary ? `<p style="font-size:13px;color:${bodyText};line-height:1.8;margin-bottom:8px;">${d.summary}</p>` : ''}
${d.education.length ? `<h2>Education</h2>${d.education.map(e => `<div class="edu-item"><div style="font-size:12px;color:${subText};font-weight:500;">${e.year}</div><div class="degree">${e.degree}</div><div class="school">${e.institution}</div></div>`).join('')}` : ''}
${d.experience.length ? `<h2>Work Experience</h2>${d.experience.map(e => `<div class="exp-item"><div style="font-size:12px;color:${subText};font-weight:500;">${e.duration}</div><div class="title">${e.position}</div><div class="company">${e.company}</div><div class="desc">${e.description}</div></div>`).join('')}` : ''}
</div></div></div></body></html>`;
}

export default function CVMakerScreen() {
  const { colors, isDark } = useTheme();
  const { language } = useLanguage();
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const adHook = useInterstitialAd('interstitial_save');

  const [step, setStep] = useState<'templates' | 'form' | 'preview'>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<CVTemplate | null>(null);
  const [fullName, setFullName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [photoBase64, setPhotoBase64] = useState('');
  const [summary, setSummary] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [languagesText, setLanguagesText] = useState('');
  const [certificationsText, setCertificationsText] = useState('');
  const [hobbiesText, setHobbiesText] = useState('');
  const [experience, setExperience] = useState<WorkExp[]>([{ company: '', position: '', duration: '', description: '' }]);
  const [education, setEducation] = useState<Education[]>([{ institution: '', degree: '', year: '' }]);
  const [generatedHTML, setGeneratedHTML] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const parseList = useCallback((text: string) => text.split(',').map(s => s.trim()).filter(Boolean), []);

  const showToastMsg = useCallback((msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setShowToast(false), 2000);
  }, []);

  const handleSelectTemplate = useCallback((tpl: CVTemplate) => {
    setSelectedTemplate(tpl);
    setStep('form');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const pickPhoto = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        if (asset.base64) {
          const mimeType = asset.mimeType || 'image/jpeg';
          setPhotoBase64(`data:${mimeType};base64,${asset.base64}`);
        } else if (asset.uri) {
          setPhotoBase64(asset.uri);
        }
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      console.log('Photo pick error:', err);
    }
  }, []);

  const handleGenerate = useCallback(() => {
    if (!selectedTemplate) return;
    const html = generateCVHTML(selectedTemplate, {
      fullName: fullName || 'Your Name',
      jobTitle: jobTitle || 'Professional',
      email, phone, location, website,
      photoBase64,
      summary,
      skills: parseList(skillsText),
      experience: experience.filter(e => e.company || e.position),
      education: education.filter(e => e.institution || e.degree),
      languages: parseList(languagesText),
      certifications: parseList(certificationsText),
      hobbies: parseList(hobbiesText),
    });
    setGeneratedHTML(html);
    setStep('preview');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    adHook.triggerAd();
  }, [selectedTemplate, fullName, jobTitle, email, phone, location, website, photoBase64, summary, skillsText, experience, education, languagesText, certificationsText, hobbiesText, parseList, adHook]);

  const generatePdfUri = useCallback(async (): Promise<string | null> => {
    if (!generatedHTML) return null;
    try {
      if (Platform.OS !== 'web' && Print) {
        const { uri } = await Print.printToFileAsync({
          html: generatedHTML,
          base64: false,
          width: 595,
          height: 842,
        });
        return uri;
      }
      return null;
    } catch (err) {
      console.log('PDF generation error:', err);
      return null;
    }
  }, [generatedHTML]);

  const webPrintPdf = useCallback(() => {
    if (Platform.OS !== 'web' || !generatedHTML) return;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(generatedHTML);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  }, [generatedHTML]);

  const handleDownloadPdf = useCallback(async () => {
    setPdfLoading(true);
    try {
      if (Platform.OS === 'web') {
        webPrintPdf();
        showToastMsg(t3('Print dialog opened!', 'প্রিন্ট ডায়ালগ ওপেন হয়েছে!', 'प्रिंट डायलॉग खुला!', language));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        const uri = await generatePdfUri();
        if (uri && await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, {
            mimeType: 'application/pdf',
            dialogTitle: t3('Save PDF', 'PDF সংরক্ষণ', 'PDF सहेजें', language),
            UTI: 'com.adobe.pdf',
          });
          showToastMsg(t3('PDF ready!', 'PDF তৈরি!', 'PDF तैयार!', language));
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
          showToastMsg(t3('PDF not available', 'PDF উপলব্ধ নয়', 'PDF उपलब्ध नहीं', language));
        }
      }
    } catch (err) {
      console.log('Download error:', err);
      showToastMsg('Error generating PDF');
    } finally {
      setPdfLoading(false);
    }
  }, [generatePdfUri, fullName, language, showToastMsg, webPrintPdf]);

  const handleSharePdf = useCallback(async () => {
    setPdfLoading(true);
    try {
      if (Platform.OS === 'web') {
        webPrintPdf();
        showToastMsg(t3('Print dialog opened!', 'প্রিন্ট ডায়ালগ ওপেন হয়েছে!', 'प्रिंट डायलॉग खुला!', language));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        const uri = await generatePdfUri();
        if (uri && await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, {
            mimeType: 'application/pdf',
            dialogTitle: `${fullName || 'CV'} Resume`,
            UTI: 'com.adobe.pdf',
          });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
          showToastMsg(t3('Sharing not available', 'শেয়ারিং উপলব্ধ নয়', 'शेयरिंग उपलब्ध नहीं', language));
        }
      }
    } catch (err) {
      console.log('Share error:', err);
      showToastMsg('Error sharing PDF');
    } finally {
      setPdfLoading(false);
    }
  }, [generatePdfUri, fullName, language, showToastMsg, webPrintPdf]);

  const updateExp = useCallback((index: number, field: keyof WorkExp, value: string) => {
    setExperience(prev => prev.map((e, i) => i === index ? { ...e, [field]: value } : e));
  }, []);

  const addExp = useCallback(() => {
    if (experience.length >= 5) return;
    setExperience(prev => [...prev, { company: '', position: '', duration: '', description: '' }]);
  }, [experience.length]);

  const removeExp = useCallback((index: number) => {
    setExperience(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateEdu = useCallback((index: number, field: keyof Education, value: string) => {
    setEducation(prev => prev.map((e, i) => i === index ? { ...e, [field]: value } : e));
  }, []);

  const addEdu = useCallback(() => {
    setEducation(prev => [...prev, { institution: '', degree: '', year: '' }]);
  }, []);

  const removeEdu = useCallback((index: number) => {
    setEducation(prev => prev.filter((_, i) => i !== index));
  }, []);

  const optLabel = t3(' (optional)', ' (ঐচ্ছিক)', ' (वैकल्पिक)', language);
  const pageTitle = t3('CV / Resume Maker', 'সিভি / রেজুমে মেকার', 'सीवी / रिज्यूमे मेकर', language);
  const steps = ['templates', 'form', 'preview'] as const;
  const stepIdx = steps.indexOf(step);

  const renderField = (label: string, value: string, onChange: (v: string) => void, placeholder: string, icon: string, multiline?: boolean, kbType?: any) => (
    <View style={s.fieldGroup}>
      {label ? <Text style={[s.fieldLabel, { color: colors.textSecondary }]}>{label}</Text> : null}
      <View style={[s.fieldInput, { backgroundColor: colors.inputBg, borderColor: colors.border }, multiline && { minHeight: 80 }]}>
        <TextInput
          style={[s.input, { color: colors.text }, multiline && { textAlignVertical: 'top' as const }]}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          value={value}
          onChangeText={onChange}
          multiline={multiline}
          keyboardType={kbType}
          autoCapitalize={kbType === 'email-address' ? 'none' : undefined}
        />
      </View>
    </View>
  );

  const renderTemplates = () => (
    <FlatList
      data={CV_TEMPLATES}
      keyExtractor={item => item.id}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => {
        const previewImg = CV_PREVIEW_IMAGES[item.id];
        return (
          <Pressable
            onPress={() => handleSelectTemplate(item)}
            style={({ pressed }) => [
              s.templateCard2,
              { backgroundColor: colors.card, borderColor: colors.cardBorder, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            {previewImg ? (
              <View style={s.tplPreviewImg}>
                <Image source={previewImg} style={s.tplPreviewImgInner} contentFit="cover" />
              </View>
            ) : (
              <View style={[s.tplPreviewStrip, { backgroundColor: item.color1 }]}>
                <View style={[s.tplPreviewAccent, { backgroundColor: item.color2 }]} />
                <MaterialIcons name={item.icon as any} size={28} color="#fff" />
              </View>
            )}
            <View style={s.tplInfo}>
              <Text style={[s.tplName, { color: colors.text }]}>{item.name}</Text>
              <Text style={[s.tplStyle, { color: colors.textSecondary }]}>{item.style}</Text>
              <View style={[s.tplCatBadge, { backgroundColor: item.color1 + '18' }]}>
                <Text style={[s.tplCatText, { color: item.color1 }]}>{item.category}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
          </Pressable>
        );
      }}
    />
  );

  const renderForm = () => (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.formContent} showsVerticalScrollIndicator={false}>
      <View style={[s.formCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          <Ionicons name="person-outline" size={16} color={colors.primary} />
          {'  '}{t3('Personal Information', 'ব্যক্তিগত তথ্য', 'व्यक्तिगत जानकारी', language)}
        </Text>

        <View style={s.photoSection}>
          <Pressable onPress={pickPhoto} style={[s.photoBtn, { borderColor: colors.border, backgroundColor: colors.inputBg }]}>
            {photoBase64 ? (
              <Image source={{ uri: photoBase64 }} style={s.photoPreview} contentFit="cover" />
            ) : (
              <View style={s.photoPlaceholder}>
                <Ionicons name="camera-outline" size={28} color={colors.textTertiary} />
                <Text style={[s.photoLabel, { color: colors.textTertiary }]}>
                  {t3('Add Photo', 'ছবি যোগ করুন', 'फ़ोटो जोड़ें', language)}
                </Text>
              </View>
            )}
          </Pressable>
          {photoBase64 ? (
            <Pressable onPress={() => setPhotoBase64('')} style={s.removePhotoBtn}>
              <Ionicons name="close-circle" size={24} color="#EF4444" />
            </Pressable>
          ) : null}
        </View>

        {renderField(t3('Full Name', 'পূর্ণ নাম', 'पूरा नाम', language), fullName, setFullName, 'John Doe', 'person')}
        {renderField(t3('Job Title', 'পদবি', 'पद', language), jobTitle, setJobTitle, 'Software Engineer', 'briefcase')}
        {renderField(t3('Email', 'ইমেইল', 'ईमेल', language), email, setEmail, 'you@example.com', 'mail', false, 'email-address')}
        {renderField(t3('Phone', 'ফোন', 'फ़ोन', language), phone, setPhone, '+1 555 123 4567', 'call', false, 'phone-pad')}
        {renderField(t3('Location', 'অবস্থান', 'स्थान', language), location, setLocation, 'New York, USA', 'location')}
        {renderField(t3('Website', 'ওয়েবসাইট', 'वेबसाइट', language) + optLabel, website, setWebsite, 'www.yoursite.com', 'globe')}
      </View>

      <View style={[s.formCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          <MaterialCommunityIcons name="text-box-outline" size={16} color={colors.primary} />
          {'  '}{t3('Professional Summary', 'পেশাদার সারসংক্ষেপ', 'पेशेवर सारांश', language)}
        </Text>
        {renderField('', summary, setSummary, t3('Brief overview of your career...', 'আপনার ক্যারিয়ারের সংক্ষিপ্ত বিবরণ...', 'अपने करियर का संक्षिप्त विवरण...', language), 'text', true)}
      </View>

      <View style={[s.formCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          <Ionicons name="pricetags-outline" size={16} color={colors.primary} />
          {'  '}{t3('Skills', 'দক্ষতা', 'कौशल', language)}
        </Text>
        {renderField(t3('Comma-separated', 'কমা দিয়ে আলাদা করুন', 'अल्पविराम से अलग करें', language), skillsText, setSkillsText, 'React, Node.js, TypeScript', 'pricetags')}
      </View>

      <View style={[s.formCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          <Feather name="briefcase" size={16} color={colors.primary} />
          {'  '}{t3('Work Experience', 'কাজের অভিজ্ঞতা', 'कार्य अनुभव', language)}
          <Text style={{ fontSize: 12, color: colors.textTertiary }}> (max 5)</Text>
        </Text>
        {experience.map((exp, idx) => (
          <View key={idx} style={[s.dynamicItem, { borderColor: colors.border }]}>
            <View style={s.dynamicItemHeader}>
              <Text style={[s.dynamicItemLabel, { color: colors.textSecondary }]}>#{idx + 1}</Text>
              {experience.length > 1 && (
                <Pressable onPress={() => removeExp(idx)}>
                  <Ionicons name="close-circle" size={20} color="#EF4444" />
                </Pressable>
              )}
            </View>
            <TextInput style={[s.dynInput, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border }]} placeholder={t3('Company', 'কোম্পানি', 'कंपनी', language)} placeholderTextColor={colors.textTertiary} value={exp.company} onChangeText={v => updateExp(idx, 'company', v)} />
            <TextInput style={[s.dynInput, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border }]} placeholder={t3('Position', 'পদবি', 'पद', language)} placeholderTextColor={colors.textTertiary} value={exp.position} onChangeText={v => updateExp(idx, 'position', v)} />
            <TextInput style={[s.dynInput, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border }]} placeholder={t3('Duration (e.g. Jan 2022 - Dec 2023)', 'সময়কাল', 'अवधि', language)} placeholderTextColor={colors.textTertiary} value={exp.duration} onChangeText={v => updateExp(idx, 'duration', v)} />
            <TextInput style={[s.dynInput, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border, minHeight: 60 }]} placeholder={t3('Description (bullet points with line breaks)', 'বিবরণ', 'विवरण', language)} placeholderTextColor={colors.textTertiary} value={exp.description} onChangeText={v => updateExp(idx, 'description', v)} multiline />
          </View>
        ))}
        {experience.length < 5 && (
          <Pressable onPress={addExp} style={[s.addBtn, { borderColor: colors.primary }]}>
            <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
            <Text style={[s.addBtnText, { color: colors.primary }]}>{t3('Add Experience', 'অভিজ্ঞতা যোগ করুন', 'अनुभव जोड़ें', language)}</Text>
          </Pressable>
        )}
      </View>

      <View style={[s.formCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          <Ionicons name="school-outline" size={16} color={colors.primary} />
          {'  '}{t3('Education', 'শিক্ষা', 'शिक्षा', language)}
        </Text>
        {education.map((edu, idx) => (
          <View key={idx} style={[s.dynamicItem, { borderColor: colors.border }]}>
            <View style={s.dynamicItemHeader}>
              <Text style={[s.dynamicItemLabel, { color: colors.textSecondary }]}>#{idx + 1}</Text>
              {education.length > 1 && (
                <Pressable onPress={() => removeEdu(idx)}>
                  <Ionicons name="close-circle" size={20} color="#EF4444" />
                </Pressable>
              )}
            </View>
            <TextInput style={[s.dynInput, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border }]} placeholder={t3('Institution', 'প্রতিষ্ঠান', 'संस्थान', language)} placeholderTextColor={colors.textTertiary} value={edu.institution} onChangeText={v => updateEdu(idx, 'institution', v)} />
            <TextInput style={[s.dynInput, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border }]} placeholder={t3('Degree', 'ডিগ্রি', 'डिग्री', language)} placeholderTextColor={colors.textTertiary} value={edu.degree} onChangeText={v => updateEdu(idx, 'degree', v)} />
            <TextInput style={[s.dynInput, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border }]} placeholder={t3('Year (e.g. Jan 2019 - Dec 2023)', 'বছর', 'वर्ष', language)} placeholderTextColor={colors.textTertiary} value={edu.year} onChangeText={v => updateEdu(idx, 'year', v)} />
          </View>
        ))}
        <Pressable onPress={addEdu} style={[s.addBtn, { borderColor: colors.primary }]}>
          <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
          <Text style={[s.addBtnText, { color: colors.primary }]}>{t3('Add Education', 'শিক্ষা যোগ করুন', 'शिक्षा जोड़ें', language)}</Text>
        </Pressable>
      </View>

      <View style={[s.formCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          <Ionicons name="globe-outline" size={16} color={colors.primary} />
          {'  '}{t3('Languages', 'ভাষা', 'भाषाएं', language)}
        </Text>
        {renderField(t3('Comma-separated', 'কমা দিয়ে আলাদা করুন', 'अल्पविराम से अलग करें', language), languagesText, setLanguagesText, 'English, Bengali, Hindi', 'globe')}
      </View>

      <View style={[s.formCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          <Ionicons name="heart-outline" size={16} color={colors.primary} />
          {'  '}{t3('Hobbies', 'শখ', 'शौक', language)}{optLabel}
        </Text>
        {renderField(t3('Comma-separated', 'কমা দিয়ে আলাদা করুন', 'अल्पविराम से अलग करें', language), hobbiesText, setHobbiesText, t3('Writing, Cricket, Music', 'লেখালেখি, ক্রিকেট, গান', 'लेखन, क्रिकेट, संगीत', language), 'heart')}
      </View>

      <View style={[s.formCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          <Ionicons name="ribbon-outline" size={16} color={colors.primary} />
          {'  '}{t3('Certifications', 'সার্টিফিকেশন', 'प्रमाणपत्र', language)}{optLabel}
        </Text>
        {renderField(t3('Comma-separated', 'কমা দিয়ে আলাদা করুন', 'अल्पविराम से अलग करें', language), certificationsText, setCertificationsText, 'AWS Certified, PMP', 'ribbon')}
      </View>

      <Pressable onPress={handleGenerate} style={[s.generateBtn, { backgroundColor: selectedTemplate?.color1 || colors.primary }]}>
        <MaterialCommunityIcons name="file-document-outline" size={20} color="#fff" />
        <Text style={s.generateBtnText}>{t3('Generate CV', 'সিভি তৈরি করুন', 'सीवी बनाएं', language)}</Text>
      </Pressable>
      <View style={{ height: 40 }} />
    </ScrollView>
  );

  const renderPreview = () => (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.previewContent} showsVerticalScrollIndicator={false}>
      <View style={[s.successCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={s.successIcon}>
          <Ionicons name="checkmark-circle" size={48} color="#10B981" />
        </View>
        <Text style={[s.successTitle, { color: colors.text }]}>
          {t3('CV Generated!', 'সিভি তৈরি হয়েছে!', 'सीवी बन गया!', language)}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4, textAlign: 'center' }}>
          {selectedTemplate?.name} - {selectedTemplate?.style}
        </Text>
      </View>

      <View style={s.actionRow}>
        <Pressable
          onPress={handleDownloadPdf}
          disabled={pdfLoading}
          style={[s.actionBtn, { backgroundColor: '#10B981' }]}
        >
          {pdfLoading ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="download-outline" size={20} color="#fff" />}
          <Text style={s.actionBtnText}>{t3('Download PDF', 'PDF ডাউনলোড', 'PDF डाउनलोड', language)}</Text>
        </Pressable>

        <Pressable
          onPress={handleSharePdf}
          disabled={pdfLoading}
          style={[s.actionBtn, { backgroundColor: '#6366F1' }]}
        >
          {pdfLoading ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="share-social-outline" size={20} color="#fff" />}
          <Text style={s.actionBtnText}>{t3('Share PDF', 'PDF শেয়ার', 'PDF शेयर', language)}</Text>
        </Pressable>
      </View>

      <Pressable onPress={() => setShowPreviewModal(true)} style={[s.previewBtn, { backgroundColor: '#0EA5E9' }]}>
        <Ionicons name="eye-outline" size={18} color="#fff" />
        <Text style={s.previewBtnText}>{t3('Preview CV', 'সিভি প্রিভিউ', 'सीवी प्रीव्यू', language)}</Text>
      </Pressable>

      <Pressable onPress={() => { setStep('templates'); setGeneratedHTML(''); }} style={s.tryAnotherBtn}>
        <Ionicons name="refresh-outline" size={16} color={colors.textSecondary} />
        <Text style={[s.tryAnotherText, { color: colors.textSecondary }]}>
          {t3('Try Another Template', 'অন্য টেমপ্লেট ব্যবহার করুন', 'दूसरा टेम्पलेट आज़माएं', language)}
        </Text>
      </Pressable>
    </ScrollView>
  );

  return (
    <View style={[s.container, { backgroundColor: colors.background, paddingTop: insets.top + webTopInset }]}>
      <View style={s.header}>
        <Pressable onPress={() => {
          if (step === 'form') { setStep('templates'); return; }
          if (step === 'preview') { setStep('form'); return; }
          router.back();
        }} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={[s.headerTitle, { color: colors.text }]}>{pageTitle}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={s.stepper}>
        {steps.map((st, idx) => (
          <React.Fragment key={st}>
            <View style={[s.stepCircle, { backgroundColor: idx <= stepIdx ? '#10B981' : colors.inputBg }]}>
              {idx < stepIdx ? (
                <Ionicons name="checkmark" size={14} color="#fff" />
              ) : (
                <Text style={[s.stepNum, { color: idx <= stepIdx ? '#fff' : colors.textTertiary }]}>{idx + 1}</Text>
              )}
            </View>
            {idx < 2 && <View style={[s.stepLine, { backgroundColor: idx < stepIdx ? '#10B981' : colors.border }]} />}
          </React.Fragment>
        ))}
      </View>
      <View style={s.stepLabels}>
        <Text style={[s.stepLabel, { color: stepIdx >= 0 ? colors.text : colors.textTertiary }]}>{t3('Template', 'টেমপ্লেট', 'टेम्पलेट', language)}</Text>
        <Text style={[s.stepLabel, { color: stepIdx >= 1 ? colors.text : colors.textTertiary }]}>{t3('Details', 'বিবরণ', 'विवरण', language)}</Text>
        <Text style={[s.stepLabel, { color: stepIdx >= 2 ? colors.text : colors.textTertiary }]}>{t3('Preview', 'প্রিভিউ', 'प्रीव्यू', language)}</Text>
      </View>

      {step === 'templates' && renderTemplates()}
      {step === 'form' && renderForm()}
      {step === 'preview' && renderPreview()}

      {showPreviewModal && Platform.OS !== 'web' && WebView && (
        <Modal visible={showPreviewModal} animationType="slide" onRequestClose={() => setShowPreviewModal(false)}>
          <View style={[s.previewModalContainer, { backgroundColor: colors.background, paddingTop: insets.top }]}>
            <View style={s.previewModalHeader}>
              <Pressable onPress={() => setShowPreviewModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
              <Text style={[s.previewModalTitle, { color: colors.text }]}>{t3('CV Preview', 'সিভি প্রিভিউ', 'सीवी प्रीव्यू', language)}</Text>
              <View style={{ width: 24 }} />
            </View>
            <WebView source={{ html: generatedHTML }} style={{ flex: 1 }} />
          </View>
        </Modal>
      )}

      {showPreviewModal && Platform.OS === 'web' && (
        <Modal visible={showPreviewModal} animationType="slide" onRequestClose={() => setShowPreviewModal(false)}>
          <View style={[s.previewModalContainer, { backgroundColor: colors.background, paddingTop: insets.top + webTopInset }]}>
            <View style={s.previewModalHeader}>
              <Pressable onPress={() => setShowPreviewModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
              <Text style={[s.previewModalTitle, { color: colors.text }]}>{t3('CV Preview', 'সিভি প্রিভিউ', 'सीवी প्রীव্যू', language)}</Text>
              <View style={{ width: 24 }} />
            </View>
            <iframe
              srcDoc={generatedHTML}
              style={{ flex: 1, width: '100%', height: '100%', border: 'none' } as any}
            />
          </View>
        </Modal>
      )}

      <InterstitialAdModal visible={adHook.showAd} onDismiss={adHook.dismissAd} placement="interstitial_save" />

      {showToast && (
        <View style={s.toast} pointerEvents="none">
          <Text style={s.toastText}>{toastMsg}</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' as const },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 48, marginBottom: 4 },
  stepCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepNum: { fontSize: 13, fontWeight: '600' as const },
  stepLine: { flex: 1, height: 2, marginHorizontal: 8 },
  stepLabels: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 40, marginBottom: 12 },
  stepLabel: { fontSize: 11, fontWeight: '500' as const },
  templateCard2: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, marginBottom: 10, overflow: 'hidden' },
  tplPreviewStrip: { width: 72, height: 90, alignItems: 'center', justifyContent: 'center' },
  tplPreviewAccent: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 6 },
  tplPreviewImg: { width: 72, height: 90, overflow: 'hidden', backgroundColor: '#f0f0f0' },
  tplPreviewImgInner: { width: 72, height: 90 },
  tplInfo: { flex: 1, paddingHorizontal: 14, paddingVertical: 12 },
  tplName: { fontSize: 15, fontWeight: '700' as const },
  tplStyle: { fontSize: 12, marginTop: 2 },
  tplCatBadge: { marginTop: 6, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, alignSelf: 'flex-start' },
  tplCatText: { fontSize: 10, fontWeight: '600' as const },
  formContent: { paddingHorizontal: 16, paddingBottom: 24 },
  formCard: { borderRadius: 12, borderWidth: 1, padding: 16, marginBottom: 14 },
  sectionTitle: { fontSize: 15, fontWeight: '700' as const, marginBottom: 14 },
  fieldGroup: { marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '500' as const, marginBottom: 6 },
  fieldInput: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14 },
  input: { fontSize: 14, paddingVertical: 10 },
  photoSection: { alignItems: 'center', marginBottom: 16, position: 'relative' },
  photoBtn: { width: 110, height: 110, borderRadius: 55, borderWidth: 2, borderStyle: 'dashed', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  photoPreview: { width: 106, height: 106, borderRadius: 53 },
  photoPlaceholder: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  photoLabel: { fontSize: 11, fontWeight: '500' as const },
  removePhotoBtn: { position: 'absolute', top: 0, right: SCREEN_WIDTH / 2 - 75, zIndex: 10 },
  dynamicItem: { borderWidth: 1, borderRadius: 10, padding: 12, marginTop: 10 },
  dynamicItemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  dynamicItemLabel: { fontSize: 12, fontWeight: '600' as const },
  dynInput: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, marginBottom: 6 },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 10, borderWidth: 1, borderRadius: 10, borderStyle: 'dashed', marginTop: 8 },
  addBtnText: { fontSize: 13, fontWeight: '600' as const },
  generateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 14, borderRadius: 12, marginTop: 8 },
  generateBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' as const },
  previewContent: { paddingHorizontal: 16, paddingBottom: 24 },
  successCard: { borderRadius: 16, borderWidth: 1, padding: 28, alignItems: 'center', marginBottom: 20 },
  successIcon: { marginBottom: 12 },
  successTitle: { fontSize: 22, fontWeight: '700' as const },
  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12 },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' as const },
  previewBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, marginBottom: 14 },
  previewBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' as const },
  tryAnotherBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12 },
  tryAnotherText: { fontSize: 14 },
  previewModalContainer: { flex: 1 },
  previewModalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  previewModalTitle: { fontSize: 16, fontWeight: '600' as const },
  htmlPreviewBox: { borderRadius: 10, borderWidth: 1, padding: 14 },
  toast: { position: 'absolute', bottom: 80, left: 40, right: 40, backgroundColor: 'rgba(0,0,0,0.85)', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10, alignItems: 'center' },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '500' as const },
});
