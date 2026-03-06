import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/*
╔══════════════════════════════════════════════════════════════════════════════╗
║                    PRO BADGE & LOCK OVERLAY - COMPLETE GUIDE               ║
║                    প্রো ব্যাজ এবং লক ওভারলে - সম্পূর্ণ গাইড                    ║
╚══════════════════════════════════════════════════════════════════════════════╝

★★★ COMPONENTS (কম্পোনেন্ট) ★★★
─────────────────────────────────
  1. ProBadge  → সোনালি "PRO" ব্যাজ দেখায় (ছোট/মাঝারি/বড়)
  2. LockOverlay → গোলাকার তালা আইকন দেখায় (locked জিনিসের জন্য)

★★★ HOW TO USE (কিভাবে ব্যবহার করবেন) ★★★
──────────────────────────────────────────

  ধাপ ১: ফাইলের শুরুতে import করুন:
  ──────────────────────────────────
    import { ProBadge, LockOverlay } from '@/lib/pro-badge';

  ধাপ ২: Premium check এর জন্য subscription import করুন:
  ───────────────────────────────────────────────────────
    import { useSubscription } from '@/lib/subscription';
    const { isPremium } = useSubscription();

  ধাপ ৩: যেখানে দেখাতে চান সেখানে বসান:
  ──────────────────────────────────────
    <ProBadge size="small" />     ← ছোট ব্যাজ (বাটন/আইকনে)
    <ProBadge size="medium" />    ← মাঝারি ব্যাজ
    <ProBadge size="large" />     ← বড় ব্যাজ
    <LockOverlay size={20} />     ← তালা আইকন


╔══════════════════════════════════════════════════════════════════════════════╗
║                        বর্তমান অবস্থা (CURRENT STATE)                       ║
╚══════════════════════════════════════════════════════════════════════════════╝

  এই মুহূর্তে যা আছে:
  ─────────────────────
  ✅ lib/editor-data.ts → Editor fonts এ premium: true/false ফিল্ড আছে
     → Editor (app/editor.tsx) এ premium font সিলেক্ট করলে paywall দেখায়
     → কিন্তু font list UI তে ProBadge দেখানোর কোড এখনো যোগ করা হয়নি

  ✅ lib/tools-registry.ts → ToolItem interface এ isPremium?: boolean আছে
     → কিন্তু কোনো tool এ isPremium: true সেট করা হয়নি
     → এবং app/(tabs)/tools.tsx এ ProBadge দেখানোর কোড এখনো নেই

  ❌ app/cv-maker.tsx → CVTemplate interface এ isPremium ফিল্ড নেই
     → কোনো premium gating বা ProBadge নেই - নতুন করে যোগ করতে হবে

  ❌ app/editor.tsx → ProBadge import বা ব্যবহার নেই

  ❌ app/(tabs)/tools.tsx → ProBadge import বা ব্যবহার নেই


╔══════════════════════════════════════════════════════════════════════════════╗
║                         FILE-BY-FILE GUIDE                                 ║
║               কোন ফাইলে কিভাবে যোগ করবেন - বিস্তারিত                        ║
╚══════════════════════════════════════════════════════════════════════════════╝


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📁 ফাইল: app/cv-maker.tsx
  📌 কাজ: CV Template এ PRO badge যোগ / সরানো
  ⚠️ অবস্থা: এখনো premium system যোগ করা হয়নি - নিচের সব ধাপ নতুন করে করতে হবে
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ▶ PRO BADGE নতুন করে যোগ করতে (৬টি ধাপ):
  ──────────────────────────────────────────

  ধাপ ১) ফাইলের উপরে এই ২টি import যোগ করুন (আগে থেকে নেই):

     import { ProBadge } from '@/lib/pro-badge';
     import { useSubscription } from '@/lib/subscription';

  ধাপ ২) CVTemplate interface খুঁজুন (interface CVTemplate { ... })
     তাতে isPremium যোগ করুন:

     আগে:
     interface CVTemplate {
       id: string; name: string; style: string; category: string;
       color1: string; color2: string; icon: string;
     }

     পরে:
     interface CVTemplate {
       id: string; name: string; style: string; category: string;
       color1: string; color2: string; icon: string; isPremium?: boolean;
     }

  ধাপ ৩) CV_TEMPLATES array তে যেই template গুলো premium করতে চান,
     সেগুলোতে isPremium: true যোগ করুন:

     আগে:
     { id: 'cover_letter', name: 'Cover Letter', ..., icon: 'mail-outline' },

     পরে:
     { id: 'cover_letter', name: 'Cover Letter', ..., icon: 'mail-outline', isPremium: true },

  ধাপ ৪) Component function এর ভিতরে (return এর আগে) এই লাইন যোগ করুন:

     const { isPremium } = useSubscription();

  ধাপ ৫) renderTemplates function এর renderItem এর ভিতরে,
     template card এ ProBadge দেখান।
     <Ionicons name="chevron-forward" .../> এর ঠিক আগে এই লাইন বসান:

     {item.isPremium && <ProBadge size="small" style={{ position: 'absolute', top: 8, right: 8 }} />}

  ধাপ ৬) handleSelectTemplate function এর শুরুতে premium check যোগ করুন:

     if (template.isPremium && !isPremium) {
       router.push('/paywall');
       return;
     }

  ▶ PRO BADGE সরাতে:
  ──────────────────
  CV_TEMPLATES array থেকে isPremium: true মুছে দিন অথবা isPremium: false করুন।
  ব্যাস! template আবার ফ্রি হয়ে যাবে।


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📁 ফাইল: lib/editor-data.ts
  📌 কাজ: Editor Font এ premium tag যোগ / সরানো
  ✅ অবস্থা: premium ফিল্ড আগে থেকেই আছে, শুধু true/false বদলালেই হবে
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ▶ FONT কে PREMIUM করতে:
  ───────────────────────

  editorFonts array তে font এর premium: false কে premium: true করুন

  আগে (ফ্রি):
  { id: 'poppins-regular', ..., premium: false, ... },

  পরে (প্রিমিয়াম):
  { id: 'poppins-regular', ..., premium: true, ... },

  → premium font select করলে paywall অটো দেখায় (handleFontSelect এ check আছে)
  → তবে font list UI তে ProBadge দেখাতে চাইলে app/editor.tsx এ আলাদা কোড যোগ করতে হবে

  ▶ FONT থেকে PREMIUM সরাতে:
  premium: true কে premium: false করুন

  বর্তমানে premium ফন্ট: Playfair Bold, Dancing Script, Dancing Bold,
  Oswald Bold, Noto Bangla Bold, Noto Hindi Bold


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📁 ফাইল: lib/tools-registry.ts
  📌 কাজ: Tools (QR, Bio, CV etc.) এ PRO badge যোগ / সরানো
  ⚠️ অবস্থা: interface এ isPremium আছে, কিন্তু কোনো tool এ সেট করা নেই
     এবং app/(tabs)/tools.tsx এ ProBadge দেখানোর কোড এখনো নেই
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ▶ TOOL কে PREMIUM করতে (২ ধাপ):
  ──────────────────────────────

  ধাপ ১) lib/tools-registry.ts এ isPremium: true যোগ করুন:

  আগে:
  { id: 'landing-bio', ..., isNew: true },

  পরে:
  { id: 'landing-bio', ..., isNew: true, isPremium: true },

  ধাপ ২) app/(tabs)/tools.tsx এ tool card render এ ProBadge যোগ করতে হবে:

     import { ProBadge } from '@/lib/pro-badge';

     // tool card render এ:
     {item.isPremium && <ProBadge size="small" />}

  ▶ TOOL থেকে PREMIUM সরাতে:
  isPremium: true মুছে দিন অথবা isPremium: false করুন


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📁 ফাইল: app/editor.tsx
  📌 কাজ: Poster Editor এর fonts
  ⚠️ অবস্থা: Premium font select এ paywall দেখায়, কিন্তু font list এ ProBadge UI নেই
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  lib/editor-data.ts এ font এর premium: true/false বদলালেই
  editor এ font select করার সময় paywall check কাজ করবে (handleFontSelect function)।

  font list এ ProBadge UI দেখাতে চাইলে editor.tsx এ font renderItem এ আলাদা কোড যোগ করতে হবে:
     import { ProBadge } from '@/lib/pro-badge';
     // font item render এ:
     {font.premium && <ProBadge size="small" />}


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📁 ফাইল: lib/subscription.tsx
  📌 কাজ: Premium কিনা চেক করা (যেকোনো ফাইলে ব্যবহারযোগ্য)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  import { useSubscription } from '@/lib/subscription';
  const { isPremium } = useSubscription();

  if (!isPremium) {
    // ফ্রি ইউজার - paywall দেখান বা ফিচার ব্লক করুন
  }


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📁 ফাইল: app/paywall.tsx
  📌 কাজ: Subscription plan page এ পাঠানো
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  import { router } from 'expo-router';
  router.push('/paywall');


╔══════════════════════════════════════════════════════════════════════════════╗
║                    QUICK REFERENCE (দ্রুত রেফারেন্স)                          ║
╚══════════════════════════════════════════════════════════════════════════════╝

  ┌────────────────────────┬──────────────────────────┬──────────────────────┬──────────────────┐
  │ কি করতে চান?          │ কোন ফাইল?                │ কি করবেন?            │ বর্তমান অবস্থা    │
  ├────────────────────────┼──────────────────────────┼──────────────────────┼──────────────────┤
  │ CV template PRO করা    │ app/cv-maker.tsx         │ isPremium: true যোগ  │ ❌ নতুন যোগ করুন │
  │ CV template FREE করা   │ app/cv-maker.tsx         │ isPremium মুছুন      │ ❌ নতুন যোগ করুন │
  │ Font PRO করা           │ lib/editor-data.ts       │ premium: true করুন   │ ✅ আগে থেকে আছে │
  │ Font FREE করা          │ lib/editor-data.ts       │ premium: false করুন  │ ✅ আগে থেকে আছে │
  │ Tool PRO করা           │ lib/tools-registry.ts    │ isPremium: true যোগ  │ ⚠️ UI কোড নেই   │
  │ Tool FREE করা          │ lib/tools-registry.ts    │ isPremium মুছুন      │ ⚠️ UI কোড নেই   │
  │ Premium চেক করা        │ যেকোনো ফাইল              │ useSubscription()    │ ✅ আগে থেকে আছে │
  │ Paywall দেখানো         │ যেকোনো ফাইল              │ router.push(paywall) │ ✅ আগে থেকে আছে │
  └────────────────────────┴──────────────────────────┴──────────────────────┴──────────────────┘


╔══════════════════════════════════════════════════════════════════════════════╗
║                       COMPLETE EXAMPLES (পূর্ণ উদাহরণ)                       ║
╚══════════════════════════════════════════════════════════════════════════════╝

  ★ উদাহরণ ১: CV Template এ PRO badge যোগ (নতুন করে যোগ করতে হবে)
  ─────────────────────────────────────────────────────────────────

  // app/cv-maker.tsx ফাইলে:

  // ১) ফাইলের উপরে import যোগ করুন (আগে থেকে নেই):
  import { ProBadge } from '@/lib/pro-badge';
  import { useSubscription } from '@/lib/subscription';

  // ২) CVTemplate interface এ isPremium? যোগ করুন (আগে থেকে নেই):
  interface CVTemplate {
    id: string; name: string; style: string; category: string;
    color1: string; color2: string; icon: string; isPremium?: boolean;
  }

  // ৩) component function এর ভিতরে subscription hook যোগ করুন:
  const { isPremium } = useSubscription();

  // ৪) CV_TEMPLATES array তে যেই template premium চান:
  { id: 'cover_letter', name: 'Cover Letter', ..., isPremium: true },

  // ৫) renderTemplates এর renderItem এ badge দেখান:
  {item.isPremium && <ProBadge size="small" style={{ position: 'absolute', top: 8, right: 8 }} />}

  // ৬) handleSelectTemplate function এ check যোগ করুন:
  if (template.isPremium && !isPremium) {
    router.push('/paywall');
    return;
  }


  ★ উদাহরণ ২: যেকোনো বাটনে PRO badge
  ─────────────────────────────────────

  import { ProBadge } from '@/lib/pro-badge';

  <View style={{ position: 'relative' }}>
    <TouchableOpacity onPress={handlePress}>
      <Text>My Button</Text>
    </TouchableOpacity>
    <ProBadge size="small" style={{ position: 'absolute', top: -5, right: -5 }} />
  </View>


  ★ উদাহরণ ৩: কোনো Card এ Lock Overlay
  ───────────────────────────────────────

  import { LockOverlay } from '@/lib/pro-badge';
  import { useSubscription } from '@/lib/subscription';

  const { isPremium } = useSubscription();

  <View style={{ position: 'relative' }}>
    <Image source={...} style={{ width: 100, height: 100 }} />
    {!isPremium && <LockOverlay size={24} style={{ position: 'absolute', top: 5, right: 5 }} />}
  </View>

*/

interface ProBadgeProps {
  size?: 'small' | 'medium' | 'large';
  style?: any;
  showIcon?: boolean;
}

export function ProBadge({ size = 'small', style, showIcon = true }: ProBadgeProps) {
  const sizeStyles = {
    small: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
    medium: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    large: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  };
  const iconSize = size === 'small' ? 8 : size === 'medium' ? 10 : 12;
  const fontSize = size === 'small' ? 7 : size === 'medium' ? 9 : 11;

  return (
    <View style={[styles.badge, sizeStyles[size], style]}>
      {showIcon && <Ionicons name="diamond" size={iconSize} color="#fff" />}
      <Text style={[styles.text, { fontSize }]}>PRO</Text>
    </View>
  );
}

interface LockOverlayProps {
  size?: number;
  style?: any;
}

export function LockOverlay({ size = 20, style }: LockOverlayProps) {
  return (
    <View style={[styles.lock, { width: size, height: size, borderRadius: size / 2 }, style]}>
      <Ionicons name="lock-closed" size={size * 0.65} color="#fff" />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#F59E0B',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    alignSelf: 'flex-start',
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  lock: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
