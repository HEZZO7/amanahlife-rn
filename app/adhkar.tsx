import React, {useEffect, useMemo, useState} from 'react';
import {View, Text, ScrollView, TouchableOpacity, StyleSheet} from 'react-native';
import {useRouter} from 'expo-router';
import {useLanguage} from '../src/contexts/LanguageContext';
import {useAuth} from '../src/contexts/AuthContext';
import {getUserItem, setUserItem} from '../src/lib/userStorage';

// Initial curated subset. Full corpus, hadith grading and sources require
// independent religious review before this is labelled a complete collection.
const SURAH = [
  {id: 'ikhlas', ar: 'سورة الإخلاص', en: 'Al-Ikhlas', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', repeat: 3, source: 'القرآن الكريم — الإخلاص 1–4'},
  {id: 'falaq', ar: 'سورة الفلق', en: 'Al-Falaq', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ', repeat: 3, source: 'القرآن الكريم — الفلق 1–5'},
  {id: 'nas', ar: 'سورة الناس', en: 'An-Nas', text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ', repeat: 3, source: 'القرآن الكريم — الناس 1–6'},
];
const EXTRA = {
  morning: {id: 'morning-dua', ar: 'ذكر الصباح', en: 'Morning dhikr', text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ', repeat: 1, source: 'ورد في أذكار الصباح — تخريج الرواية قيد المراجعة'},
  evening: {id: 'evening-dua', ar: 'ذكر المساء', en: 'Evening dhikr', text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ', repeat: 1, source: 'ورد في أذكار المساء — تخريج الرواية قيد المراجعة'},
};
type TimeType = 'morning' | 'evening';
export default function AdhkarScreen() {
  const router = useRouter();
  const {language} = useLanguage();
  const {user} = useAuth();
  const isAr = language === 'ar';
  const [type, setType] = useState<TimeType>('morning');
  const [short, setShort] = useState(false);
  const [index, setIndex] = useState(0);
  const [counts, setCounts] = useState<Record<string,number>>({});
  const [fontSize, setFontSize] = useState(27);
  const [sourceVisible, setSourceVisible] = useState(false);
  const date = new Date().toLocaleDateString('en-CA');
  const storageKey = 'amanah-adhkar-v1-' + date;
  const list = useMemo(() => short ? SURAH : [...SURAH, EXTRA[type]], [short, type]);
  const item = list[Math.min(index, list.length - 1)];
  const key = type + ':' + item.id;
  const current = Math.min(item.repeat, counts[key] || 0);
  const done = list.filter(x => (counts[type + ':' + x.id] || 0) >= x.repeat).length;
  useEffect(() => {
    let active = true;
    setCounts({});
    getUserItem(storageKey, user?.id ?? null).then(raw => {
      if (active && raw) {try {setCounts(JSON.parse(raw));} catch {}}
    });
    return () => {active = false;};
  }, [storageKey, user?.id]);
  const increment = async () => {
    if (current >= item.repeat) {setIndex(i => Math.min(list.length-1, i+1)); return;}
    const next = {...counts, [key]: current+1};
    setCounts(next);
    await setUserItem(storageKey, user?.id ?? null, JSON.stringify(next));
  };
  return <View style={styles.root}>
    <ScrollView contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()} accessibilityRole="button"><Text style={styles.back}>{isAr ? '← رجوع' : '← Back'}</Text></TouchableOpacity>
      <Text style={styles.title}>{isAr ? 'الأذكار اليومية' : 'Daily Adhkar'}</Text>
      <View style={styles.row}>
        {(['morning','evening'] as TimeType[]).map(t => <TouchableOpacity key={t} onPress={() => {setType(t);setIndex(0);setSourceVisible(false);}} style={[styles.tab,type===t && styles.selected]}>
          <Text style={styles.tabText}>{t==='morning' ? (isAr?'الصباح':'Morning') : (isAr?'المساء':'Evening')}</Text>
        </TouchableOpacity>)}
      </View>
      <View style={styles.row}>
        <TouchableOpacity onPress={() => {setShort(false);setIndex(0);}} style={[styles.tab,!short && styles.selected]}><Text style={styles.tabText}>{isAr?'المجموعة الموسعة':'Expanded'}</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => {setShort(true);setIndex(0);}} style={[styles.tab,short && styles.selected]}><Text style={styles.tabText}>{isAr?'المختصرة':'Short'}</Text></TouchableOpacity>
      </View>
      <Text style={styles.progress}>{isAr?'المنجز':'Completed'}: {done} / {list.length} ({Math.round(done/list.length*100)}%)</Text>
      <View style={styles.row}>
        <TouchableOpacity onPress={() => setFontSize(x => Math.max(20,x-2))}><Text style={styles.back}>A−</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setFontSize(x => Math.min(42,x+2))}><Text style={styles.back}>A+</Text></TouchableOpacity>
      </View>
      <Text style={styles.heading}>{isAr?item.ar:item.en} — {index+1}/{list.length}</Text>
      <Text style={[styles.verse,{fontSize}]}>{item.text}</Text>
      <TouchableOpacity onPress={() => setSourceVisible(x=>!x)}><Text style={styles.back}>{isAr?'إظهار الدليل':'Show reference'}</Text></TouchableOpacity>
      {sourceVisible && <Text style={styles.reference}>{item.source}</Text>}
      <TouchableOpacity onPress={increment} style={styles.counter} accessibilityRole="button">
        <Text style={styles.counterText}>{current} / {item.repeat}</Text>
        <Text style={styles.counterText}>{current >= item.repeat ? (isAr?'التالي':'Next') : (isAr?'اضغط بعد القراءة':'Tap after reciting')}</Text>
      </TouchableOpacity>
      <View style={styles.row}>
        <TouchableOpacity onPress={() => setIndex(x=>Math.max(0,x-1))}><Text style={styles.back}>{isAr?'السابق':'Previous'}</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => setIndex(x=>Math.min(list.length-1,x+1))}><Text style={styles.back}>{isAr?'التالي':'Next'}</Text></TouchableOpacity>
      </View>
      <Text style={styles.reference}>{isAr?'مجموعة أولية؛ مراجعة المحتوى الشرعي مطلوبة قبل الإطلاق.':'Initial collection; religious content review required before release.'}</Text>
    </ScrollView>
  </View>;
}
const styles=StyleSheet.create({
  root:{flex:1,backgroundColor:'#fff'},content:{padding:22,paddingTop:45,gap:18},
  title:{fontSize:23,fontWeight:'700',color:'#123B37',textAlign:'center'},
  back:{color:'#176C83',fontSize:16,fontWeight:'600',padding:8},
  row:{flexDirection:'row',justifyContent:'space-around',alignItems:'center',gap:8},
  tab:{padding:12,borderRadius:12,backgroundColor:'#e5f3f3',flex:1,alignItems:'center'},
  selected:{backgroundColor:'#1479A3'},tabText:{color:'#183B40',fontSize:14,fontWeight:'600'},
  progress:{textAlign:'center',color:'#334E52',fontSize:16},
  heading:{textAlign:'center',fontSize:19,color:'#15586A',fontWeight:'700'},
  verse:{textAlign:'center',writingDirection:'rtl',lineHeight:58,color:'#121212',paddingVertical:16},
  reference:{color:'#6b7280',textAlign:'center',fontSize:13},
  counter:{backgroundColor:'#1479A3',borderRadius:75,width:164,height:164,alignSelf:'center',alignItems:'center',justifyContent:'center'},
  counterText:{color:'white',fontSize:18,fontWeight:'700',textAlign:'center'},
});
